import { useEffect, useState } from 'react';
import Dexie, { type EntityTable } from 'dexie';

type BenchPhoto = { id: string; file: Blob };
type BenchContext = {
  id: string;
  piece: string;
  primer: string;
  light: string;
};
const db = new Dexie('pincel-guia-bench') as Dexie & {
  photos: EntityTable<BenchPhoto, 'id'>;
  context: EntityTable<BenchContext, 'id'>;
};
db.version(1).stores({ photos: 'id' });
db.version(2).stores({ context: 'id' });

function PhotoField({ id, label }: { id: string; label: string }) {
  const [file, setFile] = useState<Blob>();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void db.photos
      .get(id)
      .then((entry) => {
        if (active) setFile(entry?.file);
      })
      .catch(() => {
        if (active) setError('Não foi possível ler a foto neste navegador.');
      });
    return () => {
      active = false;
    };
  }, [id]);
  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }
    const address = URL.createObjectURL(file);
    setUrl(address);
    return () => URL.revokeObjectURL(address);
  }, [file]);

  async function update(next?: File) {
    if (
      next &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type) ||
        next.size > 8 * 1024 * 1024)
    ) {
      setError('Use uma foto JPG, PNG ou WebP de até 8 MB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (next) await db.photos.put({ id, file: next });
      else await db.photos.delete(id);
      setFile(next);
    } catch {
      setError('Não foi possível guardar a alteração neste navegador.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      {url && <img src={url} alt={label} width={160} />}
      <label>
        {label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(event) => {
            const next = event.currentTarget.files?.[0];
            if (next) void update(next);
            event.currentTarget.value = '';
          }}
        />
      </label>
      {file && (
        <button
          type="button"
          className="tool-secondary"
          disabled={busy}
          onClick={() => void update()}
        >
          Remover foto
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export async function deleteBenchPhotos(recipeId: string) {
  await db.transaction('rw', db.photos, db.context, async () => {
    await db.photos.bulkDelete([`${recipeId}:before`, `${recipeId}:after`]);
    await db.context.delete(recipeId);
  });
}

export default function BenchPhotos({ recipeId }: { recipeId: string }) {
  const [context, setContext] = useState<BenchContext>({
    id: recipeId,
    piece: '',
    primer: '',
    light: '',
  });
  const [status, setStatus] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    void db.context
      .get(recipeId)
      .then((entry) => {
        if (!active) return;
        if (entry) setContext(entry);
        setLoaded(true);
      })
      .catch(() => {
        if (active) setStatus('Não foi possível carregar os dados de bancada.');
      });
    return () => {
      active = false;
    };
  }, [recipeId]);

  return (
    <fieldset>
      <legend>Caderno de bancada</legend>
      <p>As fotos e os dados de bancada ficam neste navegador.</p>
      {(
        [
          ['piece', 'Peça testada'],
          ['primer', 'Primer usado na peça'],
          ['light', 'Iluminação do teste'],
        ] as const
      ).map(([key, title]) => (
        <label key={key}>
          {title}
          <input
            value={context[key]}
            disabled={!loaded}
            maxLength={100}
            onChange={(event) => {
              setContext({ ...context, [key]: event.target.value });
              setStatus('');
            }}
          />
        </label>
      ))}
      <button
        type="button"
        className="tool-secondary"
        disabled={!loaded}
        onClick={() => {
          void db.context
            .put(context)
            .then(() => setStatus('Dados de bancada salvos.'))
            .catch(() =>
              setStatus('Não foi possível salvar os dados de bancada.'),
            );
        }}
      >
        Salvar dados de bancada
      </button>
      {status && <p role="status">{status}</p>}
      <PhotoField id={`${recipeId}:before`} label="Foto antes da pintura" />
      <PhotoField id={`${recipeId}:after`} label="Foto depois da pintura" />
    </fieldset>
  );
}

export type BenchBackupEntry = {
  id: string;
  context?: Omit<BenchContext, 'id'>;
  before?: string;
  after?: string;
};

function dataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function readBenchBackup(ids: string[]) {
  const [contexts, photos] = await Promise.all([
    db.context.bulkGet(ids),
    db.photos.bulkGet(ids.flatMap((id) => [`${id}:before`, `${id}:after`])),
  ]);
  const entries = await Promise.all(
    ids.map(async (id, index): Promise<BenchBackupEntry> => {
      const context = contexts[index];
      const before = photos[index * 2];
      const after = photos[index * 2 + 1];
      return {
        id,
        context: context
          ? {
              piece: context.piece,
              primer: context.primer,
              light: context.light,
            }
          : undefined,
        before: before ? await dataUrl(before.file) : undefined,
        after: after ? await dataUrl(after.file) : undefined,
      };
    }),
  );
  return entries.filter(
    ({ context, before, after }) => context || before || after,
  );
}

export function isBenchBackupEntry(value: unknown): value is BenchBackupEntry {
  if (!value || typeof value !== 'object') return false;
  const { id, context, before, after } = value as Partial<BenchBackupEntry>;
  return (
    typeof id === 'string' &&
    (context === undefined ||
      Boolean(
        context &&
        [context.piece, context.primer, context.light].every(
          (text) => typeof text === 'string' && text.length <= 100,
        ),
      )) &&
    [before, after].every(
      (image) =>
        image === undefined ||
        (typeof image === 'string' &&
          image.length <= 11_190_000 &&
          /^data:image\/(jpeg|png|webp);base64,[\w+/]+={0,2}$/.test(image)),
    )
  );
}

export async function restoreBenchBackup(
  entries: BenchBackupEntry[],
  ids: Map<string, string>,
) {
  const imported = await Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      destination: ids.get(entry.id),
      before: entry.before
        ? await fetch(entry.before).then((result) => result.blob())
        : undefined,
      after: entry.after
        ? await fetch(entry.after).then((result) => result.blob())
        : undefined,
    })),
  );
  await db.transaction('rw', db.photos, db.context, async () => {
    for (const { destination, before, after, context } of imported) {
      if (!destination) continue;
      if (context && !(await db.context.get(destination))) {
        await db.context.add({ ...context, id: destination });
      }
      for (const [suffix, file] of [
        ['before', before],
        ['after', after],
      ] as const) {
        const id = `${destination}:${suffix}`;
        if (file && !(await db.photos.get(id)))
          await db.photos.add({ id, file });
      }
    }
  });
}

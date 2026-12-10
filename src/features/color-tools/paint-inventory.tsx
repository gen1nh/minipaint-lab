import { useState } from 'react';
import { Camera } from 'lucide-react';
import { searchCatalog, type CatalogPaint } from '../../domain/color/catalog';
import {
  paintKey,
  setOwnedPaint,
  useOwnedPaints,
} from '../../infrastructure/use-owned-paints';
import { imageDimensions } from '../../domain/color/image-dimensions';
import { SearchField } from '../../ui/search-field';

export function PaintInventory({ paints }: { paints: CatalogPaint[] }) {
  const ids = useOwnedPaints();
  const [query, setQuery] = useState('');
  const [reading, setReading] = useState(false);
  const [message, setMessage] = useState('');
  const results = query.trim()
    ? searchCatalog(paints, query)
    : paints.filter((paint) => ids.has(paintKey(paint)));

  async function readLabel(file: File) {
    setReading(true);
    setMessage('');
    try {
      const size =
        file.size <= 12 * 1024 * 1024
          ? imageDimensions(await file.arrayBuffer())
          : undefined;
      if (!size || size.width * size.height > 16_000_000) {
        setMessage(
          'Use uma foto JPG, PNG ou WebP de até 12 MB e 16 megapixels.',
        );
        return;
      }
      const [{ createWorker }, { default: workerPath }, { default: corePath }] =
        await Promise.all([
          import('tesseract.js'),
          import('tesseract.js/dist/worker.min.js?url'),
          import('tesseract.js-core/tesseract-core-lstm.wasm.js?url'),
        ]);
      const worker = await createWorker('eng', 1, {
        workerPath,
        corePath: new URL(corePath, location.origin).href,
        langPath: new URL('/ocr', location.origin).href,
        workerBlobURL: false,
      });
      try {
        const result = await worker.recognize(file);
        const lines = result.data.text
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);
        const candidate =
          lines.find(
            (line) => /\d/.test(line) && searchCatalog(paints, line).length,
          ) ??
          lines.find(
            (line) => line.length > 2 && searchCatalog(paints, line).length,
          ) ??
          lines.find((line) => line.length > 2);
        if (candidate) setQuery(candidate);
        setMessage(
          candidate
            ? 'Confira a tinta no catálogo ou ajuste a busca.'
            : 'Nenhum texto legível. Tente uma foto mais próxima.',
        );
      } finally {
        await worker.terminate();
      }
    } catch {
      setMessage(
        'Não foi possível ler o rótulo. Você pode buscar a tinta manualmente.',
      );
    } finally {
      setReading(false);
    }
  }

  return (
    <section className="tool-surface">
      <h2>Minhas tintas</h2>
      <p>O estoque e a leitura dos rótulos ficam no seu navegador.</p>
      <div className="inventory-toolbar">
        <label className="inventory-search">
          Buscar no catálogo
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Marca, nome ou código"
          />
        </label>
        <label className="image-upload is-loaded inventory-upload">
          <span className="image-upload-badge" aria-hidden="true">
            <Camera size={16} />
          </span>
          <strong>
            {reading ? 'Lendo o rótulo…' : 'Ler rótulo de uma foto'}
          </strong>
          <input
            type="file"
            accept="image/*"
            disabled={reading}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void readLabel(file);
              event.currentTarget.value = '';
            }}
          />
        </label>
      </div>
      {(reading || message) && (
        <p role="status">{reading ? 'Lendo o rótulo…' : message}</p>
      )}
      {!results.length && (
        <p>
          {query
            ? 'Nenhuma tinta encontrada.'
            : 'Busque no catálogo para adicionar suas tintas.'}
        </p>
      )}
      <ul className="catalog-results">
        {results.map((paint) => {
          const id = paintKey(paint);
          return (
            <li key={id}>
              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={ids.has(id)}
                  onChange={(event) => {
                    try {
                      setOwnedPaint(paint, event.target.checked);
                      setMessage('');
                    } catch {
                      setMessage(
                        'Não foi possível guardar as tintas neste navegador.',
                      );
                    }
                  }}
                />
                {paint.name} · {paint.brand}{' '}
                {[paint.range, paint.code].filter(Boolean).join(' · ')}
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

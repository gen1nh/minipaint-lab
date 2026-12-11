import {
  mergeOwnedPaintIds,
  readOwnedPaintIds,
} from '../../infrastructure/use-owned-paints';
import {
  mergeBudgetHistory,
  parseBudgetHistory,
  readBudgetHistory,
} from '../../infrastructure/material-cost-draft-store';
import { primers } from '../../domain/color/primer';
import { ConfirmDialog, StudioDialog } from '../../ui/studio-dialog';
import { useStudioNotice } from '../../ui/studio-notice';
import { StudioHeading } from '../../ui/studio-heading';
import { FilterBar } from '../../ui/filter-bar';
import { searchTerms, searchText } from '../../domain/search-text';
import { paintBrandLabel } from '../../domain/color/saved-recipe';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Archive, ArrowUpRight, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  isSavedRecipe,
  mergeRecipeBackup,
  recipeKey,
  type SavedRecipe,
} from '../../domain/color/saved-recipe';
import {
  readRecipes,
  readRawRecipes,
  recoverRecipes,
  recipeStorageKey,
  updateRecipes,
} from '../../infrastructure/recipe-store';

const BenchPhotos = lazy(() => import('./bench-photos'));

function downloadBackup(content: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const applicationLabels = {
  color: 'Só mistura',
  brush: 'Pincel',
  airbrush: 'Aerógrafo',
};
const diluentLabels = {
  water: 'Água',
  medium: 'Médium',
  'airbrush-thinner': 'Diluente de aerógrafo',
};

function RecipeApplication({ recipe }: { recipe: SavedRecipe }) {
  const { preparation, thinner, primer } = recipe;
  const application = [
    preparation && applicationLabels[preparation.application],
    preparation?.diluent && diluentLabels[preparation.diluent],
    thinner > 0 &&
      thinner +
        (thinner === 1 ? ' gota' : ' gotas') +
        (preparation?.diluent ? '' : ' de diluente'),
  ]
    .filter(Boolean)
    .join(' · ');
  const primerName = primers.find((item) => item.hex === primer?.hex)?.name;
  return (
    <div className="recipe-application">
      {application && <small>{application}</small>}
      {primer && (
        <small>
          Primer {primerName?.toLowerCase()} · {primer.layers}{' '}
          {primer.layers === 1 ? 'camada' : 'camadas'} ·{' '}
          {primer.tested ? 'Teste registrado' : 'Simulação'}
        </small>
      )}
      {recipe.applicationNote && (
        <small className="recipe-note">{recipe.applicationNote}</small>
      )}
    </div>
  );
}

export function RecipeLibrary({
  onLoad,
  onMix,
}: {
  onLoad: (recipe: SavedRecipe) => void;
  onMix: () => void;
}) {
  const [initial] = useState(() => {
    try {
      return { recipes: readRecipes(), storageError: false };
    } catch {
      return { recipes: [], storageError: true };
    }
  });
  const [saved, setSaved] = useState(initial.recipes);
  const [storageError, setStorageError] = useState(initial.storageError);
  const [recovering, setRecovering] = useState(false);
  const [confirmRecovery, setConfirmRecovery] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const searchField = useRef<HTMLInputElement>(null);
  const notify = useStudioNotice();
  const [pendingDelete, setPendingDelete] = useState<SavedRecipe>();
  const noteDialog = useRef<HTMLDialogElement>(null);
  const [noteRecipe, setNoteRecipe] = useState<SavedRecipe>();
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const terms = searchTerms(query);
  const visibleRecipes = saved.filter((recipe) => {
    const text = searchText(
      [
        recipe.name,
        recipe.applicationNote ?? '',
        ...recipe.paints.flatMap((paint) => [
          paint.name,
          paintBrandLabel(paint.brand),
          paint.code ?? '',
        ]),
      ].join(' '),
    );
    return terms.every((term) => text.includes(term));
  });

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (
        event.storageArea !== localStorage ||
        (event.key !== recipeStorageKey && event.key !== null)
      )
        return;
      try {
        const latest = readRecipes();
        setSaved(latest);
        setStorageError(false);
        setCompare((ids) =>
          ids.filter((id) => latest.some((recipe) => recipe.id === id)),
        );
      } catch {
        setStorageError(true);
        notify('Não foi possível atualizar as receitas locais.', true);
      }
    }

    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [notify]);

  async function persist(
    update: (current: SavedRecipe[]) => SavedRecipe[],
    message: () => string = () => 'Receitas atualizadas.',
  ) {
    try {
      const next = await updateRecipes(update);
      setSaved(next);
      setStorageError(false);
      setCompare((ids) =>
        ids.filter((id) => next.some((recipe) => recipe.id === id)),
      );
      notify(message());
      return true;
    } catch {
      notify('Não foi possível gravar no navegador.', true);
      return false;
    }
  }

  async function exportBackup() {
    try {
      const { readBenchBackup } = await import('./bench-photos');
      const bench = await readBenchBackup(saved.map(({ id }) => id));
      const contents = JSON.stringify({
        version: 3,
        recipes: saved,
        bench,
        ownedPaints: readOwnedPaintIds(),
        budget: readBudgetHistory(),
      });
      if (new Blob([contents]).size > 128 * 1024 * 1024) {
        notify(
          'O backup completo excede 128 MB. Use o backup só de receitas ou reduza o tamanho das fotos.',
          true,
        );
        return;
      }
      downloadBackup(contents, 'pincel-guia-atelie.json');
    } catch {
      notify(
        'Não foi possível exportar o caderno. Você ainda pode exportar só as receitas.',
        true,
      );
    }
  }

  async function importBackup(file: File) {
    try {
      if (file.size > 128 * 1024 * 1024) throw new Error();
      const data = JSON.parse(await file.text());
      if (
        ![1, 2, 3].includes(data.version) ||
        !Array.isArray(data.recipes) ||
        !data.recipes.every(isSavedRecipe)
      )
        throw new Error();
      const incoming = data.recipes as SavedRecipe[];
      const benchModule =
        data.version >= 2 ? await import('./bench-photos') : undefined;
      if (
        benchModule &&
        (!Array.isArray(data.bench) ||
          !data.bench.every(benchModule.isBenchBackupEntry))
      ) {
        throw new Error();
      }
      const budget =
        data.version === 3 ? parseBudgetHistory(data.budget) : undefined;
      if (
        budget &&
        (!Array.isArray(data.ownedPaints) ||
          !data.ownedPaints.every((id: unknown) => typeof id === 'string'))
      ) {
        throw new Error('Backup de estoque inválido.');
      }
      let added = 0;
      const ids = new Map<string, string>();
      const saved = await persist(
        (current) => {
          const next = mergeRecipeBackup(current, incoming, () =>
            crypto.randomUUID(),
          );
          const byKey = new Map(
            next.map((recipe) => [recipeKey(recipe), recipe.id]),
          );
          incoming.forEach((recipe) => {
            const destination = byKey.get(recipeKey(recipe));
            if (destination) ids.set(recipe.id, destination);
          });
          added = next.length - current.length;
          return next;
        },
        () =>
          'Receitas adicionadas: ' +
          added +
          '. Duplicadas ignoradas: ' +
          (incoming.length - added) +
          '.',
      );
      if (saved && benchModule) {
        try {
          await benchModule.restoreBenchBackup(data.bench, ids);
          if (budget) {
            await mergeBudgetHistory(budget);
            mergeOwnedPaintIds(data.ownedPaints);
          }
          notify('Backup do Ateliê restaurado.');
        } catch {
          notify(
            'As receitas foram importadas. Parte dos dados extras não pôde ser restaurada. Você pode tentar importar o mesmo arquivo novamente.',
            true,
          );
        }
      }
    } catch {
      notify('Backup inválido ou indisponível.', true);
    }
  }

  return (
    <div className="tool-page atelier-page">
      <StudioHeading
        title="Meu ateliê"
        description="Reabra e compare as misturas que você salvou."
      >
        {saved.length > 0 && (
          <button className="tool-primary" onClick={onMix}>
            <Plus size={18} aria-hidden="true" /> Misturar tintas
          </button>
        )}
      </StudioHeading>
      {!saved.length && !storageError && (
        <section className="tool-surface atelier-empty">
          <h2>Nenhuma receita salva.</h2>
          <button className="tool-primary" onClick={onMix}>
            <Plus size={18} aria-hidden="true" /> Misturar tintas
          </button>
        </section>
      )}
      {storageError && (
        <section className="tool-surface">
          <p role="alert">
            Receitas locais indisponíveis. Você pode baixar os dados originais e
            recuperar os registros válidos.
          </p>
          <button
            type="button"
            className="tool-secondary"
            onClick={() => {
              try {
                const raw = readRawRecipes();
                if (raw === null)
                  notify('Nenhum dado original disponível.', true);
                else downloadBackup(raw, 'minipaint-dados-originais.json');
              } catch {
                notify('Não foi possível ler os dados originais.', true);
              }
            }}
          >
            Baixar dados originais
          </button>
          <button
            type="button"
            className="tool-secondary"
            disabled={recovering}
            onClick={() => setConfirmRecovery(true)}
          >
            Recuperar receitas válidas
          </button>
        </section>
      )}
      {!!saved.length && (
        <FilterBar
          variant="panel"
          ariaLabel="Filtrar receitas salvas"
          search={{
            inputRef: searchField,
            id: 'atelier-recipe-search',
            label: 'Buscar receitas',
            value: query,
            onChange: setQuery,
            onClear: () => setQuery(''),
            clearLabel: 'Limpar busca de receitas',
            placeholder: 'Nome da receita, tinta ou observação',
          }}
        />
      )}
      {!!saved.length && !visibleRecipes.length && (
        <p role="status">Nenhuma receita encontrada.</p>
      )}
      {!!saved.length && (
        <p className="muted" role="status">
          {compare.length} de 2 receitas selecionadas para comparar.{' '}
          {compare.length === 2 && 'Desmarque uma para escolher outra.'}
        </p>
      )}
      {!!visibleRecipes.length && (
        <ul className="swatch-grid saved-swatches" aria-label="Receitas salvas">
          {visibleRecipes.map((recipe) => (
            <li key={recipe.id}>
              <button className="swatch-action" onClick={() => onLoad(recipe)}>
                <span
                  className="swatch-block"
                  style={{ background: recipe.hex }}
                  aria-hidden="true"
                />
                <strong>
                  {recipe.name} · <span>{recipe.hex}</span>
                </strong>
                <RecipeApplication recipe={recipe} />
                <span className="swatch-link">
                  Abrir <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </button>
              <div className="saved-actions">
                <label className="inline-check">
                  <input
                    type="checkbox"
                    checked={compare.includes(recipe.id)}
                    disabled={
                      compare.length >= 2 && !compare.includes(recipe.id)
                    }
                    onChange={(event) =>
                      setCompare((old) =>
                        event.target.checked
                          ? [...old, recipe.id]
                          : old.filter((id) => id !== recipe.id),
                      )
                    }
                  />{' '}
                  Comparar
                </label>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Editar observação de ${recipe.name}`}
                  onClick={() => {
                    setNoteRecipe(recipe);
                    setNote(recipe.applicationNote ?? '');
                    noteDialog.current?.showModal();
                  }}
                >
                  <Pencil size={17} aria-hidden="true" />
                </button>
                <button
                  aria-label="Excluir"
                  title={`Excluir ${recipe.name}`}
                  onClick={() => setPendingDelete(recipe)}
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {!!compare.length && (
        <section className="tool-results">
          <h2>Comparação de receitas</h2>
          <div className="comparison-swatches">
            {saved
              .filter((recipe) => compare.includes(recipe.id))
              .map((recipe) => (
                <section key={recipe.id}>
                  <div
                    className="swatch-block"
                    style={{ background: recipe.hex }}
                    aria-hidden="true"
                  />
                  <h3>{recipe.name}</h3>
                  <ul>
                    {recipe.paints.map((paint, index) => (
                      <li key={index}>
                        {paint.drops} gotas ·{' '}
                        {[paintBrandLabel(paint.brand), paint.name]
                          .filter(Boolean)
                          .join(' ')}
                      </li>
                    ))}
                  </ul>
                  <RecipeApplication recipe={recipe} />
                </section>
              ))}
          </div>
        </section>
      )}
      <details className="studio-disclosure atelier-backup">
        <summary>
          <Archive size={18} aria-hidden="true" /> Backup de receitas
        </summary>
        <p>
          O backup completo inclui receitas, fotos, dados de bancada, estoque de
          tintas, presets de insumos e histórico de propostas. A importação
          mantém os dados locais e adiciona os registros novos.
        </p>
        <button className="tool-secondary" onClick={() => void exportBackup()}>
          Exportar backup
        </button>
        <button
          className="tool-secondary"
          disabled={!saved.length}
          onClick={() =>
            downloadBackup(
              JSON.stringify({ version: 1, recipes: saved }),
              'minipaint-receitas.json',
            )
          }
        >
          Exportar só receitas
        </button>
        <label>
          Importar backup (adiciona receitas)
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void importBackup(file);
              event.target.value = '';
            }}
          />
        </label>
      </details>
      <StudioDialog
        dialogRef={noteDialog}
        title="Observação da aplicação"
        onCancel={(event) => {
          if (savingNote) event.preventDefault();
        }}
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!noteRecipe || savingNote) return;
            setSavingNote(true);
            const result = await persist((current) => {
              if (!current.some((recipe) => recipe.id === noteRecipe.id)) {
                throw new Error('Recipe no longer exists');
              }
              return current.map((recipe) =>
                recipe.id === noteRecipe.id
                  ? { ...recipe, applicationNote: note.trim() || undefined }
                  : recipe,
              );
            });
            setSavingNote(false);
            if (result) noteDialog.current?.close();
          }}
        >
          <label>
            Observação da aplicação
            <textarea
              value={note}
              rows={2}
              maxLength={240}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          {noteRecipe && (
            <Suspense fallback={<p role="status">Abrindo fotos…</p>}>
              <BenchPhotos key={noteRecipe.id} recipeId={noteRecipe.id} />
            </Suspense>
          )}
          <div className="studio-dialog-actions">
            <button
              type="button"
              className="tool-secondary"
              disabled={savingNote}
              onClick={() => noteDialog.current?.close()}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="tool-primary"
              disabled={savingNote}
            >
              Salvar observação
            </button>
          </div>
        </form>
      </StudioDialog>
      <ConfirmDialog
        open={confirmRecovery}
        title="Recuperar receitas válidas?"
        description="Uma cópia dos dados originais será guardada neste navegador. A lista voltará a mostrar os registros que puderem ser lidos."
        confirmLabel="Recuperar receitas"
        onCancel={() => setConfirmRecovery(false)}
        onConfirm={async () => {
          setConfirmRecovery(false);
          setRecovering(true);
          try {
            const recipes = await recoverRecipes();
            setSaved(recipes);
            setCompare([]);
            setStorageError(false);
            notify(String(recipes.length) + ' receita(s) recuperada(s).');
          } catch {
            notify(
              'Não foi possível recuperar as receitas neste navegador.',
              true,
            );
          } finally {
            setRecovering(false);
          }
        }}
      />
      <ConfirmDialog
        open={!!pendingDelete}
        title="Excluir receita?"
        description={pendingDelete?.name ?? ''}
        confirmLabel="Excluir receita"
        onCancel={() => setPendingDelete(undefined)}
        onConfirm={() => {
          const id = pendingDelete?.id;
          setPendingDelete(undefined);
          if (id) {
            void persist((current) => current.filter((item) => item.id !== id))
              .then(async (result) => {
                if (!result) return;
                const { deleteBenchPhotos } = await import('./bench-photos');
                await deleteBenchPhotos(id);
              })
              .catch(() =>
                notify('Não foi possível remover as fotos de bancada.', true),
              );
          }
        }}
      />
    </div>
  );
}

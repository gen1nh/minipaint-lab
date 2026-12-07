import { StudioHeading } from '../../ui/studio-heading';
import {
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowUpRight,
  ImagePlus,
  Pipette,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useCatalog } from '../../infrastructure/use-catalog';
import { matchPaints } from '../../domain/color/match';
import { usePaintCalculation } from './use-paint-calculation';
import type { MixSearchRequest } from './paint-calculation';
import { FilterBar } from '../../ui/filter-bar';
import type { RecipePaint } from '../../domain/color/saved-recipe';
import { CatalogPicker } from '../../ui/catalog-picker';
import type { CatalogPaint } from '../../domain/color/catalog';
import { PaintInventory } from './paint-inventory';
import {
  paintKey,
  useOwnedPaints,
} from '../../infrastructure/use-owned-paints';
import { ColorField } from '../../ui/color-field';

const ImageExtractor = lazy(() =>
  import('./image-extractor').then(({ ImageExtractor }) => ({
    default: ImageExtractor,
  })),
);
const Corrector = lazy(() =>
  import('./corrector').then(({ Corrector }) => ({ default: Corrector })),
);

const modes = [
  { id: 'search', label: 'Buscar tinta', Icon: Search },
  { id: 'inventory', label: 'Minhas tintas', Icon: SlidersHorizontal },
  { id: 'image', label: 'Extrair de imagem', Icon: ImagePlus },
  { id: 'correct', label: 'Corrigir mistura', Icon: Pipette },
] as const;
type Mode = (typeof modes)[number]['id'];

export function ColorTools({
  request,
  onMix,
}: {
  request?: {
    hex: string;
    automatic: boolean;
    context?: string;
    drops?: number;
  };
  onMix: (paints: RecipePaint[]) => void;
}) {
  const { paints, status, brands, retry } = useCatalog();
  const [{ mode, opened }, setTool] = useState<{
    mode: Mode;
    opened: ReadonlySet<Mode>;
  }>(() => ({ mode: 'search', opened: new Set(['search']) }));
  const setMode = useCallback((next: Mode) => {
    setTool((current) =>
      current.mode === next
        ? current
        : {
            mode: next,
            opened: current.opened.has(next)
              ? current.opened
              : new Set([...current.opened, next]),
          },
    );
  }, []);
  const [target, setTarget] = useState(request?.hex ?? '#d46b26');
  const owned = useOwnedPaints();
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [brand, setBrand] = useState('');
  const [range, setRange] = useState('');
  const [searchRequested, setSearchRequested] = useState(
    request?.automatic ?? false,
  );
  const [showAll, setShowAll] = useState(!request?.automatic);
  const [showMixes, setShowMixes] = useState(false);
  const [chosen, setChosen] = useState<CatalogPaint[]>([]);
  const [mixMessage, setMixMessage] = useState('');
  const filterSummary = useRef<HTMLElement>(null);
  const activeFilters = [
    brand,
    range,
    ownedOnly ? 'Minhas tintas' : '',
    advanced ? 'Misturas de três tintas' : '',
  ].filter(Boolean);
  const searchHeading = useRef<HTMLHeadingElement>(null);
  const searchResults = useRef<HTMLHeadingElement>(null);
  const imageTransfer = useRef(false);
  const [context, setContext] = useState<string>();
  const updateTarget = useCallback(
    (hex: string, search = false, label?: string) => {
      setTarget(hex);
      setContext(label);
      setSearchRequested(search);
      setShowMixes(false);
    },
    [],
  );
  useLayoutEffect(() => {
    if (!request) return;
    setMode(request.drops === undefined ? 'search' : 'correct');
    if (request.drops !== undefined) return;
    updateTarget(request.hex, request.automatic, request.context);
    setShowAll(!request.automatic);
  }, [request, updateTarget, setMode]);
  const ranges = useMemo(
    () =>
      [
        ...new Set(
          paints
            .filter((paint) => !brand || paint.brand === brand)
            .map((paint) => paint.range)
            .filter(Boolean),
        ),
      ].sort(),
    [paints, brand],
  );
  const pool = useMemo(
    () =>
      paints.filter(
        (paint) =>
          (!brand || paint.brand === brand) &&
          (!range || paint.range === range) &&
          (!ownedOnly || owned.has(paintKey(paint))),
      ),
    [paints, brand, range, ownedOnly, owned],
  );
  const matches = useMemo(() => {
    if (!searchRequested || !paints.length) return null;
    if (!showAll) return matchPaints(target, pool, 1);
    if (brand || range) return matchPaints(target, pool, 12);

    const grouped = new Map<string, ReturnType<typeof matchPaints>>();
    const allRanked = matchPaints(target, pool, pool.length);
    for (const entry of allRanked) {
      const group = grouped.get(entry.paint.brand) ?? [];
      if (group.length < 3) {
        group.push(entry);
        grouped.set(entry.paint.brand, group);
      }
    }
    return [...grouped.values()].flat();
  }, [searchRequested, paints.length, showAll, brand, range, target, pool]);

  const catalogGroups = useMemo(() => {
    if (!matches?.length) return [];
    const groups = new Map<string, typeof matches>();
    for (const match of matches) {
      const list = groups.get(match.paint.brand) ?? [];
      list.push(match);
      groups.set(match.paint.brand, list);
    }
    return [...groups.entries()];
  }, [matches]);
  const mixRequest = useMemo<MixSearchRequest | null>(() => {
    if (
      mode !== 'search' ||
      !searchRequested ||
      !showMixes ||
      !paints.length ||
      chosen.length === 1
    )
      return null;
    return {
      type: 'mix',
      target,
      paints: chosen.length ? chosen : pool,
      selected: chosen.length > 0,
      advanced,
    };
  }, [
    mode,
    searchRequested,
    showMixes,
    paints.length,
    target,
    pool,
    advanced,
    chosen,
  ]);
  const {
    results: recipes = [],
    loading: mixing,
    failed: mixFailed,
  } = usePaintCalculation(mixRequest);

  useLayoutEffect(() => {
    if (!imageTransfer.current || mode !== 'search') return;
    const destination = searchResults.current ?? searchHeading.current;
    destination?.focus();
    if (searchResults.current || retry) imageTransfer.current = false;
  }, [mode, matches, retry]);

  return (
    <div className="tool-page color-tool">
      <StudioHeading
        title="Encontrar cores"
        description="Busque tintas e misturas próximas, extraia cores de uma imagem ou corrija uma mistura."
      />
      <div
        className="tool-modes"
        role="group"
        aria-label="Ferramentas de busca"
      >
        {modes.map(({ id, label, Icon }) => (
          <button
            key={id}
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div hidden={mode !== 'search'}>
        <section className="tool-surface color-search">
          <div className="color-search-top">
            <ColorField
              label="Cor desejada"
              hex={target}
              onChange={updateTarget}
            />
            <div className="color-search-copy">
              <h2 ref={searchHeading} tabIndex={-1}>
                Que cor você quer pintar?
              </h2>
              <p className="muted">
                {context ??
                  'Escolha a cor na amostra ao lado para comparar tintas próximas e receitas equivalentes.'}
              </p>
              {(status || retry) && (
                <div className="color-search-status">
                  {status && (
                    <span role="status" className="muted">
                      {status}
                    </span>
                  )}
                  {retry && (
                    <button
                      className="tool-secondary"
                      type="button"
                      onClick={retry}
                    >
                      Tentar novamente
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="color-search-actions">
              <button
                className="tool-primary"
                disabled={!paints.length}
                onClick={() => setSearchRequested(true)}
              >
                <Search size={17} aria-hidden="true" /> Buscar tintas próximas
              </button>
            </div>
          </div>
          <details className="studio-disclosure color-filters-disclosure">
            <summary ref={filterSummary}>
              <SlidersHorizontal size={16} aria-hidden="true" /> Filtros de
              busca
              {activeFilters.length > 0 && (
                <small>· {activeFilters.join(' · ')}</small>
              )}
            </summary>
            <FilterBar
              as="div"
              variant="inline"
              selects={[
                {
                  label: 'Fabricante',
                  value: brand,
                  emptyLabel: 'Todas as marcas',
                  options: brands,
                  onChange: (next) => {
                    setBrand(next);
                    setRange('');
                  },
                },
                {
                  label: 'Linha da tinta',
                  value: range,
                  emptyLabel: 'Todas as linhas',
                  options: ranges,
                  onChange: setRange,
                },
              ]}
              toggles={[
                {
                  label: 'Somente minhas tintas',
                  checked: ownedOnly,
                  onChange: setOwnedOnly,
                },
                {
                  label: 'Incluir misturas de três tintas',
                  checked: advanced,
                  onChange: setAdvanced,
                },
              ]}
              onReset={
                brand || range || advanced || ownedOnly
                  ? () => {
                      setBrand('');
                      setRange('');
                      setAdvanced(false);
                      setOwnedOnly(false);
                      filterSummary.current?.focus();
                    }
                  : undefined
              }
            />
          </details>
        </section>
        {matches && (
          <div className="tool-results">
            <section className="tool-surface color-catalog-results">
              <div className="color-results-head">
                <h2 id="color-search-results" ref={searchResults} tabIndex={-1}>
                  {showAll ? 'Tintas próximas' : 'Tinta mais próxima'}
                </h2>
                {showAll && matches.length > 0 && (
                  <small className="color-results-count">
                    {matches.length} {matches.length === 1 ? 'tinta' : 'tintas'}{' '}
                    em {catalogGroups.length}{' '}
                    {catalogGroups.length === 1 ? 'catálogo' : 'catálogos'}
                  </small>
                )}
              </div>
              {showAll && brands.length > 1 && (
                <FilterBar
                  as="div"
                  variant="inline"
                  role="group"
                  ariaLabel="Filtrar resultados por catálogo"
                  pills={[
                    {
                      id: 'todos',
                      label: 'Todos os catálogos',
                      pressed: brand === '',
                      onSelect: () => {
                        setBrand('');
                        setRange('');
                      },
                    },
                    ...brands.map((item) => ({
                      id: item,
                      label: item,
                      pressed: brand === item,
                      onSelect: () => {
                        setBrand(item);
                        setRange('');
                      },
                    })),
                  ]}
                />
              )}
              {!matches.length && <p>Nenhuma tinta encontrada.</p>}
              {showAll ? (
                <div
                  className={
                    catalogGroups.length === 1
                      ? 'color-catalog-groups is-single'
                      : 'color-catalog-groups'
                  }
                >
                  {catalogGroups.map(([catalogBrand, items]) => (
                    <section
                      className="color-catalog-group"
                      key={catalogBrand}
                      aria-label={catalogBrand}
                    >
                      <div className="color-catalog-group-head">
                        <h3>{catalogBrand}</h3>
                        <span>
                          {items.length} {items.length === 1 ? 'cor' : 'cores'}
                        </span>
                      </div>
                      <ul
                        className={
                          catalogGroups.length === 1
                            ? 'color-catalog-list is-single-columns'
                            : 'color-catalog-list'
                        }
                      >
                        {items.map(({ paint }, index) => (
                          <li key={paint.code || paint.name + index}>
                            <button
                              className="swatch-action color-swatch-row"
                              onClick={() =>
                                onMix([
                                  {
                                    ...paint,
                                    drops: 1,
                                  },
                                ])
                              }
                            >
                              <span
                                className="swatch-block"
                                style={{ background: paint.hex }}
                                aria-hidden="true"
                              />
                              <span className="color-swatch-meta">
                                <strong>{paint.name}</strong>
                                <small>
                                  {[paint.code, paint.range]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </small>
                              </span>
                              <span className="sr-only"> · Usar tinta</span>
                              <ArrowUpRight
                                className="color-swatch-arrow"
                                size={15}
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              ) : (
                <ul className="color-catalog-list is-featured">
                  {matches.slice(0, 1).map(({ paint }, index) => (
                    <li key={index}>
                      <button
                        className="swatch-action color-swatch-row"
                        onClick={() =>
                          onMix([
                            {
                              ...paint,
                              drops: 1,
                            },
                          ])
                        }
                      >
                        <span
                          className="swatch-block"
                          style={{ background: paint.hex }}
                          aria-hidden="true"
                        />
                        <span className="color-swatch-meta">
                          <strong>{paint.name}</strong>
                          <small>
                            {[paint.brand, paint.code, paint.range]
                              .filter(Boolean)
                              .join(' · ')}
                          </small>
                        </span>
                        <span className="sr-only"> · Usar tinta</span>
                        <ArrowUpRight
                          className="color-swatch-arrow"
                          size={15}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {!showAll && (
                <button
                  className="tool-secondary"
                  onClick={() => setShowAll(true)}
                >
                  Ver mais tintas
                </button>
              )}
            </section>
            <button
              className="tool-secondary"
              aria-expanded={showMixes}
              onClick={() => setShowMixes((visible) => !visible)}
            >
              {showMixes ? 'Ocultar misturas' : 'Ver misturas'}
            </button>
            {showMixes && (
              <section className="tool-surface">
                <h2>Misturas sugeridas</h2>
                <details className="studio-disclosure">
                  <summary>Escolher duas ou três tintas</summary>
                  <ul>
                    {chosen.map((paint) => (
                      <li key={paintKey(paint)}>
                        {paint.name} · {paint.brand}
                        <button
                          type="button"
                          className="tool-secondary"
                          aria-label={`Retirar ${paint.name} da mistura sugerida`}
                          onClick={() => {
                            setChosen((current) =>
                              current.filter((item) => item !== paint),
                            );
                            setMixMessage('');
                          }}
                        >
                          Retirar
                        </button>
                      </li>
                    ))}
                  </ul>
                  {chosen.length < 3 && (
                    <CatalogPicker
                      selected={{
                        name: 'Selecionar tinta',
                        hex: '#808080',
                        brand: '',
                      }}
                      action="Adicionar tinta à busca"
                      onSelect={(paint) => {
                        if (
                          chosen.some(
                            (item) => paintKey(item) === paintKey(paint),
                          )
                        ) {
                          setMixMessage(
                            'Essa tinta já está na mistura sugerida.',
                          );
                          return;
                        }
                        setChosen((current) => [...current, paint]);
                        setMixMessage('');
                      }}
                    />
                  )}
                  {mixMessage && <p role="status">{mixMessage}</p>}
                </details>
                {mixing && <p role="status">Calculando misturas…</p>}
                {mixFailed && (
                  <p role="alert">
                    Não foi possível calcular as misturas. Reabra as sugestões
                    para tentar novamente.
                  </p>
                )}
                {!mixing && !mixFailed && !recipes.length && (
                  <p>
                    {chosen.length === 1
                      ? 'Escolha mais uma tinta para calcular as proporções.'
                      : 'Nenhuma mistura sugerida para esta busca.'}
                  </p>
                )}
                <ul className="formula-list">
                  {recipes.map((recipe, index) => (
                    <li key={index}>
                      <span
                        className="swatch-block"
                        style={{ background: recipe.hex }}
                        aria-hidden="true"
                      />
                      <div>
                        <strong>{recipe.hex}</strong> · cor estimada
                        <p>
                          Alvo {target}{' '}
                          <span
                            className="catalog-swatch"
                            style={{ background: target }}
                            aria-hidden="true"
                          />
                        </p>
                        <ul>
                          {recipe.ingredients.map(
                            ({ paint, drops }, ingredient) => (
                              <li key={ingredient}>
                                {drops} gotas · {paint.brand} {paint.name}{' '}
                                {[paint.range, paint.code]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                      <button
                        className="tool-secondary"
                        onClick={() =>
                          onMix(
                            recipe.ingredients.map(({ paint, drops }) => ({
                              ...paint,
                              drops,
                            })),
                          )
                        }
                      >
                        Abrir no misturador{' '}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p className="muted">
              Amostras digitais e misturas aproximadas. Teste em uma amostra
              antes de pintar.
            </p>
          </div>
        )}
      </div>
      {mode === 'inventory' && <PaintInventory paints={paints} />}
      {opened.has('image') && (
        <div hidden={mode !== 'image'}>
          <Suspense fallback={<p role="status">Abrindo a imagem…</p>}>
            <ImageExtractor
              onPick={(hex) => {
                imageTransfer.current = true;
                updateTarget(hex, true, 'Cor da imagem de referência');
                setShowAll(true);
                setMode('search');
              }}
            />
          </Suspense>
        </div>
      )}
      {opened.has('correct') && (
        <div hidden={mode !== 'correct'}>
          <Suspense fallback={<p role="status">Abrindo a correção…</p>}>
            <Corrector
              request={request?.drops === undefined ? undefined : request}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}

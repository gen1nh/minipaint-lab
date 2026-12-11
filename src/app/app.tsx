import {
  navigateStudio,
  onStudioBack,
  readStudioHistory,
  readStudioPath,
  updateStudioHistory,
} from '../infrastructure/studio-navigation';
import { readMixDraft, writeMixDraft } from '../infrastructure/mix-draft-store';
import type { PrimerSetup } from '../domain/color/primer';
import { ConfirmDialog } from '../ui/studio-dialog';
import { StudioNoticeProvider } from '../ui/studio-notice';
import { StudioIcon } from '../ui/studio-icon';
import {
  lazy,
  type MouseEvent,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ArrowUpRight, ReceiptText, Search } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import type { Preparation } from '../domain/color/dilution';
import type { RecipePaint } from '../domain/color/saved-recipe';
import './workspace.css';
import { publicPages } from './public-pages';
import { applyPageMetadata } from '../infrastructure/page-metadata';
import { StudioShortcuts, type LabTool } from './studio-shortcuts';
import { PageBackButton } from '../ui/page-back';
import { StudioCursor } from '../ui/studio-cursor';
import { StudioErrorBoundary } from '../ui/error-boundary';
import { StudioHeading } from '../ui/studio-heading';

type Page =
  'home' | 'laboratory' | 'academy' | 'search' | 'not-found' | LabTool;
const loaders: Partial<Record<Page, () => Promise<unknown>>> = {
  home: () => import('./studio-home'),
  academy: () => import('../features/academy/academy'),
  atelier: () => import('../features/paint-mixer/recipe-library'),
  lab: () => import('../features/paint-mixer/mixer'),
  colors: () => import('../features/color-tools/color-tools'),
  ai: () => import('../features/ai-styles/ai-styles'),
  cel: () => import('../features/cel-shading/cel-shading'),
  search: () => import('../features/academy/academy-search'),
  costs: () => import('../features/material-costs/material-costs'),
};
const preloadPage = (target: Page) => {
  void loaders[target]?.();
};
const StudioHome = lazy(() =>
  import('./studio-home').then(({ StudioHome }) => ({ default: StudioHome })),
);
const Academy = lazy(() =>
  import('../features/academy/academy').then(({ Academy }) => ({
    default: Academy,
  })),
);
const RecipeLibrary = lazy(() =>
  import('../features/paint-mixer/recipe-library').then(
    ({ RecipeLibrary }) => ({ default: RecipeLibrary }),
  ),
);
const Mixer = lazy(() =>
  import('../features/paint-mixer/mixer').then(({ Mixer }) => ({
    default: Mixer,
  })),
);
const ColorTools = lazy(() =>
  import('../features/color-tools/color-tools').then(({ ColorTools }) => ({
    default: ColorTools,
  })),
);
const AiStyles = lazy(() =>
  import('../features/ai-styles/ai-styles').then(({ AiStyles }) => ({
    default: AiStyles,
  })),
);
const CelShading = lazy(() =>
  import('../features/cel-shading/cel-shading').then(({ CelShading }) => ({
    default: CelShading,
  })),
);
const AcademySearch = lazy(() =>
  import('../features/academy/academy-search').then(({ AcademySearch }) => ({
    default: AcademySearch,
  })),
);
const MaterialCosts = lazy(() =>
  import('../features/material-costs/material-costs').then(
    ({ MaterialCosts }) => ({ default: MaterialCosts }),
  ),
);
const pages = {
  home: '',
  laboratory: 'laboratorio',
  academy: 'academia',
  lab: 'misturar-tintas',
  colors: 'encontrar-cores',
  ai: 'estilos-ia',
  cel: 'cel-shading',
  atelier: 'meu-atelie',
  costs: 'orcamento',
  search: 'buscar',
  'not-found': '404',
} satisfies Record<Page, string>;
const routeHref = (target: Page) => '/' + pages[target];
const footerDestinations = [
  { page: 'academy', label: 'Academia' },
  { page: 'laboratory', label: 'Laboratório' },
  { page: 'costs', label: 'Orçamento' },
  { page: 'search', label: 'Buscar' },
] as const;
const communityLinks = [
  {
    label: 'Instagram (@gen1nh)',
    href: 'https://www.instagram.com/gen1nh/',
  },
  {
    label: 'GitHub (@gen1nh)',
    href: 'https://github.com/gen1nh',
  },
  {
    label: 'Projeto DragonFruit · Open Resin Alliance',
    href: 'https://github.com/Open-Resin-Alliance/DragonFruit',
  },
] as const;
function readPage(): Page {
  const path = readStudioPath().split('?')[0]!.replace(/\/+$/, '');
  const [segment, nested] = path.split('/');
  if (nested !== undefined && segment !== 'academia') return 'not-found';
  if (segment === 'custos-de-materiais') return 'costs';
  return (
    (Object.keys(pages) as Page[]).find((page) => pages[page] === segment) ??
    'not-found'
  );
}
export function App() {
  const [page, setPage] = useState(readPage);
  useEffect(() => {
    function syncMetadata() {
      const path = '/' + readStudioPath().split('?')[0]!.replace(/\/+$/, '');
      const entry = publicPages[path as keyof typeof publicPages];
      if (!entry && path.startsWith('/academia/')) return;
      applyPageMetadata(
        entry?.title ?? 'Página indisponível | Pincel Guia',
        entry?.description,
        entry ? path : undefined,
      );
    }
    syncMetadata();
    window.addEventListener('popstate', syncMetadata);
    window.addEventListener('hashchange', syncMetadata);
    window.addEventListener('studio-navigate', syncMetadata);
    return () => {
      window.removeEventListener('popstate', syncMetadata);
      window.removeEventListener('hashchange', syncMetadata);
      window.removeEventListener('studio-navigate', syncMetadata);
    };
  }, []);
  const [visited, setVisited] = useState(() => new Set([page]));
  const [primerRequest, setPrimerRequest] = useState(0);
  const [initialPrimer, setInitialPrimer] = useState<PrimerSetup>();
  const [initialPaints, setInitialPaints] = useState<
      RecipePaint[] | undefined
    >(),
    [initialPreparation, setInitialPreparation] = useState<Preparation>(),
    [initialThinner, setInitialThinner] = useState(0),
    [mixVersion, setMixVersion] = useState(0);
  const [draft, setDraft] = useState(readMixDraft);
  const [colorRequest, setColorRequest] = useState<{
    hex: string;
    automatic: boolean;
    context?: string;
    drops?: number;
  }>();
  const inLabTool =
    page === 'lab' ||
    page === 'colors' ||
    page === 'ai' ||
    page === 'cel' ||
    page === 'atelier';
  const mixDirty = useRef(Boolean(draft));
  const onMixDirty = useCallback((dirty: boolean) => { mixDirty.current = dirty; }, []);
  const [pendingMix, setPendingMix] = useState<(() => void) | null>(null);
  const main = useRef<HTMLElement>(null);
  const focusHeading = useRef(false);
  useEffect(() => {
    const restore = () => {
      setPendingMix(null);
      const next = readPage();
      focusHeading.current = true;
      setVisited((current) => new Set([...current, next]));
      setPage(next);
    };
    return onStudioBack(restore);
  }, []);
  useLayoutEffect(() => {
    if (!focusHeading.current) return;
    const container = main.current;
    if (!container) return;
    function focusDestination() {
      const heading = Array.from(container!.querySelectorAll('h1')).find(
        (item) => !item.closest('[hidden]') && item.getClientRects().length,
      );
      if (!heading) return false;
      focusHeading.current = false;
      const id = readStudioHistory().returnFocus;
      const trigger =
        typeof id === 'string' ? document.getElementById(id) : null;
      if (trigger?.getClientRects().length) trigger.focus();
      else {
        heading.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      return true;
    }
    if (focusDestination()) return;
    const observer = new MutationObserver(() => {
      if (focusDestination()) observer.disconnect();
    });
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'hidden'],
    });
    return () => observer.disconnect();
  });
  function go(
    next: Page,
    returnFocus?: string,
    destination?: string,
    contextual = true,
  ) {
    if (next === page) {
      if (next === 'academy') {
        const route = readStudioPath();
        if (route.replace(/\/$/, '') !== 'academia') {
          navigateStudio('/academia');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
      }
      window.scrollTo(0, 0);
      return;
    }
    const path = destination ?? pages[next];
    const returnLabels: Partial<Record<Page, string>> = {
      home: 'Voltar ao início',
      laboratory: 'Voltar ao laboratório',
      costs: 'Voltar ao orçamento',
      academy: 'Voltar à aula',
      lab: 'Voltar à mistura',
      ai: 'Voltar aos estilos',
      cel: 'Voltar ao cel shading',
      colors: 'Voltar à busca de cores',
      atelier: 'Voltar ao ateliê',
    };
    const originLabel = contextual ? returnLabels[page] : undefined;
    const state =
      originLabel && next === 'academy' && destination
        ? { academyReturn: { label: originLabel } }
        : originLabel &&
            ['lab', 'colors', 'ai', 'cel', 'atelier', 'costs'].includes(next)
          ? { toolReturn: originLabel }
          : null;
    if (returnFocus) updateStudioHistory({ returnFocus });
    navigateStudio('/' + path, state);
    focusHeading.current = true;
    setVisited((current) => new Set([...current, next]));
    setPage(next);
  }
  function followPage(event: MouseEvent<HTMLAnchorElement>, next: Page) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    go(next, undefined, undefined, false);
  }
  function openMix(
    paints: RecipePaint[],
    thinner = 0,
    preparation?: Preparation,
    primer?: PrimerSetup,
  ) {
    function apply() {
      try {
        writeMixDraft();
      } catch {
        /* The replacement still applies to this session. */
      }
      setDraft(undefined);
      setInitialPaints(paints);
      setInitialThinner(thinner);
      setInitialPreparation(preparation);
      setInitialPrimer(primer);
      setPrimerRequest(0);
      setMixVersion((version) => version + 1);
      go('lab', page === 'colors' ? 'color-search-results' : undefined);
    }
    if (mixDirty.current) setPendingMix(() => apply);
    else apply();
  }
  const find = (
    hex: string,
    automatic = false,
    context?: string,
    returnFocus?: string,
  ) => {
    setColorRequest({ hex, automatic, context });
    go('colors', returnFocus);
  };
  const navItems = [
    {
      target: 'home' as const,
      href: '/',
      current: page === 'home' ? ('page' as const) : undefined,
      label: 'Início',
      content: (
        <>
          <StudioIcon name="home" size={18} /> <span>Início</span>
        </>
      ),
    },
    {
      target: 'academy' as const,
      href: '/academia',
      current: page === 'academy' ? ('page' as const) : undefined,
      label: 'Academia',
      content: (
        <>
          <StudioIcon name="book" size={18} />
          <span>Academia</span>
        </>
      ),
    },
    {
      target: 'laboratory' as const,
      href: '/laboratorio',
      current:
        page === 'laboratory'
          ? ('page' as const)
          : inLabTool
            ? ('location' as const)
            : undefined,
      label: 'Laboratório de cores',
      content: (
        <>
          <StudioIcon name="palette" size={18} />
          <span>
            Laboratório<span className="nav-label-extended"> de cores</span>
          </span>
        </>
      ),
    },
    {
      target: 'costs' as const,
      href: '/orcamento',
      current: page === 'costs' ? ('page' as const) : undefined,
      label: 'Orçamento',
      content: (
        <>
          <ReceiptText size={18} aria-hidden="true" /> <span>Orçamento</span>
        </>
      ),
    },
    {
      target: 'search' as const,
      href: '/buscar',
      current: page === 'search' ? ('page' as const) : undefined,
      label: 'Buscar',
      content: (
        <>
          <Search size={18} aria-hidden="true" /> <span>Buscar</span>
        </>
      ),
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio workspace">
        <StudioCursor />
        <StudioNoticeProvider>
          <a
            className="skip-to-content"
            href="#conteudo"
            tabIndex={0}
            onClick={(event) => {
              event.preventDefault();
              main.current?.focus();
            }}
          >
            Ir para o conteúdo
          </a>
          <header className="studio-bar">
            <div className="workspace-brand">
              <a
                className="brand"
                href="/"
                onClick={(event) => followPage(event, 'home')}
              >
                <img src="/minipaint-mark.svg" alt="" width="32" height="32" />{' '}
                <span>
                  Pincel <em>Guia</em>
                </span>
              </a>
            </div>
            <nav className="studio-navigation" aria-label="Principal">
              {navItems.map((item) => (
                <a
                  key={item.target}
                  href={item.href}
                  aria-label={item.label}
                  aria-current={item.current}
                  onPointerEnter={() => preloadPage(item.target)}
                  onFocus={() => preloadPage(item.target)}
                  onClick={(event) => followPage(event, item.target)}
                >
                  {item.current && (
                    <motion.span
                      className="studio-nav-pill"
                      data-kind={item.current}
                      aria-hidden="true"
                      initial={{ scale: 0.92 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 520,
                        damping: 34,
                      }}
                    />
                  )}
                  <span className="studio-nav-label">{item.content}</span>
                </a>
              ))}
            </nav>
            <motion.button
              type="button"
              className="tool-primary studio-bar-cta"
              onPointerEnter={() => preloadPage('lab')}
              onFocus={() => preloadPage('lab')}
              onClick={() => go('lab')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              {draft ? 'Retomar mistura' : 'Misturar'}
            </motion.button>
          </header>
        <main
          ref={main}
          id="conteudo"
          className="workspace-content"
          tabIndex={-1}
        >
          {(inLabTool ||
            (page === 'costs' && readStudioHistory().toolReturn)) && (
            <PageBackButton
              label={
                readStudioHistory().toolReturn ??
                (inLabTool ? 'Voltar ao laboratório' : 'Voltar ao início')
              }
              onClick={() => {
                if (readStudioHistory().toolReturn) history.back();
                else go(inLabTool ? 'laboratory' : 'home');
              }}
            />
          )}
          <StudioErrorBoundary onHome={() => go('home')}>
            <Suspense
              fallback={
                <div className="workspace-loading">
                  <p role="status">Carregando ferramenta…</p>
                </div>
              }
            >
            {visited.has('lab') && (
              <div className="page-panel" hidden={page !== 'lab'}>
                <Mixer
                  key={mixVersion}
                  active={page === 'lab'}
                  onDirtyChange={onMixDirty}
                  restoredDraft={draft}
                  onDraftChange={setDraft}
                  onCorrect={(hex, drops) => {
                    setColorRequest({ hex, drops, automatic: false });
                    go('colors', 'correct-current-mix');
                  }}
                  initialPaints={initialPaints}
                  initialThinner={initialThinner}
                  initialPreparation={initialPreparation}
                  initialPrimer={initialPrimer}
                  primerRequest={primerRequest}
                />
              </div>
            )}
            {visited.has('colors') && (
              <div className="page-panel" hidden={page !== 'colors'}>
                <ColorTools request={colorRequest} onMix={openMix} />
              </div>
            )}
            {visited.has('ai') && (
              <div className="page-panel" hidden={page !== 'ai'}>
                <AiStyles onCel={() => go('cel')} />
              </div>
            )}
            {visited.has('cel') && (
              <div className="page-panel" hidden={page !== 'cel'}>
                <CelShading
                  onFind={(hex, context, trigger) =>
                    find(hex, true, context, trigger)
                  }
                />
              </div>
            )}
            {visited.has('costs') && (
              <div className="page-panel" hidden={page !== 'costs'}>
                <MaterialCosts active={page === 'costs'} />
              </div>
            )}
            {page === 'not-found' ? (
              <motion.div
                key="not-found"
                className="page-transition-stage"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <StudioHeading
                  title="Página indisponível"
                  description="Confira o endereço ou volte ao início."
                >
                  <a
                    className="tool-secondary"
                    href="/"
                    onClick={(event) => followPage(event, 'home')}
                  >
                    Voltar ao início
                  </a>
                </StudioHeading>
              </motion.div>
            ) : page === 'home' ? (
              <motion.div
                key="home"
                className="page-transition-stage"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <StudioHome
                  hasDraft={Boolean(draft)}
                  onAcademy={() =>
                    go(
                      'academy',
                      'home-first-lesson',
                      'academia/primeira-miniatura',
                    )
                  }
                  onFind={(hex) => find(hex, true)}
                  onOpen={go}
                />
              </motion.div>
            ) : page === 'search' ? (
              <motion.div
                key="search"
                className="tool-page search-page"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <StudioHeading
                  title="Buscar no Pincel Guia"
                  description="Encontre uma aula, uma técnica, um projeto ou um manual."
                />
                <AcademySearch
                  onOpen={(path) => {
                    navigateStudio(path, {
                      academyReturn: { label: 'Voltar à busca' },
                    });
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }}
                />
              </motion.div>
            ) : page === 'laboratory' ? (
              <motion.div
                key="laboratory"
                className="tool-page laboratory-page"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <StudioHeading
                  title="Laboratório de cores"
                  description="Misture tintas, explore paletas e organize suas receitas."
                />
                <StudioShortcuts onOpen={go} />
              </motion.div>
            ) : ['lab', 'colors', 'ai', 'cel', 'costs'].includes(
                page,
              ) ? null : page === 'atelier' ? (
              <motion.div
                key="atelier"
                className="page-transition-stage"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <RecipeLibrary
                  onLoad={(recipe) =>
                    openMix(
                      recipe.paints,
                      recipe.thinner,
                      recipe.preparation,
                      recipe.primer,
                    )
                  }
                  onMix={() => go('lab')}
                />
              </motion.div>
            ) : (
              <motion.div
                key="academy"
                className="page-transition-stage"
                initial={{ scale: 0.992 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <Academy
                  onFind={find}
                  onPrimer={() => {
                    setPrimerRequest((request) => request + 1);
                    go('lab');
                  }}
                  onShading={() => go('cel')}
                  onMixer={() => go('lab')}
                  onRecipe={openMix}
                />
              </motion.div>
            )}
          </Suspense>
          </StudioErrorBoundary>
        </main>
        <footer className="studio-footer">
          <div className="studio-footer-grid">
            <div className="studio-footer-about">
              <a
                className="studio-footer-brand"
                href={routeHref('home')}
                onClick={(event) => followPage(event, 'home')}
              >
                Pincel <em>Guia</em>
              </a>
              <p>
                Projeto gratuito, comunitário e sem fins lucrativos para estudo
                de pintura de miniaturas. Todos os vídeos, PDFs e catálogos
                reúnem materiais abertos mantendo créditos, links originais e
                direitos dos respectivos autores.
              </p>
            </div>
            <div className="studio-footer-column">
              <h2>Navegação</h2>
              <nav aria-label="Rodapé">
                {footerDestinations.map(({ page: target, label }) => (
                  <a
                    key={target}
                    href={routeHref(target)}
                    onClick={(event) => followPage(event, target)}
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </div>
            <div className="studio-footer-column">
              <h2>Autor e comunidade</h2>
              <p>
                Mantido por <strong>Geninho</strong>. Conheça também o{' '}
                <strong>DragonFruit</strong>, fatiador aberto para impressão 3D
                em resina.
              </p>
              <ul className="studio-footer-links">
                {communityLinks.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noreferrer">
                      {label}
                      <ArrowUpRight size={15} aria-hidden="true" />
                      <span className="sr-only"> (abre em nova aba)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </footer>
        <ConfirmDialog
          open={pendingMix !== null}
          title="Substituir mistura?"
          description="A receita em edição tem alterações pendentes."
          confirmLabel="Substituir mistura"
          onCancel={() => setPendingMix(null)}
          onConfirm={() => {
            pendingMix?.();
            setPendingMix(null);
          }}
        />
      </StudioNoticeProvider>
    </div>
    </MotionConfig>
  );
}

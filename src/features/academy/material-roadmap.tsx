import {
  navigateStudio,
  readStudioHistory,
  readStudioPath,
  onStudioBack,
} from '../../infrastructure/studio-navigation';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Brush,
  CheckCircle2,
  ChevronRight,
  FileText,
  Layers,
  Lightbulb,
  Palette,
  Play,
  ShoppingBag,
  SprayCan,
  Sun,
  Youtube,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { materialRoadmap } from '../../domain/academy/material-roadmap';
import {
  VideoCover,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from '../../ui/media-card';
import './material-roadmap.css';

const stationIcons = [Layers, Brush, Sun, SprayCan];
const panels = [
  { id: 'aprender', title: 'Aprender', icon: BookOpen },
  { id: 'materiais', title: 'Comparar materiais', icon: ShoppingBag },
  { id: 'kit', title: 'Kit inicial', icon: Box },
] as const;

const starterChecklist = [
  '1 pincel redondo n° 1 ou n° 2 com boa ponta',
  'Branco, preto e 2 tintas acrílicas principais',
  'Primer fosco (spray ou pincel) se a peça estiver crua',
  'Copo com água, papel absorvente e pires liso (ou paleta úmida)',
  'Suporte improvisado (tampa de garrafa + fita dupla face ou massa)',
] as const;

const checklistKey = 'minipaint:material-roadmap-checklist:v1';

function readChecklist(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(checklistKey) ?? '[]',
    );
    return Array.isArray(saved)
      ? saved.filter((key): key is string => typeof key === 'string')
      : [];
  } catch {
    return [];
  }
}

type Panel = (typeof panels)[number]['id'];
type Material = (typeof materialRoadmap)[number]['materials'][number];

function readRoadmap(): { index: number; panel: Panel } {
  const [, query] = (
    location.hash || location.pathname + location.search
  ).split('?');
  const slug = readStudioPath().split('?')[0]?.split('/')[2];
  const panel = new URLSearchParams(query).get('painel');
  return {
    index: Math.max(
      0,
      materialRoadmap.findIndex((stage) => stage.id === slug),
    ),
    panel: panel === 'materiais' || panel === 'kit' ? panel : 'aprender',
  };
}

function ProductOption({ product }: { product: Material['economical'] }) {
  if (!product.source) return <>{product.name}</>;
  const isPdf = product.source.endsWith('.pdf');
  const Icon = isPdf ? FileText : ArrowUpRight;
  return (
    <a href={product.source} target="_blank" rel="noreferrer">
      {product.name} <Icon size={14} aria-hidden="true" />
      <span className="sr-only">
        {isPdf
          ? ' (PDF do fabricante, nova aba)'
          : ' (fonte do fabricante, nova aba)'}
      </span>
    </a>
  );
}

export function MaterialRoadmap({
  onLesson,
  children,
}: {
  onLesson: (path: string) => void;
  children: ReactNode;
}) {
  const [{ index, panel }, setRoute] = useState(readRoadmap);
  const [checks, setChecks] = useState(readChecklist);
  const [labChoice, setLabChoice] = useState<Record<string, string>>({});
  const [playingVideo, setPlayingVideo] = useState<string>();
  const stage = materialRoadmap[index]!;
  const next = materialRoadmap[index + 1];
  const StageIcon = stationIcons[index]!;
  const stageHeading = useRef<HTMLHeadingElement>(null);

  const selectedLabOption =
    stage.lab.options.find(
      (option) => option.id === labChoice[stage.id],
    ) ?? stage.lab.options[0]!;
  const completedCount = stage.guides.filter(
    (guide) => checks.includes(`${stage.id}:${guide.title}`),
  ).length;

  useEffect(() => {
    const restore = () => setRoute(readRoadmap());
    return onStudioBack(restore);
  }, []);

  function select(number: number, nextPanel: Panel) {
    setRoute({ index: number, panel: nextPanel });
    setPlayingVideo(undefined);
    const suffix = nextPanel === 'aprender' ? '' : '?painel=' + nextPanel;
    navigateStudio(
      '/academia/materiais/' + materialRoadmap[number]!.id + suffix,
      readStudioHistory(),
      true,
    );
  }

  function toggleCheck(key: string, checked: boolean) {
    const update = (current: string[]) =>
      checked
        ? [...new Set([...current, key])]
        : current.filter((item) => item !== key);
    try {
      const next = update(readChecklist());
      localStorage.setItem(checklistKey, JSON.stringify(next));
      setChecks(next);
    } catch {
      setChecks(update);
    }
  }

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === checklistKey || event.key === null)
        setChecks(readChecklist());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  return (
    <div className="academy-material-roadmap">
      <ol className="academy-material-stages" aria-label="Etapas do roadmap">
        {materialRoadmap.map((item, number) => {
          const Icon = stationIcons[number]!;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={number === index}
                onClick={() =>
                  select(number, panel === 'kit' ? 'aprender' : panel)
                }
              >
                <span className="academy-station-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="academy-station-label">
                  <small>
                    {item.optional ? 'Opcional' : 'Etapa ' + (number + 1)}
                  </small>
                  <strong>{item.title}</strong>
                </span>
                <ChevronRight
                  className="academy-station-arrow"
                  size={16}
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="academy-material-content">
        <div
          className="academy-material-switch"
          role="group"
          aria-label="Conteúdo do roadmap"
        >
          {panels.map(({ id, title, icon: Icon }) => (
            <button
              type="button"
              key={id}
              aria-pressed={panel === id}
              onClick={() => select(index, id)}
            >
              <Icon size={17} aria-hidden="true" />
              {title}
            </button>
          ))}
        </div>

        {panel !== 'kit' && (
          <header className="academy-material-stage-header">
            <div>
              <p>
                {stage.optional
                  ? 'Etapa opcional'
                  : `Etapa ${index + 1} de ${materialRoadmap.filter((item) => !item.optional).length}`}
              </p>
              <h3 aria-live="polite" tabIndex={-1} ref={stageHeading}>
                {stage.title}
              </h3>
              <span className="academy-stage-summary">{stage.summary}</span>
            </div>
            <span className="academy-stage-emblem">
              <StageIcon size={32} strokeWidth={1.5} aria-hidden="true" />
            </span>
          </header>
        )}

        {panel === 'aprender' && (
          <section
            className="academy-material-lesson"
            aria-label="Aprendizado da etapa"
          >
            <div className="academy-learn-spotlight">
              <div className="academy-stage-video">
                <div className="academy-video">
                  {playingVideo === stage.video.id ? (
                    <iframe
                      title={stage.video.title}
                      src={youtubeEmbedUrl(stage.video.id)}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingVideo(stage.video.id)}
                    >
                      <VideoCover id={stage.video.id} />
                      <span className="academy-play-icon">
                        <Play size={22} aria-hidden="true" />
                      </span>
                      <strong>Assistir demonstração prática</strong>
                    </button>
                  )}
                </div>
                <div className="academy-stage-video-meta">
                  <strong>{stage.video.title}</strong>
                  <small>
                    {stage.video.creator} · {stage.video.language}
                  </small>
                  <a
                    className="academy-video-link"
                    href={youtubeWatchUrl(stage.video.id)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Youtube size={16} aria-hidden="true" /> Abrir vídeo
                    original no YouTube
                  </a>
                </div>
              </div>

              <div className="academy-stage-lab">
                <div className="academy-stage-lab-head">
                  <Lightbulb size={18} aria-hidden="true" />
                  <div>
                    <h4>{stage.lab.title}</h4>
                    <small>{stage.lab.subtitle}</small>
                  </div>
                </div>
                <div
                  className="academy-lab-options"
                  role="group"
                  aria-label={stage.lab.title}
                >
                  {stage.lab.options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className="tool-secondary"
                      aria-pressed={selectedLabOption.id === option.id}
                      onClick={() =>
                        setLabChoice((current) => ({
                          ...current,
                          [stage.id]: option.id,
                        }))
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className="academy-lab-answer" aria-live="polite">
                  <strong>{selectedLabOption.summary}</strong>
                  <p>{selectedLabOption.recommendation}</p>
                </div>
              </div>
            </div>

            <div className="academy-learn-head">
              <h4>O que praticar na bancada</h4>
              <span className="academy-stage-progress">
                {completedCount}/{stage.guides.length} dominados
              </span>
            </div>

            <ul className="academy-didactic-list">
              {stage.guides.map((guide) => {
                const key = `${stage.id}:${guide.title}`;
                const done = checks.includes(key);
                return (
                  <li
                    key={guide.title}
                    className={
                      done
                        ? 'academy-didactic-card is-done'
                        : 'academy-didactic-card'
                    }
                  >
                    <label className="academy-didactic-check">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(event) =>
                          toggleCheck(key, event.target.checked)
                        }
                      />
                      <strong>{guide.title}</strong>
                    </label>
                    <p className="academy-didactic-how">{guide.how}</p>
                    <p className="academy-didactic-mistake">
                      <AlertTriangle size={14} aria-hidden="true" />
                      <span>
                        <strong>Evite:</strong> {guide.mistake}
                      </span>
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="academy-material-checkpoint">
              <CheckCircle2 size={18} aria-hidden="true" />
              <div>
                <h4>Quando avançar</h4>
                <p>{stage.checkpoint}</p>
              </div>
            </div>

            <div className="academy-learn-footer">
              <a
                className="academy-video-link"
                id="academy-roadmap-lesson"
                href={'/academia/' + stage.lesson.path}
                onClick={(event) => {
                  if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  onLesson(stage.lesson.path);
                }}
              >
                <Play size={16} aria-hidden="true" /> {stage.lesson.title}
              </a>
              <button
                type="button"
                className="tool-secondary"
                onClick={() => select(index, 'materiais')}
              >
                Ver materiais desta etapa
              </button>
            </div>
          </section>
        )}

        {panel === 'materiais' && (
          <section
            className="academy-material-buy-panel"
            aria-labelledby="material-buy-title"
          >
            <div className="academy-learn-head">
              <h4 id="material-buy-title">Lista de materiais</h4>
              <small className="muted">
                Comece pelo econômico; faça upgrade quando sentir necessidade.
              </small>
            </div>
            <ul className="academy-material-list">
              {stage.materials.map((item) => (
                <li key={item.name}>
                  <h5>{item.name}</h5>
                  <dl>
                    <div>
                      <dt>Econômica</dt>
                      <dd>
                        <ProductOption product={item.economical} />
                      </dd>
                    </div>
                    <div>
                      <dt>Investimento</dt>
                      <dd>
                        <ProductOption product={item.upgrade} />
                      </dd>
                    </div>
                  </dl>
                  {item.note && <p>{item.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {panel === 'kit' && (
          <section
            className="academy-material-kit"
            aria-labelledby="essential-title"
          >
            <div className="academy-learn-head">
              <h3 id="essential-title">Essenciais para a primeira peça</h3>
              <small className="muted">
                O mínimo real para começar hoje sem gastar com extras.
              </small>
            </div>
            <ul className="academy-kit-visuals">
              <li>
                <Box size={22} aria-hidden="true" />
                <strong>Peça e primer</strong>
                <small>
                  Miniatura simples. Primer compatível se a peça estiver crua.
                </small>
              </li>
              <li>
                <Brush size={22} aria-hidden="true" />
                <strong>Pincel e tintas</strong>
                <small>Um pincel redondo, branco, preto e duas cores.</small>
                <div
                  className="academy-kit-colors"
                  role="img"
                  aria-label="Exemplo: branco, preto, azul e ocre"
                >
                  {['#f3f0e6', '#232126', '#3866a6', '#db9b38'].map((color) => (
                    <span key={color} style={{ background: color }} />
                  ))}
                </div>
              </li>
              <li>
                <Palette size={22} aria-hidden="true" />
                <strong>Bancada</strong>
                <small>
                  Pires, água ou diluente compatível, papel e luz de mesa.
                </small>
              </li>
            </ul>
            <div className="academy-kit-checklist">
              <h4>Conferência rápida da bancada</h4>
              <ul>
                {starterChecklist.map((entry) => (
                  <li key={entry}>
                    <label className="inline-check">
                      <input
                        type="checkbox"
                        checked={checks.includes(`kit:${entry}`)}
                        onChange={(event) =>
                          toggleCheck(`kit:${entry}`, event.target.checked)
                        }
                      />
                      <span>{entry}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="academy-kit-skip">
                <strong>Pode deixar para depois:</strong> aerógrafo, dezenas de
                cores prontas, pincel Kolinsky e estufa — nada disso impede sua
                primeira pintura.
              </p>
            </div>
            {children}
          </section>
        )}

        {panel !== 'kit' && next && (
          <button
            type="button"
            className="tool-secondary academy-material-next"
            onClick={() => {
              select(index + 1, panel);
              requestAnimationFrame(() => stageHeading.current?.focus());
            }}
          >
            {next.optional ? 'Explorar aerógrafo (opcional)' : 'Próxima etapa'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

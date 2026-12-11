import { PaintStages } from './paint-stages';
import { PaintCards } from './paint-cards';
import type { RecipePaint } from '../../domain/color/saved-recipe';
import {
  MediaCard,
  MediaGrid,
  VideoCover,
  CoverImage,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from '../../ui/media-card';
import { PageBackButton } from '../../ui/page-back';
import { SectionCallout } from '../../ui/section-callout';
import { useStudioNotice } from '../../ui/studio-notice';
import { StudioHeading } from '../../ui/studio-heading';
import { useEffect, useRef, useState } from 'react';
import { withStorageLock } from '../../infrastructure/storage-lock';
import { academyPublicPages } from '../../domain/academy/public-pages';
import { applyPageMetadata } from '../../infrastructure/page-metadata';
import {
  navigateStudio,
  onStudioBack,
  readStudioHistory,
  readStudioPath,
  updateStudioHistory,
} from '../../infrastructure/studio-navigation';
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  FileText,
  Play,
  Check,
} from 'lucide-react';
import {
  academyCourseCover,
  academyLibrary,
  courses,
  starterKitChecklist,
} from '../../domain/academy/courses';
import {
  BenchGuides,
  WorkshopContent,
  workshopSections,
  type WorkshopSection,
} from './academy-workshop';
import './academy.css';
type AcademyView =
  | 'home'
  | 'courses'
  | 'tips'
  | 'course'
  | 'library'
  | 'bench'
  | WorkshopSection;

const segments = {
  home: '',
  courses: 'cursos',
  tips: 'dicas',
  bench: 'bancada',
  course: 'cursos',
  library: 'biblioteca',
  projects: 'projetos',
  practice: 'treinos',
} as const;

function readRoute() {
  const path = '/' + readStudioPath().split('?')[0]!.replace(/\/+$/, '');
  const [, , section, courseId, lessonId] = path.split('/');
  const workshop = (Object.keys(workshopSections) as WorkshopSection[]).find(
    (key) => segments[key] === section,
  );
  const legacyMaterials = section === 'materiais';
  const view: AcademyView =
    workshop ??
    (section === segments.bench
      ? 'bench'
      : section === segments.courses
        ? courseId
          ? 'course'
          : 'courses'
        : section === segments.tips
          ? 'tips'
          : section === segments.library
            ? 'library'
            : section === 'primeira-miniatura' || legacyMaterials
              ? 'course'
              : 'home');
  const resolvedCourseId = legacyMaterials ? 'materiais' : courseId;
  const resolvedLessonSlug = legacyMaterials ? courseId : lessonId;
  const course =
    courses.find((item) => item.id === resolvedCourseId) ?? courses[0]!;
  return {
    available:
      ['/academia', '/academia/projetos', '/academia/materiais'].includes(
        path,
      ) || Object.hasOwn(academyPublicPages, path),
    view,
    courseId: course.id,
    lessonIndex: Math.max(
      0,
      course.lessons.findIndex((item) => item.id === resolvedLessonSlug),
    ),
  };
}

const modules = [
  {
    view: 'courses',
    title: 'Cursos',
    description:
      'Trilhas em ordem com aulas de fundamentos, materiais e kit inicial, cel shading e NMM.',
    image: '/artwork/academia/cursos.webp',
  },
  {
    view: 'projects',
    title: 'Projetos por estilo',
    description: 'Demonstrações e treinos de anime, realismo e fantasia.',
    image: '/artwork/academia/projetos.webp',
  },
  {
    view: 'course',
    title: 'Materiais e kit inicial',
    description: 'Escolha o kit e prepare sua bancada para a primeira pintura.',
    image: '/artwork/academia/materiais.webp',
  },
  {
    view: 'tips',
    title: 'Dicas práticas',
    description: 'Consulte técnicas de bancada e manuais em PDF.',
    image: '/artwork/academia/dicas.webp',
  },
  {
    view: 'bench',
    title: 'Fichas e etapas de pintura',
    description:
      'Acompanhe uma peça do primer ao brilho e monte receitas de sombra, base e luz.',
    image: '/artwork/academia/etapas.webp',
  },
] as const;

const checklistKey = 'minipaint:material-roadmap-checklist:v1';
function readChecklist(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(checklistKey) ?? '[]',
    );
    return Array.isArray(saved)
      ? saved.filter((entry): entry is string => typeof entry === 'string')
      : [];
  } catch {
    return [];
  }
}

const key = 'minipaint:academy:v1';
const resumeKey = 'minipaint:academy-resume:v1';
function readResume() {
  try {
    return localStorage.getItem(resumeKey);
  } catch {
    return null;
  }
}

function readProgress(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value)
      ? value.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}
export function Academy({
  onFind,
  onPrimer,
  onShading,
  onMixer,
  onRecipe,
}: {
  onFind: (hex: string) => void;
  onPrimer: () => void;
  onShading: () => void;
  onMixer: () => void;
  onRecipe: (paints: RecipePaint[]) => void;
}) {
  const [{ view, courseId, lessonIndex, available }, setRoute] =
    useState(readRoute);
  const sectionHeading = useRef<HTMLHeadingElement>(null);
  const firstModule = useRef<HTMLButtonElement>(null);
  const [playingVideo, setPlayingVideo] = useState<string>();
  const [done, setDone] = useState(readProgress);
  const [lastLesson, setLastLesson] = useState(readResume);
  const [labChoice, setLabChoice] = useState<Record<string, string>>({});
  const [kitChecks, setKitChecks] = useState(readChecklist);
  const notify = useStudioNotice();
  const tipHeading = useRef<HTMLHeadingElement>(null);
  const course = courses.find((c) => c.id === courseId) ?? courses[0]!;
  const lesson = course.lessons[lessonIndex] ?? course.lessons[0]!;
  const id = course.id + '/' + lesson.id;
  const video = lesson.video;
  const viewed = course.lessons.filter((item) =>
    done.includes(course.id + '/' + item.id),
  ).length;
  const nextLesson = course.lessons[lessonIndex + 1];
  const [lastCourseId, lastLessonId] = (lastLesson ?? '').split('/');
  const resumeCourse = courses.find((entry) => entry.id === lastCourseId);
  const lastIndex =
    resumeCourse?.lessons.findIndex((entry) => entry.id === lastLessonId) ?? -1;
  const pending = (entry: { id: string }) =>
    !done.includes(lastCourseId + '/' + entry.id);
  const lessons = resumeCourse?.lessons ?? [];
  const resumeLesson =
    lastIndex >= 0
      ? (lessons.slice(lastIndex).find(pending) ??
        lessons.slice(0, lastIndex).find(pending))
      : undefined;
  const resumeIndex = resumeLesson ? lessons.indexOf(resumeLesson) : 0;
  useEffect(() => {
    if (view !== 'course' || !available) return;
    setLastLesson(id);
    try {
      localStorage.setItem(resumeKey, id);
    } catch {
      // The current lesson can still be used during this visit.
    }
  }, [view, id, available]);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (
        event.storageArea === localStorage &&
        (event.key === key || event.key === checklistKey || event.key === null)
      ) {
        setDone(readProgress());
        setKitChecks(readChecklist());
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => {
    function restore() {
      setPlayingVideo(undefined);
      setRoute(readRoute());
      const focusId = readStudioHistory().academyFocusId;
      requestAnimationFrame(() => {
        const origin =
          typeof focusId === 'string' ? document.getElementById(focusId) : null;
        (
          origin ??
          sectionHeading.current ??
          tipHeading.current ??
          firstModule.current
        )?.focus();
      });
    }
    return onStudioBack(restore);
  }, []);
  useEffect(() => {
    function syncMetadata() {
      const path = '/' + readStudioPath().split('?')[0]!.replace(/\/+$/, '');
      if (!path.startsWith('/academia/')) return;
      const entry = academyPublicPages[path];
      if (entry) applyPageMetadata(entry.title, entry.description, path);
      else if (!readRoute().available) applyPageMetadata('Página indisponível | Pincel Guia');
    }
    syncMetadata();
    window.addEventListener('popstate', syncMetadata);
    window.addEventListener('studio-navigate', syncMetadata);
    return () => {
      window.removeEventListener('popstate', syncMetadata);
      window.removeEventListener('studio-navigate', syncMetadata);
    };
  }, []);

  const fallbackBack =
    view === 'course' ? 'Voltar aos cursos' : 'Voltar à Academia';
  const returnPoint = readStudioHistory().academyReturn;
  const heading =
    view === 'home'
      ? {
          title: 'Academia',
          description:
            'Cursos, projetos e guias práticos para pintar miniaturas.',
        }
      : view === 'courses'
        ? {
            title: 'Cursos',
            description:
              'Trilhas ordenadas em vídeo para evoluir da primeira peça às técnicas avançadas.',
          }
        : view === 'course'
          ? {
              title: course.title,
              description: course.description,
            }
          : view === 'library'
            ? {
                title: 'Biblioteca',
                description:
                  'Guias gratuitos em PDF para abrir e consultar na fonte original.',
              }
            : view === 'tips'
              ? {
                  title: 'Dicas práticas',
                  description:
                    'Consulte técnicas de bancada, controle do pincel, aerógrafo e manuais em PDF.',
                }
              : view === 'bench'
                ? {
                    title: 'Fichas e etapas de pintura',
                    description:
                      'Acompanhe uma peça do primer ao brilho e monte receitas de sombra, base e luz.',
                  }
                : workshopSections[view];

  function navigate(
    next: AcademyView,
    nextCourse?: string,
    index = 0,
    parent = false,
    topic?: string,
  ) {
    if (view === 'home' && next !== 'home') {
      const trigger = document.activeElement;
      if (trigger instanceof HTMLElement && trigger.id) {
        updateStudioHistory({ academyFocusId: trigger.id });
      }
    }
    const collection = courses.find((item) => item.id === nextCourse);
    const slug = [
      'academia',
      segments[next],
      collection?.id,
      collection?.lessons[index]?.id,
      topic,
    ]
      .filter(Boolean)
      .join('/');
    const path = '/' + slug;
    if (path !== location.pathname || location.hash || location.search) {
      if (parent) navigateStudio(path, null, true);
      else {
        const sameCourse =
          next === 'course' && view === 'course' && nextCourse === courseId;
        const label =
          view === 'home'
            ? 'Voltar à Academia'
            : view === 'courses'
              ? 'Voltar aos cursos'
              : view === 'course'
                ? 'Voltar à aula'
                : view === 'tips'
                  ? 'Voltar às dicas'
                  : view === 'projects'
                    ? 'Voltar aos projetos'
                    : 'Voltar';
        navigateStudio(path, {
          academyReturn: { label: sameCourse ? 'Voltar à aula' : label },
        });
      }
      setPlayingVideo(undefined);
      setRoute(readRoute());
    }
    requestAnimationFrame(() =>
      (
        (next === view ? tipHeading.current : sectionHeading.current) ??
        firstModule.current
      )?.focus(),
    );
  }

  function toggleKitCheck(item: string, checked: boolean) {
    const update = (current: string[]) =>
      checked
        ? [...new Set([...current, item])]
        : current.filter((entry) => entry !== item);
    try {
      const next = update(readChecklist());
      localStorage.setItem(checklistKey, JSON.stringify(next));
      setKitChecks(next);
    } catch {
      setKitChecks(update);
    }
  }

  function chooseTip(nextCourse: string, index: number) {
    navigate(view, nextCourse, index);
  }

  const currentTool = lesson.tool
    ? {
        primer: { action: onPrimer, label: 'Comparar sobre primer' },
        mixer: { action: onMixer, label: 'Abrir misturador' },
        shading: {
          action: onShading,
          label: 'Testar luz e sombra no Cel shading',
        },
      }[lesson.tool]
    : undefined;
  async function toggle() {
    const mark = !done.includes(id);
    const apply = (current: string[]) => {
      const others = current.filter((lesson) => lesson !== id);
      return mark ? [...others, id] : others;
    };
    try {
      await withStorageLock(key, () => {
        localStorage.setItem(key, JSON.stringify(apply(readProgress())));
      });
      setDone(readProgress());
    } catch {
      setDone(apply);
      notify('Progresso disponível apenas nesta sessão.', true);
    }
  }
  if (!available) {
    return (
      <StudioHeading
        title="Página indisponível"
        description="Esse endereço não corresponde a uma aula ou seção da Academia."
      >
        <button
          type="button"
          className="tool-secondary"
          onClick={() => navigate('home')}
        >
          Voltar à Academia
        </button>
      </StudioHeading>
    );
  }

  return (
    <div className="tool-page academy" data-view={view}>
      {view !== 'home' && (
        <PageBackButton
          label={returnPoint?.label ?? fallbackBack}
          onClick={() => {
            if (returnPoint) history.back();
            else
              navigate(
                view === 'course' ? 'courses' : 'home',
                undefined,
                0,
                true,
              );
          }}
        />
      )}
      <StudioHeading
        headingRef={view === 'home' ? undefined : sectionHeading}
        title={heading.title}
        description={heading.description}
      >
        {view === 'course' && (
          <div className="academy-course-topbar">
            <span className="studio-tag-pill is-neutral" aria-hidden="true">
              Aula {String(lessonIndex + 1).padStart(2, '0')} /{' '}
              {String(course.lessons.length).padStart(2, '0')}
            </span>
            {course.id === 'fundamentos' && (
              <a
                className="academy-video-link"
                href="/academia/cursos/materiais/primeira-pintura"
                onClick={(event) => {
                  if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  event.preventDefault();
                  navigate('course', 'materiais', 1);
                }}
              >
                Ver kit essencial
              </a>
            )}
          </div>
        )}
        {view === 'projects' && (
          <button
            type="button"
            className="tool-secondary"
            onClick={() => navigate('practice')}
          >
            Treinos de pintura
          </button>
        )}
        {view === 'tips' && (
          <div className="academy-workshop-actions">
            <button
              type="button"
              className="tool-secondary"
              onClick={() => navigate('bench')}
            >
              Fichas e etapas de pintura
            </button>
            <button
              type="button"
              className="tool-secondary"
              onClick={() => navigate('library')}
            >
              Biblioteca de PDFs
            </button>
          </div>
        )}
      </StudioHeading>
      {view === 'home' && (
        <SectionCallout
          title={resumeLesson ? 'Retome seu curso' : 'Primeira miniatura'}
          description={resumeLesson?.title}
        >
          <button
            id="academy-first-lesson"
            className="tool-secondary"
            onClick={() =>
              navigate(
                'course',
                resumeLesson ? resumeCourse?.id : 'fundamentos',
                resumeIndex ?? 0,
              )
            }
          >
            {resumeLesson ? 'Continuar de onde parei' : 'Começar Fundamentos'}
          </button>
        </SectionCallout>
      )}
      {view === 'home' && (
        <MediaGrid aria-label="Módulos da Academia" role="region">
          {modules.map(
            ({ view: destination, title, description, image }, index) => (
              <MediaCard
                key={destination}
                id={'academy-module-' + destination}
                ref={index === 0 ? firstModule : undefined}
                data-module={destination}
                onClick={() =>
                  navigate(
                    destination,
                    destination === 'course' ? 'materiais' : undefined,
                  )
                }
                image={image}
                priority={index === 0}
                title={title}
                description={description}
              />
            ),
          )}
        </MediaGrid>
      )}
      {view === 'bench' && (
        <div className="academy-bench-stack">
          <PaintStages />
          <PaintCards onRecipe={onRecipe} />
        </div>
      )}
      {view === 'courses' && (
        <section className="tool-surface academy-roadmap">
          <ol className="academy-course-grid">
            {courses.map((item) => {
              const finished = item.lessons.filter((tip) =>
                done.includes(item.id + '/' + tip.id),
              ).length;
              const videoCount = item.lessons.filter(
                (entry) => entry.video,
              ).length;
              const progressPct = Math.round(
                (finished / item.lessons.length) * 100,
              );
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="academy-roadmap-course"
                    onClick={() => navigate('course', item.id)}
                  >
                    <div className="academy-course-thumb">
                      <CoverImage
                        className="academy-course-cover"
                        src={academyCourseCover(item.id)}
                        width={480}
                        height={270}
                      />
                      <span className="academy-course-badge" aria-hidden="true">
                        {videoCount} vídeos
                      </span>
                    </div>
                    <span className="academy-course-body">
                      <strong>{item.title}</strong>
                      <small className="academy-course-desc">
                        {item.description}
                      </small>
                      <span className="academy-course-meta">
                        <span>{item.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {finished} de {item.lessons.length}{' '}
                          {item.lessons.length === 1
                            ? 'aula vista'
                            : 'aulas vistas'}
                        </span>
                      </span>
                      <span
                        className="academy-course-progress"
                        aria-hidden="true"
                      >
                        <span
                          className="academy-course-progress-fill"
                          style={{ width: `${progressPct}%` }}
                        />
                      </span>
                      <span className="academy-course-cta" aria-hidden="true">
                        {finished > 0 ? 'Continuar trilha' : 'Iniciar curso'}
                        <ChevronRight size={16} aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      {view === 'library' && (
        <section className="tool-surface academy-library">
          <ResourceLinks resources={academyLibrary} />
        </section>
      )}
      {(view === 'projects' || view === 'practice') && (
        <section className="tool-surface academy-workshop">
          <WorkshopContent section={view} />
        </section>
      )}
      {view === 'tips' && (
        <section className="tool-surface academy-library">
          <BenchGuides />
        </section>
      )}
      {view === 'course' && (
        <div className="academy-layout">
          <section className="tool-surface academy-lesson academy-watch">
            {video && (
              <div className="academy-video">
                {playingVideo === video.id ? (
                  <iframe
                    title={video.title}
                    src={youtubeEmbedUrl(video.id)}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayingVideo(video.id)}
                  >
                    <VideoCover id={video.id} />
                    <span className="academy-play-icon">
                      <Play size={23} aria-hidden="true" />
                    </span>
                    <strong>Assistir ao vídeo</strong>
                  </button>
                )}
              </div>
            )}
            <div className="academy-player-header">
              <div className="academy-player-title">
                <h2 ref={tipHeading} tabIndex={-1}>
                  {lesson.title}
                </h2>
                {video && (
                  <div className="academy-player-meta">
                    <p className="academy-video-credit">
                      {video.creator} ·{' '}
                      {video.language === 'pt-BR'
                        ? 'Português (Brasil)'
                        : video.language === 'en'
                          ? 'Inglês'
                          : 'Italiano'}{' '}
                      · {video.level}
                    </p>
                    <a
                      className="academy-video-link"
                      href={youtubeWatchUrl(video.id)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Abrir vídeo original no YouTube{' '}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
              <div className="academy-lesson-actions">
                <button
                  className={
                    done.includes(id) ? 'tool-secondary' : 'tool-primary'
                  }
                  aria-pressed={done.includes(id)}
                  onClick={toggle}
                >
                  <Check size={18} aria-hidden="true" />{' '}
                  {done.includes(id)
                    ? video
                      ? 'Desmarcar como visto'
                      : 'Desmarcar como vista'
                    : video
                      ? 'Marcar como visto'
                      : 'Marcar como vista'}
                </button>
                {nextLesson && (
                  <button
                    type="button"
                    className={
                      done.includes(id) ? 'tool-primary' : 'tool-secondary'
                    }
                    onClick={() => chooseTip(course.id, lessonIndex + 1)}
                  >
                    Próxima aula · {nextLesson.title}
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
            <div className="academy-lesson-guide">
              <div className="academy-lesson-block">
                <strong className="academy-block-label">Resumo da aula</strong>
                <p>{lesson.summary}</p>
              </div>
              <div className="academy-lesson-block">
                <strong className="academy-block-label">
                  Prática na bancada
                </strong>
                <p>{lesson.drill}</p>
                <details className="studio-disclosure">
                  <summary>Separe para praticar</summary>
                  <ul>
                    <li>Uma peça de teste ou uma sobra com relevo.</li>
                    <li>
                      As tintas da paleta da aula ou cores próximas do seu
                      estoque.
                    </li>
                    <li>
                      Pincel, água, paleta e papel para testar a carga antes de
                      pintar.
                    </li>
                  </ul>
                </details>
              </div>
            </div>
            {(lesson.colors ||
              currentTool ||
              lesson.resources ||
              lesson.lab ||
              lesson.materials ||
              course.id === 'materiais') && (
              <div className="academy-practice" key={id}>
                {lesson.lab && (
                  <div className="academy-lesson-block academy-lesson-wide">
                    <strong className="academy-block-label">
                      {lesson.lab.title}
                    </strong>
                    <p>{lesson.lab.subtitle}</p>
                    <div
                      className="academy-lab-options"
                      role="group"
                      aria-label={lesson.lab.title}
                    >
                      {lesson.lab.options.map((option) => {
                        const chosen =
                          labChoice[id] ?? lesson.lab!.options[0]!.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            className="tool-secondary"
                            aria-pressed={chosen === option.id}
                            onClick={() =>
                              setLabChoice((current) => ({
                                ...current,
                                [id]: option.id,
                              }))
                            }
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    {(() => {
                      const activeOption =
                        lesson.lab.options.find(
                          (option) => option.id === labChoice[id],
                        ) ?? lesson.lab.options[0]!;
                      return (
                        <div className="academy-lab-answer" aria-live="polite">
                          <strong>{activeOption.summary}</strong>
                          <p>{activeOption.recommendation}</p>
                        </div>
                      );
                    })()}
                  </div>
                )}
                {lesson.materials && (
                  <div
                    className="academy-lesson-block academy-lesson-wide"
                    role="region"
                    aria-label="Lista de materiais"
                  >
                    <strong className="academy-block-label">
                      Comparar materiais desta etapa
                    </strong>
                    <ul className="academy-material-compare">
                      {lesson.materials.map((item) => (
                        <li key={item.name}>
                          <strong>{item.name}</strong>
                          <dl>
                            <div>
                              <dt>Econômico</dt>
                              <dd>
                                <MaterialLink product={item.economical} />
                              </dd>
                            </div>
                            <div>
                              <dt>Upgrade</dt>
                              <dd>
                                <MaterialLink product={item.upgrade} />
                              </dd>
                            </div>
                          </dl>
                          {item.note && <small>{item.note}</small>}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {course.id === 'materiais' && (
                  <div className="academy-lesson-block academy-lesson-wide">
                    <strong className="academy-block-label">
                      Kit inicial enxuto (sem gastar à toa)
                    </strong>
                    <ul className="academy-kit-checks">
                      {starterKitChecklist.map((entry) => {
                        const checked = kitChecks.includes(entry);
                        return (
                          <li key={entry}>
                            <label className="inline-check">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) =>
                                  toggleKitCheck(entry, event.target.checked)
                                }
                              />
                              {entry}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {lesson.colors && (
                  <div className="academy-lesson-block">
                    <strong className="academy-block-label">
                      Paleta da aula
                    </strong>
                    <ul
                      className="academy-palette"
                      aria-label="Cores sugeridas"
                    >
                      {lesson.colors.map((hex) => (
                        <li key={hex}>
                          <button
                            className="swatch-action"
                            aria-label={`Buscar tinta ${hex}`}
                            onClick={() => onFind(hex)}
                          >
                            <span
                              className="swatch-block"
                              style={{ background: hex }}
                              aria-hidden="true"
                            />
                            <small>
                              {hex}{' '}
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {currentTool && (
                  <div className="academy-lesson-block">
                    <strong className="academy-block-label">
                      Prática no laboratório
                    </strong>
                    <button
                      type="button"
                      className="tool-secondary"
                      onClick={currentTool.action}
                    >
                      {currentTool.label}{' '}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
                {lesson.resources && (
                  <div className="academy-lesson-block">
                    <strong className="academy-block-label">
                      Material complementar
                    </strong>
                    <ResourceLinks resources={lesson.resources} />
                  </div>
                )}
              </div>
            )}
          </section>
          <aside className="tool-surface academy-lesson-list">
            <div className="academy-playlist-head">
              <h2>Conteúdo do curso</h2>
              <span className="academy-playlist-pct" aria-hidden="true">
                {Math.round((viewed / course.lessons.length) * 100)}%
              </span>
            </div>
            <progress
              value={viewed}
              max={course.lessons.length}
              aria-label="Aulas vistas"
            />
            <p>
              {viewed} de {course.lessons.length} aulas vistas
            </p>
            <ol>
              {course.lessons.map((item, index) => {
                const finished = done.includes(course.id + '/' + item.id);
                const active = item.id === lesson.id;
                return (
                  <li key={item.id}>
                    <button
                      aria-current={active ? 'step' : undefined}
                      onClick={() => chooseTip(course.id, index)}
                    >
                      <span
                        className="academy-lesson-status"
                        aria-hidden="true"
                      >
                        {finished ? (
                          <Check size={15} aria-hidden="true" />
                        ) : active ? (
                          <Play size={14} aria-hidden="true" />
                        ) : (
                          <BookOpen size={15} aria-hidden="true" />
                        )}
                      </span>
                      <span className="academy-lesson-name">
                        <span className="academy-lesson-num" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>
                          {item.title}
                          {finished && <span className="sr-only">, vista</span>}
                        </span>
                      </span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}

function ResourceLinks({ resources }: { resources: typeof academyLibrary }) {
  return (
    <ul className="academy-resources">
      {resources.map((resource) => (
        <li key={resource.url}>
          <a href={resource.url} target="_blank" rel="noreferrer">
            <FileText
              className="academy-pdf-icon"
              size={22}
              aria-hidden="true"
            />
            <span>
              <strong>{resource.title}</strong>
              <small>
                {resource.creator} · {resource.format} · {resource.language}
              </small>
            </span>
            <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function MaterialLink({
  product,
}: {
  product: { name: string; source?: string };
}) {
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

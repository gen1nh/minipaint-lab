import { PaintStages } from './paint-stages';
import { PaintCards } from './paint-cards';
import type { RecipePaint } from '../../domain/color/saved-recipe';
import {
  MediaCard,
  MediaGrid,
  VideoCover,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from '../../ui/media-card';
import { PageBackButton } from '../../ui/page-back';
import { SectionCallout } from '../../ui/section-callout';
import { useStudioNotice } from '../../ui/studio-notice';
import { StudioHeading } from '../../ui/studio-heading';
import { useEffect, useRef, useState } from 'react';
import { withStorageLock } from '../../infrastructure/storage-lock';
import { applyPageMetadata } from '../../infrastructure/page-metadata';
import { academyPublicPages } from '../../domain/academy/public-pages';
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
import { academyLibrary, courses } from '../../domain/academy/courses';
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
  kits: 'materiais',
} as const;

function readRoute() {
  const path = '/' + readStudioPath().split('?')[0]!.replace(/\/+$/, '');
  const [, , section, courseId, lessonId] = path.split('/');
  const workshop = (Object.keys(workshopSections) as WorkshopSection[]).find(
    (key) => segments[key] === section,
  );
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
            : section === 'primeira-miniatura'
              ? 'course'
              : 'home');
  const course = courses.find((item) => item.id === courseId) ?? courses[0]!;
  return {
    available:
      ['/academia', '/academia/projetos', '/academia/materiais'].includes(
        path,
      ) || Object.hasOwn(academyPublicPages, path),
    view,
    courseId: course.id,
    lessonIndex: Math.max(
      0,
      course.lessons.findIndex((item) => item.id === lessonId),
    ),
  };
}

const modules = [
  {
    view: 'courses',
    title: 'Cursos',
    description: 'Aulas em ordem, dos fundamentos à pintura avançada.',
    image: '/artwork/academia/cursos.webp',
  },
  {
    view: 'projects',
    title: 'Projetos por estilo',
    description: 'Demonstrações e treinos de anime, realismo e fantasia.',
    image: '/artwork/academia/projetos.webp',
  },
  {
    view: 'kits',
    title: 'Materiais e kits',
    description: 'Escolha o que comprar e monte seu kit inicial.',
    image: '/artwork/academia/materiais.webp',
  },
  {
    view: 'tips',
    title: 'Dicas práticas',
    description: 'Consulte técnicas de bancada e manuais em PDF.',
    image: '/artwork/academia/dicas.webp',
  },
] as const;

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
        (event.key === key || event.key === null)
      ) {
        setDone(readProgress());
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
    const syncMeta = () => {
      const normalized =
        '/' + readStudioPath().split('?')[0]!.replace(/\/+$/, '');
      const entry = academyPublicPages[normalized];
      if (entry) applyPageMetadata(entry.title, entry.description);
      else if (normalized === '/academia') {
        applyPageMetadata(
          'Academia de pintura de miniaturas | Pincel Guia',
          'Encontre cursos gratuitos de pintura de miniaturas, projetos de anime e realismo, vídeos de bancada e guias em PDF.',
        );
      }
    };
    syncMeta();
    window.addEventListener('popstate', syncMeta);
    window.addEventListener('studio-navigate', syncMeta);
    return () => {
      window.removeEventListener('popstate', syncMeta);
      window.removeEventListener('studio-navigate', syncMeta);
    };
  }, [view]);

  const fallbackBack =
    view === 'course' ? 'Voltar aos cursos' : 'Voltar à Academia';
  const returnPoint = readStudioHistory().academyReturn;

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
              : view === 'kits'
                ? 'Voltar ao roadmap'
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

  function openRoadmapLesson(path: string) {
    updateStudioHistory({ academyFocusId: 'academy-roadmap-lesson' });
    const [section, courseId, lessonId] = path.split('/');
    if (section === 'dicas') {
      navigate('tips', undefined, 0, false, courseId);
      return;
    }
    const collection = courses.find((item) => item.id === courseId);
    const index =
      collection?.lessons.findIndex((item) => item.id === lessonId) ?? -1;
    if (collection && index >= 0) navigate('course', collection.id, index);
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
        title="Academia"
        description="Cursos, projetos e guias práticos para pintar miniaturas."
      />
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
        <MediaGrid columns={4} aria-label="Módulos da Academia" role="region">
          {modules.map(
            ({ view: destination, title, description, image }, index) => (
              <MediaCard
                key={destination}
                id={'academy-module-' + destination}
                ref={index === 0 ? firstModule : undefined}
                data-module={destination}
                onClick={() => navigate(destination)}
                image={image}
                priority
                title={title}
                description={description}
              />
            ),
          )}
        </MediaGrid>
      )}
      {view === 'home' && (
        <SectionCallout
          title="Fichas e etapas de pintura"
          description="Combine sombra, base e luz em receitas prontas e acompanhe uma peça do primer ao brilho."
        >
          <button
            type="button"
            className="tool-secondary"
            onClick={() => navigate('bench')}
          >
            Abrir fichas e etapas <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </SectionCallout>
      )}
      {view === 'bench' && (
        <div className="academy-bench-stack">
          <PaintCards onRecipe={onRecipe} />
          <PaintStages />
        </div>
      )}
      {view === 'courses' && (
        <section className="tool-surface academy-roadmap">
          <div className="academy-roadmap-header">
            <div>
              <h2 ref={sectionHeading} tabIndex={-1}>
                Cursos
              </h2>
              <p>
                Trilhas ordenadas em vídeo para evoluir da primeira peça às
                técnicas avançadas.
              </p>
            </div>
          </div>
          <ol className="academy-course-grid">
            {courses.map((item) => {
              const cover = item.lessons.find(
                (entry) => entry.id === item.coverLesson,
              )?.video;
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
                    {cover && (
                      <div className="academy-course-thumb">
                        <VideoCover
                          className="academy-course-cover"
                          id={cover.id}
                          loading="eager"
                        />
                        <span
                          className="academy-course-badge"
                          aria-hidden="true"
                        >
                          {videoCount} vídeos
                        </span>
                      </div>
                    )}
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
      {view === 'course' && (
        <div className="academy-course-topbar">
          <div className="academy-course-heading">
            <h2 ref={sectionHeading} tabIndex={-1}>
              {course.title}
            </h2>
            <span className="academy-course-pill" aria-hidden="true">
              Aula {String(lessonIndex + 1).padStart(2, '0')} /{' '}
              {String(course.lessons.length).padStart(2, '0')}
            </span>
          </div>
          {course.id === 'fundamentos' && (
            <a
              className="academy-video-link"
              href="/academia/materiais/preparo?painel=kit"
              onClick={(event) => {
                if (
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                navigate('kits', undefined, 0, false, 'preparo?painel=kit');
              }}
            >
              Ver kit essencial
            </a>
          )}
        </div>
      )}
      {view === 'library' && (
        <section className="tool-surface academy-library">
          <h2 ref={sectionHeading} tabIndex={-1}>
            Biblioteca
          </h2>
          <p>Guias gratuitos para abrir na fonte original.</p>
          <ResourceLinks resources={academyLibrary} />
        </section>
      )}
      {(view === 'projects' || view === 'practice' || view === 'kits') && (
        <section
          className={
            view === 'kits'
              ? 'academy-material-workshop'
              : 'tool-surface academy-workshop'
          }
        >
          <div className="academy-workshop-header">
            <h2 ref={sectionHeading} tabIndex={-1}>
              {workshopSections[view].title}
            </h2>
            {view === 'projects' && (
              <button
                type="button"
                className="tool-secondary"
                onClick={() => navigate('practice')}
              >
                Treinos de pintura
              </button>
            )}
          </div>
          <WorkshopContent section={view} onRoadmapLesson={openRoadmapLesson} />
        </section>
      )}
      {view === 'tips' && (
        <section className="tool-surface academy-library">
          <div className="academy-workshop-header">
            <h2 ref={sectionHeading} tabIndex={-1}>
              Dicas práticas
            </h2>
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
          </div>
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
            {(lesson.colors || currentTool || lesson.resources) && (
              <div className="academy-practice" key={id}>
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

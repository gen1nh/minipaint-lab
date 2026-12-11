import {
  navigateStudio,
  readStudioHistory,
} from '../../infrastructure/studio-navigation';
import Fuse from 'fuse.js/basic';
import {
  BookOpen,
  Clapperboard,
  FileText,
  GraduationCap,
  Lightbulb,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  academyCourseCover,
  academyLibrary,
  courses,
} from '../../domain/academy/courses';
import { projectGroups } from '../../domain/academy/projects';
import { benchGuides } from '../../domain/academy/workshop';
import { searchText } from '../../domain/search-text';
import { CoverImage, VideoCover } from '../../ui/media-card';
import { FilterBar } from '../../ui/filter-bar';
import './academy.css';

const kinds = {
  Curso: GraduationCap,
  Aula: BookOpen,
  Dica: Lightbulb,
  Projeto: Clapperboard,
  PDF: FileText,
};

const techniques = [
  ['Preparo e primer', /primer|prepar|lixa|limpeza/],
  ['Pincel e camadas', /pincel|camada|layer|blend|diluic/],
  ['Aerógrafo', /aerograf|airbrush/],
  [
    'Luz e sombra',
    /cel shading|slapchop|zenital|zenithal|sombra|ilumin|contraste/,
  ],
  ['Metal e reflexo', /metali|nmm|metal|reflex/],
] as const;

function levelFor(url: string, keywords: string) {
  if (
    /\/fundamentos(?:\/|$)/.test(url) ||
    /iniciante|primeira miniatura|basico/.test(keywords)
  )
    return 'Iniciante';
  if (/avancad|nmm|non metallic|osl/.test(keywords)) return 'Avançado';
  if (/\/academia\/cursos\//.test(url) || /projeto|tecnica/.test(keywords))
    return 'Intermediário';
  return '';
}

const entries = [
  ...courses.flatMap((course) => [
    {
      title: course.title,
      kind: 'Curso' as const,
      cover: academyCourseCover(course.id),
      context: course.description,
      url: '/academia/cursos/' + course.id,
    },
    ...course.lessons.map((lesson) => ({
      title: lesson.title,
      kind: 'Aula' as const,
      videoId: lesson.video?.id,
      context: course.title,
      url: '/academia/cursos/' + course.id + '/' + lesson.id,
    })),
  ]),
  ...benchGuides.flatMap((guide) =>
    guide.videos.map((video) => ({
      title: video.title,
      kind: 'Dica' as const,
      videoId: video.id,
      context: guide.title,
      url: '/academia/dicas/' + guide.id,
    })),
  ),
  ...projectGroups.flatMap((group) =>
    group.videos.map((video) => ({
      title: video.title,
      kind: 'Projeto' as const,
      videoId: video.id,
      context: group.title,
      url:
        '/academia/projetos/' +
        group.id +
        '?' +
        new URLSearchParams({ q: video.title }),
    })),
  ),
  ...academyLibrary.map((pdf) => ({
    title: pdf.title,
    kind: 'PDF' as const,
    videoId: undefined,
    context: pdf.creator + ' · ' + pdf.language,
    url: pdf.url,
  })),
].map((entry) => {
  const keywords = searchText(
    [entry.title, entry.kind, entry.context].join(' '),
  );
  return {
    ...entry,
    keywords,
    level: levelFor(entry.url, keywords),
    techniques: techniques
      .filter(([, pattern]) => pattern.test(keywords))
      .map(([name]) => name),
  };
});

const index = new Fuse(entries, {
  keys: ['keywords'],
  threshold: 0.27,
  ignoreLocation: true,
});

function readFilter(name: string) {
  const value = new URLSearchParams(location.search).get(name) ?? '';
  const options =
    name === 'tipo'
      ? Object.keys(kinds)
      : name === 'tecnica'
        ? techniques.map(([label]) => label)
        : ['Iniciante', 'Intermediário', 'Avançado'];
  return options.some((option) => option === value) ? value : '';
}

export function AcademySearch({ onOpen }: { onOpen: (path: string) => void }) {
  const [query, setQuery] = useState(
    () => new URLSearchParams(location.search).get('buscar') ?? '',
  );
  const input = useRef<HTMLInputElement>(null);
  const resultList = useRef<HTMLUListElement>(null);
  const [technique, setTechnique] = useState(() => readFilter('tecnica'));
  const [level, setLevel] = useState(() => readFilter('nivel'));
  const [kind, setKind] = useState(() => readFilter('tipo'));
  const [limit, setLimit] = useState(16);
  useEffect(() => {
    input.current?.focus();
  }, []);
  const term = searchText(query);
  const hasFilters = Boolean(kind || technique || level);
  const showResults = term.length >= 2 || hasFilters;
  const ranked =
    term.length >= 2 ? index.search(term).map(({ item }) => item) : entries;
  const results = showResults
    ? ranked.filter(
        (item) =>
          (!kind || item.kind === kind) &&
          (!level || item.level === level) &&
          (!technique || item.techniques.some((value) => value === technique)),
      )
    : [];

  function update(values: Record<string, string>) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(values)) {
      if (value.trim()) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    navigateStudio(url, readStudioHistory(), true);
    setLimit(16);
    if (values.buscar !== undefined) setQuery(values.buscar);
    if (values.tipo !== undefined) setKind(values.tipo);
    if (values.tecnica !== undefined) setTechnique(values.tecnica);
    if (values.nivel !== undefined) setLevel(values.nivel);
  }

  return (
    <section className="academy-search-section" aria-label="Busca da Academia">
      <FilterBar
        as="div"
        variant="panel"
        search={{
          id: 'academy-search-input',
          inputRef: input,
          ariaLabel: 'Buscar na Academia',
          placeholder: 'Buscar aulas, dicas, projetos e PDFs',
          value: query,
          maxLength: 120,
          onChange: (buscar) => update({ buscar }),
          onClear: () => update({ buscar: '' }),
          clearLabel: 'Limpar busca da Academia',
          onKeyDown: (event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing)
              resultList.current?.querySelector('a')?.focus();
          },
        }}
        selects={[
          {
            label: 'Tipo de conteúdo',
            value: kind,
            emptyLabel: 'Todos os tipos',
            options: Object.keys(kinds),
            onChange: (tipo) => update({ tipo }),
          },
          {
            label: 'Técnica',
            value: technique,
            emptyLabel: 'Todas as técnicas',
            options: techniques.map(([name]) => name),
            onChange: (tecnica) => update({ tecnica }),
          },
          {
            label: 'Nível',
            value: level,
            emptyLabel: 'Todos os níveis',
            options: ['Iniciante', 'Intermediário', 'Avançado'],
            onChange: (nivel) => update({ nivel }),
          },
        ]}
        onReset={
          query || hasFilters
            ? () => {
                update({ buscar: '', tipo: '', tecnica: '', nivel: '' });
                input.current?.focus();
              }
            : undefined
        }
      />
      {!showResults && (
        <p>
          Digite pelo menos duas letras. Experimente “primer”, “aerógrafo” ou
          “Goku”.
        </p>
      )}
      {showResults && (
        <>
          <p role="status">
            {results.length
              ? `Mostrando ${Math.min(limit, results.length)} de ${results.length} resultados`
              : 'Nenhum resultado na Academia.'}
          </p>
          <ul className="academy-search-results" ref={resultList}>
            {results.slice(0, limit).map((item, position) => {
              const Icon = kinds[item.kind];
              return (
                <li key={item.kind + ':' + item.title + ':' + item.url}>
                  <a
                    href={item.url}
                    target={item.kind === 'PDF' ? '_blank' : undefined}
                    rel={item.kind === 'PDF' ? 'noreferrer' : undefined}
                    onClick={(event) => {
                      if (
                        item.kind === 'PDF' ||
                        event.ctrlKey ||
                        event.metaKey ||
                        event.shiftKey ||
                        event.altKey
                      )
                        return;
                      event.preventDefault();
                      onOpen(item.url);
                    }}
                  >
                    <span
                      className="academy-search-thumbnail"
                      data-kind={item.kind}
                    >
                      {'cover' in item && item.cover ? (
                        <CoverImage
                          src={item.cover}
                          width={480}
                          height={270}
                          loading={position < 6 ? 'eager' : 'lazy'}
                        />
                      ) : 'videoId' in item && item.videoId ? (
                        <VideoCover
                          id={item.videoId}
                          loading={position < 6 ? 'eager' : 'lazy'}
                          fallback={<Icon size={22} aria-hidden="true" />}
                        />
                      ) : (
                        <Icon size={22} aria-hidden="true" />
                      )}
                    </span>
                    <span className="academy-search-copy">
                      <strong>{item.title}</strong>
                      <small>
                        {[item.kind, item.level, item.context]
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          {limit < results.length && (
            <button
              type="button"
              className="tool-secondary"
              onClick={() => setLimit((current) => current + 16)}
            >
              Mostrar mais resultados
            </button>
          )}
        </>
      )}
    </section>
  );
}

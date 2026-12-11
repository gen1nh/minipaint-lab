import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { studioHeroMedia } from '../src/app/studio-hero-media';
import { publicPages } from '../src/app/public-pages';
import { academyPublicPages } from '../src/domain/academy/public-pages';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

const routeModules: Record<string, string> = {
  '/': '/src/app/studio-home.tsx',
  '/academia': '/src/features/academy/academy.tsx',
  '/buscar': '/src/features/academy/academy-search.tsx',
  '/misturar-tintas': '/src/features/paint-mixer/mixer.tsx',
  '/meu-atelie': '/src/features/paint-mixer/recipe-library.tsx',
  '/encontrar-cores': '/src/features/color-tools/color-tools.tsx',
  '/estilos-ia': '/src/features/ai-styles/ai-styles.tsx',
  '/cel-shading': '/src/features/cel-shading/cel-shading.tsx',
  '/orcamento': '/src/features/material-costs/material-costs.tsx',
  '/custos-de-materiais': '/src/features/material-costs/material-costs.tsx',
};

export function publicHtml(): Plugin {
  const host =
    process.env.VERCEL_ENV === 'production' &&
    process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const configuredUrl =
    process.env.SITE_URL || (host ? 'https://' + host : undefined);
  const origin = configuredUrl ? new URL(configuredUrl).origin : undefined;
  const preview = process.env.VERCEL_ENV === 'preview';

  return {
    name: 'pincel-public-html',
    apply: 'build',
    writeBundle(output, bundle) {
      const directory = resolve(output.dir ?? 'dist');
      const entry = readFileSync(resolve(directory, 'index.html'), 'utf8');
      const pages = Object.entries({ ...publicPages, ...academyPublicPages });
      const links = Object.entries(publicPages)
        .map(
          ([path, page]) =>
            '<li><a href="' +
            path +
            '">' +
            escapeHtml(page.heading) +
            '</a></li>',
        )
        .join('');
      for (const [path, page] of pages) {
        const title = escapeHtml(page.title);
        const description = escapeHtml(page.description);
        const url = origin ? escapeHtml(origin + path) : undefined;
        const imageUrl = origin
          ? escapeHtml(origin + '/artwork/home-hero-800.webp')
          : '/artwork/home-hero-800.webp';
        const metadata = [
          '<meta name="description" content="' + description + '">',
          '<meta property="og:site_name" content="Pincel Guia">',
          '<meta property="og:title" content="' + title + '">',
          '<meta property="og:description" content="' + description + '">',
          '<meta property="og:type" content="website">',
          '<meta property="og:locale" content="pt_BR">',
          '<meta property="og:image" content="' + imageUrl + '">',
          '<meta name="twitter:card" content="summary_large_image">',
          ...(url
            ? [
                '<link rel="canonical" href="' + url + '">',
                '<meta property="og:url" content="' + url + '">',
              ]
            : []),
          ...(preview ? ['<meta name="robots" content="noindex">'] : []),
        ];
        const content =
          '<main><h1>' +
          escapeHtml(page.heading) +
          '</h1><p>' +
          description +
          '</p><nav aria-label="Páginas do Pincel Guia"><ul>' +
          links +
          '</ul></nav></main>';
        const route = path.startsWith('/academia/') ? '/academia' : path;
        const module = routeModules[route];
        const chunks = Object.values(bundle);
        const matchesModule = (id: string | null) =>
          id?.replaceAll('\\', '/').endsWith(module ?? '');
        const chunk = module
          ? (chunks.find(
              (asset) =>
                asset.type === 'chunk' && matchesModule(asset.facadeModuleId),
            ) ??
            chunks.find(
              (asset) =>
                asset.type === 'chunk' &&
                !asset.isEntry &&
                asset.moduleIds.some(matchesModule),
            ))
          : undefined;
        const preload =
          chunk && chunk.type === 'chunk'
            ? '<link rel="modulepreload" crossorigin fetchpriority="low" href="/' +
              escapeHtml(chunk.fileName) +
              '">'
            : '';
        const stylePreload =
          chunk?.type === 'chunk'
            ? [...(chunk.viteMetadata?.importedCss ?? [])]
                .map(
                  (file) =>
                    '<link rel="preload" as="style" crossorigin fetchpriority="low" href="/' +
                    escapeHtml(file) +
                    '">',
                )
                .join('')
            : '';
        const imagePreload =
          path === '/'
            ? `<link rel="preload" as="image" media="(min-width: 661px)" imagesrcset="${escapeHtml(studioHeroMedia.srcSet)}" imagesizes="${escapeHtml(studioHeroMedia.sizes)}" fetchpriority="high">`
            : path === '/academia'
              ? '<link rel="preload" as="image" href="/artwork/academia/cursos.webp" fetchpriority="high">'
              : '';
        const html = entry
          .replace(
            '</head>',
            preload + stylePreload + imagePreload + '\n  </head>',
          )
          .replace(
            /<link rel="preconnect" href="https:\/\/i\.ytimg\.com" crossorigin\s*\/>/,
            route === '/' || route === '/academia'
              ? '<link rel="preconnect" href="https://i.ytimg.com" crossorigin>'
              : '',
          )
          .replace(
            /<title>[^<]*<\/title>\s*(?:<meta\s+name="description"[^>]*>)?/,
            '<title>' + title + '</title>\n    ' + metadata.join('\n    '),
          )
          .replace(
            '<div id="root"></div>',
            '<div id="root">' + content + '</div>',
          );
        const file = resolve(
          directory,
          path === '/' ? 'index.html' : path.slice(1) + '.html',
        );
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
      }
      writeFileSync(
        resolve(directory, '404.html'),
        entry
          .replace(
            /<title>[^<]*<\/title>\s*(?:<meta\s+name="description"[^>]*>)?/,
            '<title>Página indisponível | Pincel Guia</title><meta name="robots" content="noindex">',
          )
          .replace(
            '<div id="root"></div>',
            '<div id="root"><main><h1>Página indisponível</h1><a href="/">Voltar ao início</a></main></div>',
          ),
      );
      writeFileSync(
        resolve(directory, 'robots.txt'),
        'User-agent: *\nAllow: /\n' +
          (origin && !preview ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''),
      );
      if (origin && !preview) {
        const urls = pages
          .map(
            ([path]) =>
              '<url><loc>' + escapeHtml(origin + path) + '</loc></url>',
          )
          .join('\n');
        writeFileSync(
          resolve(directory, 'sitemap.xml'),
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            urls +
            '\n</urlset>\n',
        );
      }
    },
  };
}

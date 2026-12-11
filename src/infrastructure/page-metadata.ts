const defaultDescription =
  'Cursos de pintura de miniaturas, guia de materiais e laboratório de cores.';

function upsertMeta(
  selector: string,
  attr: 'name' | 'property',
  key: string,
  content: string,
) {
  let node = document.querySelector<HTMLMetaElement>(selector);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attr, key);
    document.head.appendChild(node);
  }
  node.setAttribute('content', content);
}

export function applyPageMetadata(
  title: string,
  description?: string,
  path?: string,
) {
  const nextDescription = description ?? defaultDescription;
  document.title = title;
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (canonical && path) {
    const url = new URL(path, canonical.href).href;
    canonical.href = url;
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', url);
  }
  upsertMeta(
    'meta[name="description"]',
    'name',
    'description',
    nextDescription,
  );
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    nextDescription,
  );
}

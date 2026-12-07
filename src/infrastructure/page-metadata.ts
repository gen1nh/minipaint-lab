const defaultDescription =
  'Cursos de pintura de miniaturas, guia de materiais e laboratório de cores.';

export function applyPageMetadata(title: string, description?: string) {
  const nextDescription = description ?? defaultDescription;
  document.title = title;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription)
    metaDescription.setAttribute('content', nextDescription);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDescription = document.querySelector(
    'meta[property="og:description"]',
  );
  if (ogDescription) ogDescription.setAttribute('content', nextDescription);
}

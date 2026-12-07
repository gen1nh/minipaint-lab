export function searchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase()
    .trim();
}

export function searchTerms(value: string): string[] {
  return searchText(value).split(/\s+/).filter(Boolean);
}

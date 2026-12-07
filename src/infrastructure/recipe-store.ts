import { isSavedRecipe, type SavedRecipe } from '../domain/color/saved-recipe';
import { withStorageLock } from './storage-lock';

export const recipeStorageKey = 'minipaint:recipes:v1';

export function readRecipes(): SavedRecipe[] {
  const raw: unknown = JSON.parse(readRawRecipes() ?? '[]');
  if (!Array.isArray(raw) || !raw.every(isSavedRecipe))
    throw new Error('Invalid saved recipes');
  return raw;
}

export async function updateRecipes(
  update: (current: SavedRecipe[]) => SavedRecipe[],
): Promise<SavedRecipe[]> {
  function commit() {
    const next = update(readRecipes());
    if (!next.every(isSavedRecipe)) throw new Error('Invalid recipe');
    localStorage.setItem(recipeStorageKey, JSON.stringify(next));
    return next;
  }

  return withStorageLock(recipeStorageKey, commit);
}

export function readRawRecipes() {
  return localStorage.getItem(recipeStorageKey);
}

export async function recoverRecipes(): Promise<SavedRecipe[]> {
  function recover() {
    const raw = readRawRecipes();
    let entries: unknown;
    try {
      entries = JSON.parse(raw ?? '[]');
    } catch {
      entries = undefined;
    }
    if (Array.isArray(entries) && entries.every(isSavedRecipe)) return entries;
    const valid = Array.isArray(entries) ? entries.filter(isSavedRecipe) : [];
    if (raw !== null)
      localStorage.setItem(
        recipeStorageKey + ':recovery:' + crypto.randomUUID(),
        raw,
      );
    localStorage.setItem(recipeStorageKey, JSON.stringify(valid));
    return valid;
  }

  return withStorageLock(recipeStorageKey, recover);
}

import {
  isRecipeFormula,
  type RecipeFormula,
} from '../domain/color/saved-recipe';

const key = 'minipaint:mix-draft:v1';
export type MixDraft = RecipeFormula;

export function readMixDraft(): MixDraft | undefined {
  try {
    const draft: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return isRecipeFormula(draft) ? draft : undefined;
  } catch {
    return undefined;
  }
}

export function writeMixDraft(draft?: MixDraft) {
  if (draft) localStorage.setItem(key, JSON.stringify(draft));
  else localStorage.removeItem(key);
}

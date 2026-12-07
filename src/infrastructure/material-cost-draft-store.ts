import { withStorageLock } from './storage-lock';

export const materialCostDraftKey = 'minipaint:material-costs:v1';
export const materialUnits = ['g', 'kg', 'mL', 'L', 'un.'] as const;
export type MaterialEntry = {
  id: number;
  name: string;
  unit: (typeof materialUnits)[number];
  price: string;
  packageSize: string;
  used: string;
  includeInQuote?: true;
};

export const proposalDefaults = {
  seller: '',
  client: '',
  project: '',
  validity: '',
  terms: '',
  laborHours: '',
  hourlyRate: '',
  packaging: '',
  shipping: '',
  overhead: '',
  fee: '',
  margin: '',
};

export type ProposalFields = typeof proposalDefaults;
export type MaterialCostDraft = {
  batch: string;
  materials: MaterialEntry[];
  proposal: ProposalFields;
  presets?: MaterialEntry[];
  prepared?: { pieces: number; total: number };
};

export const emptyMaterialCostDraft: MaterialCostDraft = {
  batch: '1',
  materials: [],
  proposal: proposalDefaults,
};

function isEntry(value: unknown): value is MaterialEntry {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<MaterialEntry>;
  return (
    Number.isSafeInteger(row.id) &&
    typeof row.id === 'number' &&
    row.id >= 0 &&
    typeof row.name === 'string' &&
    row.unit !== undefined &&
    materialUnits.includes(row.unit) &&
    typeof row.price === 'string' &&
    typeof row.packageSize === 'string' &&
    typeof row.used === 'string' &&
    (row.includeInQuote === undefined || row.includeInQuote === true)
  );
}

export function readMaterialCostDraft(): MaterialCostDraft | undefined {
  try {
    const decoded: unknown = JSON.parse(
      localStorage.getItem(materialCostDraftKey) ?? 'null',
    );
    if (!decoded || typeof decoded !== 'object') return;
    const { batch, materials, proposal, presets, prepared } =
      decoded as Partial<MaterialCostDraft>;
    if (
      typeof batch !== 'string' ||
      !Array.isArray(materials) ||
      !materials.every(isEntry) ||
      new Set(materials.map(({ id }) => id)).size !== materials.length
    )
      return;
    const cleanProposal = { ...proposalDefaults };
    for (const key of Object.keys(cleanProposal) as (keyof ProposalFields)[]) {
      const value = proposal?.[key];
      if (typeof value === 'string') cleanProposal[key] = value;
    }
    const clean: MaterialCostDraft = {
      batch,
      materials,
      proposal: cleanProposal,
    };
    if (Array.isArray(presets)) {
      clean.presets = [
        ...new Map(
          presets.filter(isEntry).map((row) => [row.id, row]),
        ).values(),
      ];
    }
    if (
      prepared &&
      Number.isSafeInteger(prepared.pieces) &&
      prepared.pieces > 0 &&
      Number.isFinite(prepared.total) &&
      prepared.total >= 0
    ) {
      clean.prepared = prepared;
    }
    return clean;
  } catch {
    return undefined;
  }
}

export function updateMaterialCostDraft(
  update: (draft: MaterialCostDraft) => MaterialCostDraft,
) {
  return withStorageLock(materialCostDraftKey, () => {
    const next = update(readMaterialCostDraft() ?? emptyMaterialCostDraft);
    localStorage.setItem(materialCostDraftKey, JSON.stringify(next));
    return next;
  });
}

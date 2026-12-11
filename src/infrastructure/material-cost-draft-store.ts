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
  contact: '',
  client: '',
  project: '',
  validity: '',
  terms: '',
  quoteTheme: 'editorial',
  quoteAccent: '#ff6b4a',
  quoteLogo: '',
  laborHours: '',
  hourlyRate: '',
  packaging: '',
  shipping: '',
  overhead: '',
  fee: '',
  margin: '',
};

export type ProposalFields = typeof proposalDefaults;
export const proposalTextKeys = [
  'seller',
  'client',
  'project',
  'validity',
  'terms',
] as const;
export type ArchivedProposal = {
  pieces: number;
  total: number;
  fields: Pick<ProposalFields, (typeof proposalTextKeys)[number]>;
};
export type MaterialCostDraft = {
  batch: string;
  materials: MaterialEntry[];
  proposal: ProposalFields;
  presets?: MaterialEntry[];
  prepared?: { pieces: number; total: number };
  archive?: ArchivedProposal[];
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

function cleanArchive(value: unknown): ArchivedProposal[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    if (
      !raw ||
      !Number.isSafeInteger(raw.pieces) ||
      raw.pieces < 1 ||
      !Number.isFinite(raw.total) ||
      raw.total <= 0 ||
      !raw.fields ||
      !proposalTextKeys.every((key) => typeof raw.fields[key] === 'string')
    )
      return [];
    return [
      {
        pieces: raw.pieces,
        total: raw.total,
        fields: raw.fields,
      } as ArchivedProposal,
    ];
  });
}

export function readMaterialCostDraft(): MaterialCostDraft | undefined {
  try {
    const decoded: unknown = JSON.parse(
      localStorage.getItem(materialCostDraftKey) ?? 'null',
    );
    if (!decoded || typeof decoded !== 'object') return;
    const { batch, materials, proposal, presets, prepared, archive } =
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
    if (Array.isArray(archive)) clean.archive = cleanArchive(archive);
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

export function readBudgetHistory() {
  const draft = readMaterialCostDraft();
  return { presets: draft?.presets ?? [], archive: draft?.archive ?? [] };
}

export function parseBudgetHistory(value: unknown) {
  if (!value || typeof value !== 'object')
    throw new Error('Backup de orçamento inválido.');
  const { presets, archive } = value as Partial<MaterialCostDraft>;
  const clean = cleanArchive(archive);
  if (
    !Array.isArray(presets) ||
    !presets.every(isEntry) ||
    !Array.isArray(archive) ||
    clean.length !== archive.length
  ) {
    throw new Error('Backup de orçamento inválido.');
  }
  return { presets, archive: clean };
}

export async function mergeBudgetHistory(
  incoming: ReturnType<typeof parseBudgetHistory>,
) {
  await updateMaterialCostDraft((draft) => {
    const presets = [...(draft.presets ?? [])];
    const names = new Set(
      presets.map(({ name, unit }) => JSON.stringify([name, unit])),
    );
    const usedIds = new Set(
      [...draft.materials, ...presets].map(({ id }) => id),
    );
    let nextId = 0;
    for (const preset of incoming.presets) {
      const key = JSON.stringify([preset.name, preset.unit]);
      if (names.has(key)) continue;
      while (usedIds.has(nextId)) nextId++;
      presets.push({ ...preset, id: nextId });
      usedIds.add(nextId);
      names.add(key);
    }
    const archive = [...(draft.archive ?? [])];
    const archiveKey = ({ pieces, total, fields }: ArchivedProposal) =>
      JSON.stringify([
        pieces,
        total,
        ...proposalTextKeys.map((key) => fields[key]),
      ]);
    const entries = new Set(archive.map(archiveKey));
    for (const entry of incoming.archive) {
      const key = archiveKey(entry);
      if (entries.has(key)) continue;
      archive.push(entry);
      entries.add(key);
    }
    return { ...draft, presets, archive };
  });
  window.dispatchEvent(
    new StorageEvent('storage', {
      key: materialCostDraftKey,
      storageArea: localStorage,
    }),
  );
}

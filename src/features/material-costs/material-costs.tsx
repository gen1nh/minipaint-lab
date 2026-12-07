import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  Printer,
  Download,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  materialUnits,
  emptyMaterialCostDraft,
  proposalTextKeys,
  type ArchivedProposal,
  materialCostDraftKey,
  type MaterialCostDraft,
  type ProposalFields,
  readMaterialCostDraft,
  updateMaterialCostDraft,
  type MaterialEntry,
} from '../../infrastructure/material-cost-draft-store';
import { ConfirmDialog, StudioDialog } from '../../ui/studio-dialog';
import { StudioHeading } from '../../ui/studio-heading';
import { materialCost } from './material-cost';
import { MaterialCatalog } from './material-catalog';
import type { MaterialChoice } from './material-supplies';
import './material-costs.css';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});
const decimalPrice = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  maximumFractionDigits: 2,
});
const quantityFormat = new Intl.NumberFormat('pt-BR', {
  useGrouping: false,
  maximumSignificantDigits: 15,
});
const units = {
  g: ['mass', 1],
  kg: ['mass', 1000],
  mL: ['volume', 1],
  L: ['volume', 1000],
  'un.': ['count', 1],
} as const;

function readNumber(value: string) {
  const raw = value.trim();
  const cleaned = raw.includes(',')
    ? /^(?:\d+|\d{1,3}(?:\.\d{3})+)?[,]\d*$/.test(raw)
      ? raw.replaceAll('.', '').replace(',', '.')
      : ''
    : raw;
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(cleaned) ? Number(cleaned) : NaN;
}

type MaterialValues = Omit<MaterialEntry, 'id'>;

function newMaterialId() {
  const [high = 0, low = 0] = crypto.getRandomValues(new Uint32Array(2));
  return high * 0x200000 + (low & 0x1fffff);
}

function changeUnit(item: MaterialValues, unit: MaterialEntry['unit']) {
  if (unit === item.unit) return item;
  const [from, fromScale] = units[item.unit];
  const [to, toScale] = units[unit];
  function convert(value: string) {
    const amount = readNumber(value) * (fromScale / toScale);
    return from === to && Number.isFinite(amount)
      ? quantityFormat.format(amount)
      : '';
  }
  return {
    ...item,
    unit,
    packageSize: convert(item.packageSize),
    used: convert(item.used),
  };
}

function describeMaterialStatus(item: MaterialEntry, cost?: number) {
  const price = readNumber(item.price);
  const pkg = readNumber(item.packageSize);
  const used = readNumber(item.used);
  if (cost !== undefined) {
    return {
      complete: true,
      detail: `${quantityFormat.format(used)} de ${quantityFormat.format(pkg)} ${item.unit} × ${currency.format(price)}/emb.`,
      priceText: currency.format(cost),
    };
  }
  const missing: string[] = [];
  if (!Number.isFinite(price) || price < 0) missing.push('preço');
  if (!Number.isFinite(pkg) || pkg <= 0) missing.push('embalagem');
  if (!Number.isFinite(used) || used < 0) missing.push('uso');
  return {
    complete: false,
    detail: missing.length
      ? `Falta informar: ${missing.join(', ')}`
      : 'Valores pendentes',
    priceText: 'Pendente',
  };
}

const fields = [
  { key: 'price', label: 'Preço da embalagem (R$)' },
  { key: 'packageSize', label: 'Quantidade na embalagem' },
  { key: 'used', label: 'Quantidade gasta no lote' },
] as const;

function MaterialEditor({
  initial,
  onClose,
  onSave,
  onRemove,
}: {
  initial: MaterialEntry | null;
  onClose: () => void;
  onSave: (value: MaterialValues) => void;
  onRemove: () => void;
}) {
  const [item, setItem] = useState<MaterialValues | null>(initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const focusField = useRef<'name' | 'price'>('name');
  const choosing = !item;
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    const target = choosing
      ? '[data-catalog-focus]'
      : '[data-field="' + focusField.current + '"]';
    element
      .querySelector<HTMLInputElement>(target)
      ?.focus({ preventScroll: true });
  }, [choosing]);

  function select(choice: MaterialChoice) {
    focusField.current = choice.name ? 'price' : 'name';
    setItem({ ...choice, price: '', used: '', includeInQuote: true });
  }

  return (
    <StudioDialog
      dialogRef={dialog}
      title={initial ? 'Editar insumo' : 'Adicionar insumo'}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {!initial && (
        <div hidden={!choosing}>
          <MaterialCatalog onAdd={select} />
        </div>
      )}
      {item ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (item.name.trim()) onSave({ ...item, name: item.name.trim() });
          }}
        >
          <div className="material-cost-fields">
            <label className="material-cost-name">
              Material
              <input
                required
                data-field="name"
                value={item.name}
                onChange={(event) =>
                  setItem({ ...item, name: event.target.value })
                }
              />
            </label>
            <label>
              Unidade
              <select
                value={item.unit}
                onChange={(event) =>
                  setItem(
                    changeUnit(
                      item,
                      event.target.value as MaterialEntry['unit'],
                    ),
                  )
                }
              >
                {materialUnits.map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
            </label>
            {fields.map(({ key, label }) => (
              <label key={key}>
                {label}
                {key === 'price' ? '' : ' (' + item.unit + ')'}
                <input
                  data-field={key}
                  inputMode="decimal"
                  value={item[key]}
                  onChange={(event) =>
                    setItem({ ...item, [key]: event.target.value })
                  }
                />
              </label>
            ))}
          </div>
          <div className="studio-dialog-actions">
            {initial ? (
              <button
                type="button"
                className="tool-secondary"
                onClick={onRemove}
              >
                <Trash2 size={16} aria-hidden="true" /> Remover insumo
              </button>
            ) : (
              <button
                type="button"
                className="tool-secondary"
                onClick={() => setItem(null)}
              >
                Voltar à busca
              </button>
            )}
            <button type="button" className="tool-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="tool-primary">
              {initial ? 'Salvar alterações' : 'Incluir no lote'}
            </button>
          </div>
        </form>
      ) : (
        <div className="studio-dialog-actions">
          <button type="button" className="tool-secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      )}
    </StudioDialog>
  );
}

export function MaterialCosts({ active }: { active: boolean }) {
  const [draft, setDraft] = useState(
    () => readMaterialCostDraft() ?? emptyMaterialCostDraft,
  );
  const {
    materials,
    batch,
    proposal,
    presets = [],
    prepared,
    archive = [],
  } = draft;
  const [presetId, setPresetId] = useState('');
  const selectedPreset = presets.find(({ id }) => String(id) === presetId);
  const pending = useRef<
    Array<(current: MaterialCostDraft) => MaterialCostDraft>
  >([]);
  const writes = useRef(Promise.resolve());
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [confirmReplacement, setConfirmReplacement] = useState(false);
  const [view, setView] = useState<'costs' | 'proposal'>('costs');
  const [editor, setEditor] = useState<{
    initial: MaterialEntry | null;
  } | null>(null);
  const addTrigger = useRef<HTMLButtonElement>(null);
  const editorTrigger = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();
  const proposalHeading = useRef<HTMLHeadingElement>(null);
  const [storageError, setStorageError] = useState(false);
  const [updatedInAnotherTab, setUpdatedInAnotherTab] = useState(false);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (
        event.storageArea === localStorage &&
        (event.key === materialCostDraftKey || event.key === null)
      ) {
        if (!pending.current.length)
          setDraft(readMaterialCostDraft() ?? emptyMaterialCostDraft);
        setUpdatedInAnotherTab(true);
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function save(change: (current: MaterialCostDraft) => MaterialCostDraft) {
    pending.current.push(change);
    setDraft(change);
    writes.current = writes.current.then(async () => {
      const changes = pending.current.slice();
      if (!changes.length) return;
      try {
        await updateMaterialCostDraft((current) =>
          changes.reduce((next, apply) => apply(next), current),
        );
        pending.current.splice(0, changes.length);
        if (!pending.current.length)
          setDraft(readMaterialCostDraft() ?? emptyMaterialCostDraft);
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    });
  }
  const pieces = readNumber(batch);
  const priced = materials.map((item) => {
    return {
      item,
      cost: materialCost(
        readNumber(item.price),
        readNumber(item.packageSize),
        readNumber(item.used),
      ),
    };
  });
  const included = priced.filter(
    ({ item }) =>
      item.includeInQuote ||
      [item.price, item.packageSize, item.used].some((value) => value.trim()),
  );
  const complete = included.every(({ cost }) => cost !== undefined);
  const validPieces = Number.isSafeInteger(pieces) && pieces >= 1;
  const total = priced.reduce((sum, row) => sum + (row.cost ?? 0), 0);
  const ready =
    included.length > 0 && complete && Number.isFinite(total) && validPieces;

  const expenses = (
    [
      'laborHours',
      'hourlyRate',
      'packaging',
      'shipping',
      'overhead',
      'fee',
      'margin',
    ] as const
  ).map((key) => (proposal[key].trim() ? readNumber(proposal[key]) : 0));
  const [
    hours = 0,
    rate = 0,
    packaging = 0,
    shipping = 0,
    overhead = 0,
    fee = 0,
    margin = 0,
  ] = expenses;
  const laborAndExtras = hours * rate + packaging + shipping + overhead;
  const productionCost = total + laborAndExtras;
  const sale = productionCost / (1 - (fee + margin) / 100);
  const validQuote =
    validPieces &&
    complete &&
    expenses.every((value) => Number.isFinite(value) && value >= 0) &&
    fee + margin < 100 &&
    Number.isFinite(sale) &&
    sale > 0;
  const roundedSale = Number(decimalPrice.format(sale));
  const feeAndMarginAmount = validQuote
    ? Math.max(0, roundedSale - productionCost)
    : 0;
  const activeExtrasCount = [packaging, shipping, overhead, fee, margin].filter(
    (value) => value > 0,
  ).length;
  const shareDenominator = validQuote && roundedSale > 0 ? roundedSale : 1;
  const materialsShare = validQuote
    ? Math.min(100, Math.round((total / shareDenominator) * 100))
    : 0;
  const laborShare = validQuote
    ? Math.min(
        100 - materialsShare,
        Math.round((laborAndExtras / shareDenominator) * 100),
      )
    : 0;
  const marginShare = validQuote
    ? Math.max(0, 100 - materialsShare - laborShare)
    : 0;
  const proposalPieces = prepared?.pieces ?? (validPieces ? pieces : undefined);
  const proposalTotal =
    prepared?.total ?? (validQuote ? roundedSale : undefined);
  const exportable =
    proposalTotal !== undefined &&
    proposalTotal > 0 &&
    Boolean(proposal.project.trim());

  function savePreset(item: MaterialEntry) {
    const id = newMaterialId();
    save((current) => {
      const presets = current.presets ?? [];
      const existing = presets.find(
        (preset) => preset.name === item.name && preset.unit === item.unit,
      );
      const next = { ...item, id: existing?.id ?? id };
      return {
        ...current,
        presets: [...presets.filter(({ id }) => id !== next.id), next],
      };
    });
  }

  function archiveCurrent(current: MaterialCostDraft) {
    if (!current.prepared || current.prepared.total <= 0)
      return current.archive ?? [];
    const fields = Object.fromEntries(
      proposalTextKeys.map((key) => [key, current.proposal[key]]),
    ) as ArchivedProposal['fields'];
    return [{ ...current.prepared, fields }, ...(current.archive ?? [])];
  }

  function restoreProposal(index: number) {
    save((current) => {
      const previous = current.archive?.[index];
      if (!previous) return current;
      return {
        ...current,
        prepared: { pieces: previous.pieces, total: previous.total },
        proposal: { ...current.proposal, ...previous.fields },
        archive: archiveCurrent({
          ...current,
          archive: current.archive?.filter((_, item) => item !== index),
        }),
      };
    });
    requestAnimationFrame(() => proposalHeading.current?.focus());
  }

  function prepareProposal() {
    if (!validQuote || roundedSale <= 0) return;
    setConfirmReplacement(false);
    save((current) => ({
      ...emptyMaterialCostDraft,
      presets: current.presets,
      archive: archiveCurrent(current),
      proposal: {
        ...emptyMaterialCostDraft.proposal,
        seller: current.proposal.seller,
      },
      prepared: { pieces, total: roundedSale },
    }));
    setView('proposal');
    requestAnimationFrame(() => proposalHeading.current?.focus());
  }
  async function exportPdf() {
    if (
      !exportable ||
      proposalPieces === undefined ||
      proposalTotal === undefined
    )
      return;
    setDownloading(true);
    setDownloadError('');
    try {
      const { downloadQuote } = await import('./download-quote');
      await downloadQuote(
        proposal,
        proposalPieces,
        currency.format(proposalTotal),
      );
    } catch (error) {
      setDownloadError(
        error instanceof RangeError
          ? error.message
          : 'Não foi possível baixar o PDF. Tente novamente.',
      );
    } finally {
      setDownloading(false);
    }
  }
  function setProposalField(key: keyof ProposalFields, value: string) {
    save((current) => ({
      ...current,
      proposal: { ...current.proposal, [key]: value },
    }));
  }

  function closeEditor() {
    setEditor(null);
    requestAnimationFrame(() => {
      const target = editorTrigger.current?.isConnected
        ? editorTrigger.current
        : addTrigger.current;
      target?.focus({ preventScroll: true });
    });
  }

  function commitMaterial(value: MaterialValues) {
    const initial = editor?.initial;
    if (initial) {
      const keys = ['name', 'unit', 'packageSize', 'price', 'used'] as const;
      const patch = Object.fromEntries(
        keys
          .filter((key) => value[key] !== initial[key])
          .map((key) => [key, value[key]]),
      );
      save((current) => ({
        ...current,
        materials: current.materials.map((item) =>
          item.id === initial.id ? { ...item, ...patch } : item,
        ),
      }));
    } else {
      const id = newMaterialId();
      save((current) => ({
        ...current,
        materials: [...current.materials, { ...value, id }],
      }));
    }
    closeEditor();
  }

  return (
    <div className="tool-page quote-page">
      <StudioHeading
        title="Orçamento"
        description="Calcule os gastos, defina seu preço e prepare uma proposta para o cliente."
      />
      {storageError && (
        <p role="status">
          O navegador não conseguiu salvar o rascunho. Os dados continuam nesta
          aba.
        </p>
      )}
      {updatedInAnotherTab && !storageError && (
        <p role="status">
          Rascunho editado em outra aba. Para cada campo, vale a última edição
          salva.
        </p>
      )}
      <div
        className="tool-modes quote-modes"
        role="group"
        aria-label="Etapas do orçamento"
      >
        <button
          aria-pressed={view === 'costs'}
          onClick={() => setView('costs')}
        >
          Custos e preço
        </button>
        <button
          aria-pressed={view === 'proposal'}
          onClick={() => setView('proposal')}
        >
          Proposta ao cliente
        </button>
      </div>
      <div className="material-cost-workbench" hidden={view !== 'costs'}>
        <div className="budget-workspace">
          <section
            className="tool-surface material-cost-list"
            aria-labelledby="material-cost-items"
          >
            <div className="budget-list-header">
              <div className="budget-section-title">
                <h2 id="material-cost-items">Insumos do lote</h2>
                {materials.length > 0 && (
                  <span className="budget-count-pill">
                    {materials.length}{' '}
                    {materials.length === 1 ? 'item' : 'itens'}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="tool-primary"
                ref={addTrigger}
                aria-haspopup="dialog"
                onClick={(event) => {
                  editorTrigger.current = event.currentTarget;
                  setEditor({ initial: null });
                }}
              >
                <Plus size={16} aria-hidden="true" /> Adicionar insumo
              </button>
            </div>
            {presets.length > 0 && (
              <div className="budget-presets">
                <label>
                  Insumos salvos
                  <select
                    value={selectedPreset ? presetId : ''}
                    onChange={(event) => setPresetId(event.target.value)}
                  >
                    <option value="">Escolha um insumo</option>
                    {presets.map(({ id, name, unit }) => (
                      <option value={id} key={id}>
                        {name} · {unit}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="tool-secondary"
                  disabled={!selectedPreset}
                  onClick={() => {
                    if (!selectedPreset) return;
                    const item = { ...selectedPreset, id: newMaterialId() };
                    save((current) => ({
                      ...current,
                      materials: [...current.materials, item],
                    }));
                  }}
                >
                  Usar no lote
                </button>
                <button
                  type="button"
                  className="tool-secondary"
                  disabled={!selectedPreset}
                  onClick={() => {
                    const id = selectedPreset?.id;
                    save((current) => ({
                      ...current,
                      presets: current.presets?.filter(
                        (preset) => preset.id !== id,
                      ),
                    }));
                    setPresetId('');
                  }}
                >
                  Remover preset
                </button>
              </div>
            )}
            {!materials.length && (
              <p className="budget-empty-banner">O lote está sem insumos.</p>
            )}
            {priced.length > 0 && (
              <div className="budget-items-stack">
                {priced.map(({ item, cost }, index) => {
                  const name = item.name.trim() || `Insumo ${index + 1}`;
                  const status = describeMaterialStatus(item, cost);
                  return (
                    <motion.fieldset
                      className="material-cost-item"
                      data-incomplete={status.complete ? undefined : 'true'}
                      key={item.id}
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.14 }}
                    >
                      <legend className="sr-only">{name}</legend>
                      <div className="budget-row-heading">
                        <span
                          className={
                            status.complete
                              ? 'budget-row-icon is-ready'
                              : 'budget-row-icon is-pending'
                          }
                          aria-hidden="true"
                        >
                          {status.complete ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <AlertCircle size={15} />
                          )}
                        </span>
                        <div className="budget-row-info">
                          <strong>{name}</strong>
                          <small
                            className={
                              status.complete
                                ? undefined
                                : 'budget-item-pending'
                            }
                          >
                            {status.detail}
                            {cost !== undefined && validPieces && (
                              <span>
                                {' '}
                                · {currency.format(cost / pieces)}/peça
                              </span>
                            )}
                          </small>
                        </div>
                        <div className="budget-row-actions">
                          <span
                            className={
                              status.complete
                                ? 'budget-item-cost'
                                : 'budget-item-cost is-pending'
                            }
                          >
                            {status.priceText}
                          </span>
                          <button
                            type="button"
                            className="budget-edit-btn"
                            disabled={!item.name.trim()}
                            aria-label={`Salvar ${name} como preset`}
                            onClick={() => savePreset(item)}
                          >
                            Salvar preset
                          </button>
                          <button
                            type="button"
                            className="budget-edit-btn"
                            aria-haspopup="dialog"
                            aria-label={`Editar ${name}`}
                            onClick={(event) => {
                              editorTrigger.current = event.currentTarget;
                              setEditor({ initial: item });
                            }}
                          >
                            <Pencil size={14} aria-hidden="true" />
                            <span>
                              {status.complete ? 'Editar' : 'Completar'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </motion.fieldset>
                  );
                })}
              </div>
            )}
          </section>

          <section
            className="tool-surface material-cost-config"
            aria-labelledby="budget-production-title"
          >
            <h2 id="budget-production-title">Produção e precificação</h2>
            <div className="budget-primary-fields">
              <label>
                Peças aproveitáveis
                <span className="budget-unit-input">
                  <input
                    inputMode="numeric"
                    value={batch}
                    onChange={(event) => {
                      const batch = event.target.value;
                      save((current) => ({ ...current, batch }));
                    }}
                    aria-invalid={!validPieces}
                  />
                  <span aria-hidden="true">un</span>
                </span>
              </label>
              <label>
                Horas de trabalho
                <span className="budget-unit-input">
                  <input
                    inputMode="decimal"
                    value={proposal.laborHours}
                    onChange={(event) =>
                      setProposalField('laborHours', event.target.value)
                    }
                  />
                  <span aria-hidden="true">h</span>
                </span>
              </label>
              <label>
                Valor por hora (R$)
                <span className="budget-unit-input">
                  <span className="budget-unit-prefix" aria-hidden="true">
                    R$
                  </span>
                  <input
                    inputMode="decimal"
                    value={proposal.hourlyRate}
                    onChange={(event) =>
                      setProposalField('hourlyRate', event.target.value)
                    }
                  />
                </span>
              </label>
            </div>
            {!validPieces && (
              <p className="budget-status-hint is-pending">
                Informe um número inteiro de peças maior que zero.
              </p>
            )}
            <details className="studio-disclosure budget-extras-disclosure">
              <summary>
                <span>Mão de obra e outros gastos</span>
                {activeExtrasCount > 0 && (
                  <span className="budget-summary-badge">
                    {activeExtrasCount}{' '}
                    {activeExtrasCount === 1 ? 'ativo' : 'ativos'}
                  </span>
                )}
              </summary>
              <div className="quote-expenses budget-extras-grid">
                {(
                  [
                    ['packaging', 'Embalagem (R$)', 'R$', 'prefix'],
                    ['shipping', 'Frete (R$)', 'R$', 'prefix'],
                    [
                      'overhead',
                      'Energia e outros custos (R$)',
                      'R$',
                      'prefix',
                    ],
                    ['fee', 'Taxas sobre a venda (%)', '%', 'suffix'],
                    ['margin', 'Margem sobre a venda (%)', '%', 'suffix'],
                  ] as const
                ).map(([key, label, unit, placement]) => (
                  <label key={key}>
                    {label}
                    <span className="budget-unit-input">
                      {placement === 'prefix' && (
                        <span className="budget-unit-prefix" aria-hidden="true">
                          {unit}
                        </span>
                      )}
                      <input
                        inputMode="decimal"
                        value={proposal[key]}
                        onChange={(event) =>
                          setProposalField(key, event.target.value)
                        }
                      />
                      {placement === 'suffix' && (
                        <span aria-hidden="true">{unit}</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
              <p className="budget-status-hint">
                Taxas e margem são percentuais do preço final. A soma precisa
                ser menor que 100%.
              </p>
            </details>
          </section>
        </div>

        <section
          className="tool-surface material-cost-total"
          aria-labelledby="material-cost-total"
        >
          <div className="budget-summary-head">
            <h2 id="material-cost-total">Resumo do lote</h2>
            {validQuote && feeAndMarginAmount > 0 && (
              <span className="budget-margin-tag">
                +{currency.format(feeAndMarginAmount)} taxas/margem
              </span>
            )}
          </div>
          <dl
            aria-live="polite"
            className="quote-price-summary"
            data-ready={validQuote ? 'true' : 'false'}
            hidden={!materials.length && !validQuote}
          >
            <div>
              <dt>Preço final do lote</dt>
              <dd>{validQuote ? currency.format(roundedSale) : '—'}</dd>
            </div>
            {validPieces && pieces > 1 && (
              <div>
                <dt>Preço por peça</dt>
                <dd>
                  {validQuote ? currency.format(roundedSale / pieces) : '—'}
                </dd>
              </div>
            )}
          </dl>
          {validQuote && (
            <div className="budget-composition" aria-hidden="true">
              <div className="budget-composition-bar">
                {materialsShare > 0 && (
                  <span
                    className="seg-materials"
                    style={{ width: `${materialsShare}%` }}
                  />
                )}
                {laborShare > 0 && (
                  <span
                    className="seg-labor"
                    style={{ width: `${laborShare}%` }}
                  />
                )}
                {marginShare > 0 && (
                  <span
                    className="seg-margin"
                    style={{ width: `${marginShare}%` }}
                  />
                )}
              </div>
              <div className="budget-composition-legend">
                <span>
                  <i className="dot-materials" /> Materiais {materialsShare}%
                </span>
                <span>
                  <i className="dot-labor" /> Produção {laborShare}%
                </span>
                <span>
                  <i className="dot-margin" /> Margem/Taxas {marginShare}%
                </span>
              </div>
            </div>
          )}
          {!materials.length && !validQuote && (
            <p className="budget-status-hint">
              Adicione um insumo ou informe horas de trabalho em produção para
              calcular o preço.
            </p>
          )}
          {materials.length > 0 && !complete && (
            <p className="budget-status-hint is-pending">
              Complete os itens pendentes em insumos para fechar o preço do
              lote.
            </p>
          )}
          <div
            className="budget-breakdown"
            hidden={!materials.length && !validQuote}
          >
            <dl id="quote-material-totals">
              <div>
                <dt>Materiais do lote</dt>
                <dd>{ready ? currency.format(total) : '—'}</dd>
              </div>
              <div>
                <dt>Materiais por peça</dt>
                <dd>{ready ? currency.format(total / pieces) : '—'}</dd>
              </div>
            </dl>
            <dl>
              <div>
                <dt>Custo total de produção</dt>
                <dd>{validQuote ? currency.format(productionCost) : '—'}</dd>
              </div>
            </dl>
          </div>
          {validQuote && (
            <button
              type="button"
              className="tool-primary"
              aria-describedby="prepare-proposal-hint"
              disabled={roundedSale <= 0}
              onClick={() => {
                if (prepared) setConfirmReplacement(true);
                else prepareProposal();
              }}
            >
              <FileText size={16} aria-hidden="true" /> Preparar proposta
            </button>
          )}
          {validQuote && (
            <p id="prepare-proposal-hint" className="budget-status-hint">
              {roundedSale <= 0
                ? 'O total precisa ser de pelo menos R$ 0,01 após arredondar. Revise os custos.'
                : 'Guarda o total na proposta e limpa os custos do lote.'}
            </p>
          )}
        </section>
      </div>
      <div
        className="material-cost-workbench quote-proposal"
        hidden={view !== 'proposal'}
      >
        <section
          className="tool-surface quote-editor"
          aria-labelledby="quote-editor-title"
        >
          <h2 id="quote-editor-title" ref={proposalHeading} tabIndex={-1}>
            Dados para o cliente
          </h2>
          <div className="quote-expenses">
            {(
              [
                ['seller', 'Seu nome ou ateliê'],
                ['client', 'Cliente'],
                ['project', 'Projeto ou serviço'],
                ['validity', 'Válido até'],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type={key === 'validity' ? 'date' : 'text'}
                  value={proposal[key]}
                  onChange={(event) =>
                    setProposalField(key, event.target.value)
                  }
                />
              </label>
            ))}
          </div>
          <label>
            Prazo, pagamento e condições
            <textarea
              value={proposal.terms}
              onChange={(event) =>
                setProposalField('terms', event.target.value)
              }
            />
          </label>
          {!exportable && (
            <p className="budget-status-hint is-pending">
              Preencha o projeto e revise os custos para liberar a exportação.
            </p>
          )}
          {archive.length > 0 && (
            <details className="studio-disclosure">
              <summary>Propostas anteriores ({archive.length})</summary>
              <ul>
                {archive.map(({ fields, total }, index) => (
                  <li key={index}>
                    {fields.project || 'Proposta sem nome'} ·{' '}
                    {currency.format(total)}{' '}
                    <button
                      type="button"
                      className="tool-secondary"
                      onClick={() => restoreProposal(index)}
                    >
                      Reabrir {fields.project || 'proposta sem nome'}
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="quote-export-row">
            <button
              type="button"
              className="tool-primary"
              disabled={!exportable}
              onClick={() => window.print()}
            >
              <Printer size={16} aria-hidden="true" /> Exportar PDF
            </button>
            <button
              type="button"
              className="tool-secondary"
              disabled={!exportable || downloading}
              onClick={() => void exportPdf()}
            >
              <Download size={16} aria-hidden="true" />{' '}
              {downloading ? 'Gerando PDF…' : 'Baixar PDF'}
            </button>
            {downloadError && <p role="alert">{downloadError}</p>}
          </div>
        </section>
        {view === 'proposal' && (
          <article className="quote-document" aria-label="Prévia do orçamento">
            <header>
              <p>{proposal.seller || 'Pincel Guia'}</p>
              <h2>Orçamento</h2>
            </header>
            {proposal.client && (
              <p>
                Cliente <strong>{proposal.client}</strong>
              </p>
            )}
            {proposal.validity && (
              <p>
                Válido até{' '}
                <strong>
                  {proposal.validity.split('-').reverse().join('/')}
                </strong>
              </p>
            )}
            <table>
              <thead>
                <tr>
                  <th>Projeto ou serviço</th>
                  <th>Peças</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{proposal.project || 'Descreva seu projeto'}</td>
                  <td>{proposalPieces ?? '—'}</td>
                  <td>
                    {proposalTotal === undefined
                      ? '—'
                      : currency.format(proposalTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
            {proposal.terms && (
              <div>
                <h3>Condições</h3>
                <p>{proposal.terms}</p>
              </div>
            )}
          </article>
        )}
      </div>
      {active && editor && (
        <MaterialEditor
          initial={editor.initial}
          onClose={closeEditor}
          onSave={commitMaterial}
          onRemove={() => {
            const id = editor.initial?.id;
            save((current) => ({
              ...current,
              materials: current.materials.filter((item) => item.id !== id),
            }));
            closeEditor();
          }}
        />
      )}
      <ConfirmDialog
        open={confirmReplacement}
        title="Substituir a proposta anterior?"
        description="A proposta atual vai para o histórico. Os custos do lote serão limpos ao preparar a nova proposta."
        confirmLabel="Substituir proposta"
        onCancel={() => setConfirmReplacement(false)}
        onConfirm={prepareProposal}
      />
    </div>
  );
}

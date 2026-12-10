import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Pipette } from 'lucide-react';
import { useCatalog } from '../../infrastructure/use-catalog';
import { usePaintCalculation } from './use-paint-calculation';
import type { CorrectionRequest } from './paint-calculation';
import { ColorField } from '../../ui/color-field';
import { FilterBar } from '../../ui/filter-bar';

export function Corrector({
  request,
}: {
  request?: { hex: string; drops?: number };
}) {
  const [current, setCurrent] = useState('#b83232');
  const [target, setTarget] = useState('#d46b26');
  const [drops, setDrops] = useState('5');
  const [brand, setBrand] = useState('');
  const filterSummary = useRef<HTMLElement>(null);
  const { paints, status, brands, retry } = useCatalog();
  const [calculation, setCalculation] = useState<CorrectionRequest | null>(
    null,
  );
  const {
    results,
    loading: calculating,
    failed: calculationFailed,
  } = usePaintCalculation(calculation);
  useLayoutEffect(() => {
    if (request?.drops === undefined) return;
    setCurrent(request.hex);
    setDrops(String(request.drops));
    setCalculation(null);
  }, [request]);
  function updateBrand(next: string) {
    setBrand(next);
    setCalculation(null);
  }
  const amount = Number(drops);
  const maximum = Math.max(10000, request?.drops ?? 0);
  const validAmount =
    Number.isInteger(amount) && amount >= 1 && amount <= maximum;

  return (
    <>
      <section className="tool-surface color-correction">
        <div className="color-pair">
          <ColorField
            label="Cor atual"
            hex={current}
            onChange={(hex) => {
              setCurrent(hex);
              setCalculation(null);
            }}
          />
          <span className="arrow-badge" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
          <ColorField
            label="Cor desejada"
            hex={target}
            onChange={(hex) => {
              setTarget(hex);
              setCalculation(null);
            }}
          />
        </div>
        <div className="tool-settings">
          <div className="correction-actions">
            <label className="correction-drops">
              Gotas de tinta existentes
              <input
                type="number"
                min="1"
                max={maximum}
                value={drops}
                onChange={(event) => {
                  setDrops(event.target.value);
                  setCalculation(null);
                }}
              />
            </label>
            <button
              className="tool-primary"
              disabled={!paints.length || !validAmount || calculating}
              onClick={() => {
                setCalculation({
                  type: 'correction',
                  current,
                  target,
                  drops: amount,
                  paints: paints.filter(
                    (paint) => !brand || paint.brand === brand,
                  ),
                });
              }}
            >
              <Pipette size={18} aria-hidden="true" /> Calcular correção
            </button>
          </div>
          {status && <p role="status">{status}</p>}
          {calculating && <p role="status">Calculando correção…</p>}
          {calculationFailed && (
            <p role="alert">
              Não foi possível calcular a correção. Confira as gotas e tente
              novamente.
            </p>
          )}
          {retry && (
            <button className="tool-secondary" type="button" onClick={retry}>
              Tentar novamente
            </button>
          )}
          <details className="studio-disclosure color-filters-disclosure">
            <summary ref={filterSummary}>
              Filtrar por fabricante {brand && <small>· {brand}</small>}
            </summary>
            <FilterBar
              as="div"
              variant="inline"
              selects={[
                {
                  label: 'Fabricante',
                  value: brand,
                  emptyLabel: 'Todas as marcas',
                  options: brands,
                  onChange: updateBrand,
                },
              ]}
              onReset={
                brand
                  ? () => {
                      updateBrand('');
                      filterSummary.current?.focus();
                    }
                  : undefined
              }
              resetLabel="Limpar filtro"
            />
          </details>
        </div>
      </section>
      {results && (
        <section className="tool-surface tool-results">
          <h2>Ajustes sugeridos</h2>
          {results.length === 0 && (
            <p role="status">Nenhuma melhora encontrada na busca limitada.</p>
          )}
          <ul className="correction-grid">
            {results.map(({ hex, added, paint }, index) => (
              <li key={index} className="correction-card">
                <div className="correction-card-head">
                  <strong>
                    Adicione {added} {added === 1 ? 'gota' : 'gotas'}
                  </strong>
                  <span>+{added}</span>
                </div>
                <div className="correction-comparison">
                  {[
                    ['Atual', current],
                    ['Meta', target],
                    ['Prévia', hex],
                  ].map(([label, color]) => (
                    <span key={label}>
                      <span style={{ background: color }} aria-hidden="true" />
                      {label} <small>{color}</small>
                    </span>
                  ))}
                </div>
                <small className="correction-paint-meta">
                  {[paint.brand, paint.name, paint.code]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </li>
            ))}
          </ul>
          <p className="muted">
            Estimativa pela cor atual. Teste em uma amostra antes de corrigir o
            lote.
          </p>
        </section>
      )}
    </>
  );
}

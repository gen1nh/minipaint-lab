import { useEffect, useRef, useState } from 'react';
import { mountCelModel } from './cel-model';
import type { RegionPalettes } from './artwork-colors';

import { celModels, type CelModelEntry } from './model-catalog';

function Viewport({
  model,
  palettes,
  angle,
}: {
  model: CelModelEntry;
  palettes: RegionPalettes;
  angle: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ palettes, angle });
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  useEffect(() => {
    latest.current = { palettes, angle };
  }, [palettes, angle]);
  useEffect(() => {
    if (!host.current) return;
    setStatus('loading');
    try {
      return mountCelModel(
        host.current,
        model,
        () => latest.current,
        setStatus,
      );
    } catch {
      setStatus('error');
    }
  }, [model, attempt]);
  return (
    <>
      {status !== 'ready' && (
        <p role="status">
          {status === 'loading'
            ? 'Carregando modelo…'
            : 'Não foi possível abrir o 3D. Você pode voltar à ilustração SVG.'}
        </p>
      )}
      {status === 'error' && (
        <button
          type="button"
          className="tool-secondary"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Tentar novamente
        </button>
      )}
      <div
        className="cel-model-viewport"
        ref={host}
        role="region"
        tabIndex={status === 'ready' ? 0 : -1}
        aria-label="Prévia do modelo tridimensional"
      />
    </>
  );
}

export default function CelModelViewer({
  palettes,
  modelId,
  onModelChange,
}: {
  palettes: RegionPalettes;
  modelId: string;
  onModelChange: (id: string) => void;
}) {
  const [angle, setAngle] = useState(30);
  const model = celModels.find((item) => item.id === modelId) ?? celModels[0]!;
  return (
    <div className="cel-model">
      <label>
        Modelo 3D
        <select
          value={model.id}
          onChange={(event) => {
            onModelChange(event.target.value);
          }}
        >
          {celModels.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <Viewport key={modelId} model={model} palettes={palettes} angle={angle} />
      <label>
        Direção da luz
        <input
          type="range"
          min={-180}
          max={180}
          value={angle}
          onChange={(event) => setAngle(event.target.valueAsNumber)}
        />
      </label>
      <p>Arraste a peça ou use as setas com a prévia em foco para girar.</p>
      <small>
        Modelo por{' '}
        {model.link ? <a href={model.link}>{model.credit}</a> : model.credit}
      </small>
    </div>
  );
}

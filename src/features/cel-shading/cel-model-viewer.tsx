import { useEffect, useRef, useState } from 'react';
import { mountCelModel } from './cel-model';
import type { RegionPalettes } from './artwork-colors';

const models = [
  {
    id: 'pixiv',
    title: 'Personagem anime',
    credit: 'pixiv Inc.',
    link: 'https://github.com/vrm-c/vrm-specification/tree/master/samples/VRM1_Constraint_Twist_Sample',
  },
  {
    id: 'seed',
    title: 'Seed-san',
    credit: 'VirtualCast, Inc.',
    link: 'https://github.com/vrm-c/vrm-specification/tree/master/samples/Seed-san',
  },
  {
    id: 'creature',
    title: 'Criatura com armadura',
    credit: 'Pincel Guia',
    link: undefined,
  },
] as const;

function Viewport({
  source,
  palettes,
  angle,
}: {
  source: string;
  palettes: RegionPalettes;
  angle: number;
}) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ palettes, angle });
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  useEffect(() => {
    latest.current = { palettes, angle };
  }, [palettes, angle]);
  useEffect(() => {
    if (!host.current) return;
    try {
      return mountCelModel(
        host.current,
        source,
        () => latest.current,
        setStatus,
      );
    } catch {
      setStatus('error');
    }
  }, [source]);
  return (
    <>
      {status !== 'ready' && (
        <p role="status">
          {status === 'loading'
            ? 'Carregando modelo…'
            : 'Não foi possível abrir o 3D. Você pode voltar à ilustração SVG.'}
        </p>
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
}: {
  palettes: RegionPalettes;
}) {
  const [id, setId] = useState<string>('pixiv');
  const [opened, setOpened] = useState(false);
  const [angle, setAngle] = useState(30);
  const model = models.find((item) => item.id === id) ?? models[0];
  const base = '/artwork/cel-3d/' + model.id;
  return (
    <div className="cel-model">
      <label>
        Modelo 3D
        <select
          value={model.id}
          onChange={(event) => {
            setId(event.target.value);
            setOpened(false);
          }}
        >
          {models.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      {opened ? (
        <>
          <Viewport
            key={id}
            source={model.id === 'creature' ? model.id : base + '.vrm'}
            palettes={palettes}
            angle={angle}
          />
          <label>
            Direção da luz{' '}
            <input
              type="range"
              min={-180}
              max={180}
              value={angle}
              onChange={(event) => setAngle(event.target.valueAsNumber)}
            />
          </label>
          <p>Arraste a peça ou use as setas com a prévia em foco para girar.</p>
        </>
      ) : (
        <>
          {model.id !== 'creature' && (
            <img src={base + '.webp'} alt={model.title} loading="lazy" />
          )}
          <button
            type="button"
            className="tool-secondary"
            onClick={() => setOpened(true)}
          >
            Carregar modelo 3D
          </button>
        </>
      )}
      <small>
        Modelo por{' '}
        {model.link ? <a href={model.link}>{model.credit}</a> : model.credit}
      </small>
    </div>
  );
}

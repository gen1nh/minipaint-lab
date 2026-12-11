import { useEffect, useMemo, useState } from 'react';
import portrait from './wikipe-tan.svg?url';
import type { RegionPalettes } from './artwork-colors';

const hairPlanes = ['deep', 'shadow', 'base', 'light', 'bright'];

export default function CelArtwork({ palettes }: { palettes: RegionPalettes }) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [raw, setRaw] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (raw) return;
    const request = new AbortController();
    fetch(portrait, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error('SVG indisponível');
        return response.text();
      })
      .then((source) => {
        if (!request.signal.aborted) {
          setRaw(source);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!request.signal.aborted) setFailed(true);
      });
    return () => request.abort();
  }, [raw, retry]);

  const imageUrl = useMemo(() => {
    if (!raw) return undefined;
    let source = raw;
    if (!showOriginal && palettes.hair) {
      const variables = hairPlanes
        .map((plane, index) => `--hair-${plane}:${palettes.hair?.[index]}`)
        .join(';');
      source = source.replace('<svg ', `<svg style="${variables}" `);
    }
    return `data:image/svg+xml,${encodeURIComponent(source)}`;
  }, [raw, showOriginal, palettes]);

  return (
    <figure className="cel-artwork">
      <div className="cel-artwork-bar">
        <span className="cel-artwork-label">Ilustração 2D · Wikipe-tan</span>
        <button
          type="button"
          className="tool-secondary cel-artwork-toggle"
          disabled={!imageUrl}
          onClick={() => setShowOriginal((value) => !value)}
        >
          {showOriginal ? 'Aplicar paleta' : 'Ver cores originais'}
        </button>
      </div>
      <div
        className="cel-stage"
        style={!imageUrl && !failed ? { aspectRatio: 400 / 342 } : undefined}
      >
        {imageUrl ? (
          <img
            className="cel-artwork-image"
            width={400}
            height={342}
            src={imageUrl}
            alt={`Wikipe-tan ${showOriginal ? 'com as cores originais' : 'com as cores escolhidas para o cabelo'}`}
          />
        ) : (
          <p className="cel-artwork-loading" role={failed ? 'alert' : 'status'}>
            {failed
              ? 'Não foi possível carregar esta ilustração.'
              : 'Carregando ilustração…'}
          </p>
        )}
        {!imageUrl && failed && (
          <button
            className="tool-secondary cel-artwork-retry"
            type="button"
            onClick={() => {
              setFailed(false);
              setRetry((value) => value + 1);
            }}
          >
            Tentar novamente
          </button>
        )}
      </div>
      <figcaption>
        <a
          href="https://commons.wikimedia.org/wiki/File:Wikipe-tan_full_length.svg"
          target="_blank"
          rel="noreferrer"
        >
          Wikipe-tan
        </a>
        {' · Arte de Kasuga, vetor de Editor at Large · '}
        <a
          href="https://creativecommons.org/licenses/by-sa/3.0/"
          target="_blank"
          rel="noreferrer"
        >
          CC BY-SA 3.0
        </a>
        {
          ' · Recorte e planos de cor adaptados pelo Pincel Guia (MiniPaint Lab à época)'
        }
      </figcaption>
    </figure>
  );
}

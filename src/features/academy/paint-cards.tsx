import { useMemo } from 'react';
import { useCatalog } from '../../infrastructure/use-catalog';
import type { RecipePaint } from '../../domain/color/saved-recipe';
import { mixPigments } from '../../domain/color/spectral-mix';

const cards = [
  {
    name: 'Pele de orc',
    region: 'Rosto, orelhas e peitoral',
    note: 'Aplique o verde escuro nos vincos e construa as luzes nas maçãs do rosto e músculos.',
    tones: [
      [
        ['513', 3],
        ['520', 1],
      ],
      [['545', 1]],
      [
        ['545', 2],
        ['570', 1],
      ],
    ],
  },
  {
    name: 'Armadura e metal',
    region: 'Ombreiras, fivela e pelos',
    note: 'Mantenha os recessos quase pretos e puxe os rebites e bordas com cinza mais claro.',
    tones: [
      [
        ['520', 3],
        ['824', 1],
      ],
      [
        ['530', 2],
        ['824', 1],
      ],
      [
        ['933', 2],
        ['530', 1],
      ],
    ],
  },
  {
    name: 'Chifres e presas',
    region: 'Chifres curvos e dentes',
    note: 'Escureça a base junto à cabeça com sépia e puxe estrias finas de creme para as pontas.',
    tones: [
      [
        ['551', 2],
        ['819', 1],
      ],
      [
        ['819', 2],
        ['904', 1],
      ],
      [
        ['835', 2],
        ['903', 1],
      ],
    ],
  },
  {
    name: 'Couro escuro',
    region: 'Correias, pelos e cinto',
    note: 'Use preto carvão nos vincos profundos e puxe as bordas gastas com cinza grafite.',
    tones: [
      [['520', 1]],
      [
        ['520', 2],
        ['530', 1],
      ],
      [
        ['530', 1],
        ['933', 1],
      ],
    ],
  },
] as const;

export function PaintCards({
  onRecipe,
}: {
  onRecipe: (paints: RecipePaint[]) => void;
}) {
  const { paints, status, retry } = useCatalog();

  const resolvedCards = useMemo(
    () =>
      cards.map((card) => {
        const resolvedTones = card.tones.flatMap((formula, index) => {
          const role = (['Sombra', 'Base', 'Luz'] as const)[index]!;
          const ingredients = formula.flatMap(([code, drops]) => {
            const paint = paints.find(
              (item) => item.brand === 'Acrilex' && item.code === code,
            );
            return paint ? [{ ...paint, drops }] : [];
          });
          if (ingredients.length !== formula.length) return [];
          return [
            {
              role,
              hex: mixPigments(ingredients),
              amounts: ingredients
                .map(({ name, drops }) => `${drops} × ${name}`)
                .join(' · '),
              ingredients,
            },
          ];
        });
        return { ...card, resolvedTones };
      }),
    [paints],
  );

  return (
    <section className="tool-surface">
      <h2>Fichas de pintura</h2>
      <p>
        Receitas alinhadas às cores do busto acima: teste as proporções no
        misturador antes de aplicar na peça.
      </p>
      {status && <p role="status">{status}</p>}
      {retry && (
        <button type="button" className="tool-secondary" onClick={retry}>
          Tentar novamente
        </button>
      )}
      <div className="academy-paint-card-grid">
        {resolvedCards.map((card) => (
          <article className="academy-lesson-block academy-paint-card" key={card.name}>
            <div className="academy-paint-card-head">
              <div>
                <span className="academy-paint-region">{card.region}</span>
                <h3>{card.name}</h3>
              </div>
              {card.resolvedTones.length === 3 && (
                <div className="academy-paint-triad" aria-hidden="true">
                  {card.resolvedTones.map((tone) => (
                    <span
                      key={tone.role}
                      style={{ background: tone.hex }}
                      title={`${tone.role}: ${tone.hex}`}
                    />
                  ))}
                </div>
              )}
            </div>
            <p>{card.note}</p>
            <ul className="catalog-results">
              {card.resolvedTones.map((tone) => (
                <li key={tone.role}>
                  <button type="button" onClick={() => onRecipe(tone.ingredients)}>
                    <span
                      className="catalog-swatch"
                      style={{ background: tone.hex }}
                      aria-hidden="true"
                    />
                    <span>
                      <strong>{tone.role}</strong>
                      <small>{tone.amounts}</small>
                      <span className="sr-only">
                        Abrir {tone.role.toLowerCase()} de {card.name} no
                        misturador
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

import { useCatalog } from '../../infrastructure/use-catalog';
import type { RecipePaint } from '../../domain/color/saved-recipe';
import { mixPigments } from '../../domain/color/spectral-mix';

const cards = [
  {
    name: 'Couro escuro',
    note: 'Sombreie as dobras e ilumine as bordas mais gastas.',
    tones: [
      [
        ['526', 3],
        ['520', 1],
      ],
      [['526', 1]],
      [
        ['526', 2],
        ['564', 1],
      ],
    ],
  },
  {
    name: 'Aço fosco',
    note: 'Puxe a luz para os cantos expostos e mantenha o cinza escuro perto dos encaixes.',
    tones: [
      [
        ['520', 3],
        ['824', 1],
      ],
      [['824', 1]],
      [
        ['824', 2],
        ['519', 1],
      ],
    ],
  },
  {
    name: 'Tecido azul',
    note: 'Pinte as dobras altas com o tom de luz e preserve as sombras nos vincos.',
    tones: [
      [
        ['544', 2],
        ['520', 1],
      ],
      [['559', 1]],
      [
        ['559', 2],
        ['579', 1],
      ],
    ],
  },
  {
    name: 'Pele quente',
    note: 'Reserve a luz para testa, maçãs do rosto e ponta do nariz.',
    tones: [
      [
        ['531', 3],
        ['526', 1],
      ],
      [
        ['531', 2],
        ['904', 1],
      ],
      [
        ['904', 2],
        ['519', 1],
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
  return (
    <section className="tool-surface">
      <h2>Fichas de pintura</h2>
      <p>Teste as proporções em uma amostra antes de aplicar na miniatura.</p>
      {status && <p role="status">{status}</p>}
      {retry && (
        <button type="button" className="tool-secondary" onClick={retry}>
          Tentar novamente
        </button>
      )}
      <div className="academy-paint-card-grid">
        {cards.map((card) => (
          <article className="academy-lesson-block" key={card.name}>
            <h3>{card.name}</h3>
            <p>{card.note}</p>
            <ul className="catalog-results">
              {card.tones.map((formula, index) => {
                const role = ['Sombra', 'Base', 'Luz'][index];
                const ingredients = formula.flatMap(([code, drops]) => {
                  const paint = paints.find(
                    (item) => item.brand === 'Acrilex' && item.code === code,
                  );
                  return paint ? [{ ...paint, drops }] : [];
                });
                if (ingredients.length !== formula.length) return null;
                const hex = mixPigments(ingredients);
                return (
                  <li key={role}>
                    <button
                      type="button"
                      onClick={() => onRecipe(ingredients)}
                      aria-label={`Abrir ${role?.toLowerCase()} de ${card.name} no misturador`}
                    >
                      <span
                        className="catalog-swatch"
                        style={{ background: hex }}
                        aria-hidden="true"
                      />
                      <span>
                        <strong>{role}</strong>
                        <small>
                          {ingredients
                            .map(({ name, drops }) => `${drops} × ${name}`)
                            .join(' · ')}
                        </small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

import { ArrowUpRight } from 'lucide-react';
import { MediaCard, MediaGrid } from '../ui/media-card';
import { SectionCallout } from '../ui/section-callout';

const shortcuts = [
  {
    id: 'lab',
    title: 'Misturar tintas',
    description: 'Monte uma mistura e ajuste as gotas.',
    image: '/artwork/laboratorio/mistura.webp',
  },
  {
    id: 'colors',
    title: 'Encontrar cores',
    description: 'Busque tintas no catálogo ou extraia cores de uma foto.',
    image: '/artwork/laboratorio/cores.webp',
  },
  {
    id: 'cel',
    title: 'Cel shading',
    description: 'Monte uma paleta de luz e sombra.',
    image: '/artwork/laboratorio/cel-shading.webp',
  },
  {
    id: 'atelier',
    title: 'Meu ateliê',
    description: 'Abra suas receitas salvas.',
    image: '/artwork/laboratorio/atelie.webp',
  },
] as const;

export type LabTool =
  | (typeof shortcuts)[number]['id']
  | 'costs'
  | 'laboratory'
  | 'academy';

export function StudioShortcuts({
  onOpen,
  hasDraft = false,
  home = false,
}: {
  hasDraft?: boolean;
  home?: boolean;
  onOpen: (tool: LabTool) => void;
}) {
  return (
    <div className="laboratory-hub">
      <MediaGrid data-location={home ? 'home' : 'lab'}>
        {shortcuts
          .filter(({ id }) => !home || (id !== 'lab' && id !== 'colors'))
          .map(({ id, title, description, image }) => (
            <MediaCard
              data-tool={id}
              key={id}
              onClick={() => onOpen(id)}
              image={image}
              priority
              title={id === 'lab' && hasDraft ? 'Retomar mistura' : title}
              description={description}
            />
          ))}
      </MediaGrid>
      {!home && (
        <SectionCallout
          title="Calcular orçamento e proposta"
          description="Estime o custo de resina, tintas, mão de obra e exporte uma proposta em PDF."
        >
          <button
            type="button"
            className="tool-secondary"
            onClick={() => onOpen('costs')}
          >
            Abrir orçamento <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </SectionCallout>
      )}
    </div>
  );
}

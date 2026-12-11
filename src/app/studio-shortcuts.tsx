import { MediaCard, MediaGrid } from '../ui/media-card';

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
    id: 'ai',
    title: 'Estilos com IA',
    description:
      'Suba uma foto da miniatura e visualize estilos como cel shading, NMM e grimdark.',
    image: '/artwork/laboratorio/estilos-ia.webp',
  },
  {
    id: 'atelier',
    title: 'Meu ateliê',
    description: 'Abra suas receitas salvas.',
    image: '/artwork/laboratorio/atelie.webp',
  },
  {
    id: 'cel',
    title: 'Cel shading e 3D',
    description:
      'Ajuste 5 tons de luz e sombra por região no boneco 2D ou modelo 3D local.',
    image: '/artwork/laboratorio/cel-shading.webp',
  },
  {
    id: 'costs',
    title: 'Calcular orçamento',
    description:
      'Estime resina, tintas, mão de obra e exporte proposta em PDF ou imagem.',
    image: '/artwork/laboratorio/orcamento.webp',
  },
] as const;

export type LabTool =
  (typeof shortcuts)[number]['id'] | 'laboratory' | 'academy';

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
          .filter(
            ({ id }) =>
              !home ||
              (id !== 'lab' &&
                id !== 'colors' &&
                id !== 'cel' &&
                id !== 'costs'),
          )
          .map(({ id, title, description, image }, index) => (
            <MediaCard
              data-tool={id}
              key={id}
              onClick={() => onOpen(id)}
              image={image}
              priority={index === 0}
              title={id === 'lab' && hasDraft ? 'Retomar mistura' : title}
              description={description}
            />
          ))}
      </MediaGrid>
    </div>
  );
}

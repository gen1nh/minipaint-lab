const stages = [
  {
    id: 'primer',
    name: 'Primer',
    note: 'Observe se a cobertura está uniforme e os relevos continuam definidos.',
  },
  {
    id: 'base',
    name: 'Base',
    note: 'Preencha cada região com seu tom principal, em camadas finas.',
  },
  {
    id: 'sombras',
    name: 'Sombras',
    note: 'Escureça os vincos, as cavidades e as superfícies que recebem menos luz.',
  },
  {
    id: 'luzes',
    name: 'Luzes',
    note: 'Realce as quinas e os planos voltados para a fonte de luz.',
  },
] as const;

export function PaintStages() {
  return (
    <section className="tool-surface">
      <h2>Uma peça em quatro etapas</h2>
      <p>Imagens ilustrativas do mesmo busto, do primer às luzes.</p>
      <ol className="academy-paint-stages">
        {stages.map(({ id, name, note }) => (
          <li key={id}>
            <figure>
              <img
                src={`/artwork/academia/etapas/${id}.webp`}
                alt={`Busto de orc na etapa de ${name.toLowerCase()}`}
                width={480}
                height={640}
                loading="lazy"
              />
              <figcaption>
                <strong>{name}</strong>
                <p>{note}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </section>
  );
}

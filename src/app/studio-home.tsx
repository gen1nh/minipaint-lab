import { useRef, useState } from 'react';
import { ColorField } from '../ui/color-field';
import { CoverImage } from '../ui/media-card';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { StudioGallery } from './studio-gallery';
import type { LabTool } from './studio-shortcuts';

const presets = [
  {
    name: 'Carmim Profundo',
    ratio: '2 : 5 gotas',
    hex: '#953033',
    match: 'Army Painter · Resplendent Red',
    steps: [
      '#202020',
      '#352223',
      '#4f2627',
      '#672a2c',
      '#7f2d30',
      '#953033',
      '#a42f33',
      '#b12e32',
      '#b82d32',
    ],
  },
  {
    name: 'Aço Frio NMM',
    ratio: '3 : 4 gotas',
    hex: '#64748b',
    match: 'Vallejo · Dark Sea Blue',
    steps: [
      '#181c24',
      '#252c38',
      '#354050',
      '#48566a',
      '#58687e',
      '#64748b',
      '#8494aa',
      '#b2bfd0',
      '#e2e8f0',
    ],
  },
  {
    name: 'Capa Esmeralda',
    ratio: '1 : 3 gotas',
    hex: '#1f6f58',
    match: 'Citadel · Kabalite Green',
    steps: [
      '#0e241f',
      '#11342c',
      '#15463a',
      '#195a49',
      '#1f6f58',
      '#2c8468',
      '#429c7d',
      '#6ab89b',
      '#a8dcc6',
    ],
  },
  {
    name: 'Laranja Anime',
    ratio: '4 : 1 gotas',
    hex: '#d46b26',
    match: 'Acrilex · Laranja 517',
    steps: [
      '#3d1d22',
      '#5b2824',
      '#7a3525',
      '#994525',
      '#b65726',
      '#d46b26',
      '#e6893c',
      '#f2ad5f',
      '#f9d799',
    ],
  },
] as const;

const celTemperatures = {
  Quente: ['#3c1d2c', '#7f3534', '#d46b26', '#f2a950', '#fde6aa'],
  Neutra: ['#261e30', '#633741', '#d46b26', '#eb9c52', '#fae3b4'],
  Fria: ['#181c36', '#39466a', '#d46b26', '#9cc2d6', '#e3f4fc'],
} as const;

const catalogBrands = [
  { name: 'Vallejo', hex: '#2563eb' },
  { name: 'Citadel Colour', hex: '#c2410c' },
  { name: 'The Army Painter', hex: '#dc2626' },
  { name: 'AK Interactive', hex: '#d97706' },
  { name: 'Scale75', hex: '#0f766e' },
  { name: 'Monument Hobbies', hex: '#7c3aed' },
  { name: 'AMMO by Mig', hex: '#65a30d' },
  { name: 'Tamiya', hex: '#0284c7' },
  { name: 'Acrilex', hex: '#db2777' },
  { name: 'TomColor', hex: '#059669' },
] as const;

const quickPigments = [
  { name: 'Vermelhão', hex: '#ff6b4a' },
  { name: 'Carmim', hex: '#953033' },
  { name: 'Azul Aço', hex: '#7295da' },
  { name: 'Esmeralda', hex: '#1f6f58' },
  { name: 'Ocre', hex: '#d4933b' },
] as const;

export function StudioHome({
  hasDraft,
  onAcademy,
  onFind,
  onMixColor,
  onOpen,
}: {
  hasDraft: boolean;
  onAcademy: () => void;
  onFind: (hex: string) => void;
  onMixColor: (hex: string) => void;
  onOpen: (tool: LabTool) => void;
}) {
  const [color, setColor] = useState('#7295da');
  const [presetIndex, setPresetIndex] = useState(0);
  const [temp, setTemp] = useState<keyof typeof celTemperatures>('Neutra');
  const hero = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ['start start', 'end start'],
  });
  const photoOffset = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const activePreset = presets[presetIndex]!;

  return (
    <div className="studio-home">
      <section className="studio-hero" ref={hero}>
        <div className="studio-hero-top">
          <div className="studio-hero-intro">
            <motion.h1
              tabIndex={-1}
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              Pinte suas
              <br />
              <motion.em
                initial={reduceMotion ? false : { y: 12 }}
                animate={{ y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.36,
                  ease: 'easeOut',
                }}
              >
                miniaturas.
              </motion.em>
            </motion.h1>
            <motion.p
              className="studio-hero-lead"
              initial={reduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.28, delay: 0.04, ease: 'easeOut' }}
            >
              Simule misturas espectrais, compare tintas comerciais e planeje
              luz e sombra antes do primeiro traço.
            </motion.p>
            <motion.div
              className="studio-hero-actions"
              initial={reduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.28, delay: 0.08, ease: 'easeOut' }}
            >
              <motion.button
                className="tool-primary"
                onClick={() => onOpen('lab')}
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                {hasDraft ? 'Retomar mistura' : 'Misturar tintas'}
              </motion.button>
              <motion.button
                type="button"
                className="tool-secondary"
                onClick={() => onOpen('academy')}
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                Explorar academia <ArrowUpRight size={17} aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>

          <figure className="studio-hero-figure">
            <div className="studio-hero-photo">
              <motion.img
                src="/artwork/bancada-plexi83.webp"
                width={1600}
                height={900}
                alt="Mãos pintando uma miniatura entre frascos de tinta e pincéis de precisão"
                fetchPriority="high"
                style={{ y: reduceMotion ? 0 : photoOffset }}
              />
            </div>
            <figcaption>
              <a href="https://commons.wikimedia.org/wiki/File:Painting_Miniatures.jpg">
                Plexi83
              </a>
              {' · '}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                CC BY-SA 4.0
              </a>
              {' · Recorte e redimensionamento'}
            </figcaption>
          </figure>
        </div>

        <form
          className="home-palette"
          aria-label="Buscar por cor"
          onSubmit={(event) => {
            event.preventDefault();
            onFind(color);
          }}
        >
          <div
            className="home-palette-preview"
            style={{ background: color }}
            data-cursor-color={color}
            aria-hidden="true"
          >
            <span className="home-palette-hex">{color.toUpperCase()}</span>
          </div>
          <div className="home-palette-main">
            <div className="home-palette-copy">
              <strong>Aproximação instantânea</strong>
              <p>
                Escolha um pigmento na régua ou no seletor para encontrar tintas
                e receitas equivalentes em dez catálogos.
              </p>
            </div>
            <div
              className="home-palette-swatches"
              role="group"
              aria-label="Tons sugeridos"
            >
              {quickPigments.map((pigment) => (
                <button
                  key={pigment.hex}
                  type="button"
                  className="swatch-button"
                  data-cursor-color={pigment.hex}
                  title={`${pigment.name} · ${pigment.hex}`}
                  aria-label={`Selecionar ${pigment.name}`}
                  aria-pressed={color.toLowerCase() === pigment.hex}
                  style={{ background: pigment.hex }}
                  onClick={() => setColor(pigment.hex)}
                />
              ))}
            </div>
          </div>
          <div className="home-palette-controls">
            <ColorField label="Escolher cor" hex={color} onChange={setColor} />
            <motion.button
              type="submit"
              className="tool-primary"
              whileHover={reduceMotion ? undefined : { y: -1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              Buscar tintas
            </motion.button>
            <button
              type="button"
              className="tool-secondary"
              onClick={() => onMixColor(color)}
            >
              Usar no misturador
            </button>
          </div>
        </form>
      </section>

      <section
        className="studio-showcase-window"
        aria-labelledby="home-spectral-heading"
      >
        <div className="studio-window-header">
          <div>
            <h2 id="home-spectral-heading">
              Misturas espectrais
              <br />
              <em>na bancada.</em>
            </h2>
            <p>
              Experimente combinações clássicas de pintura e veja a transição de
              pigmentos com a tinta comercial mais próxima.
            </p>
          </div>
          <div
            className="studio-preset-tabs"
            role="group"
            aria-label="Fórmulas de exemplo"
          >
            {presets.map((preset, index) => (
              <button
                key={preset.name}
                type="button"
                aria-pressed={presetIndex === index}
                onClick={() => {
                  setPresetIndex(index);
                  setColor(preset.hex);
                }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="studio-window-stage">
          <div className="studio-live-card">
            <span
              className="studio-live-swatch"
              style={{ background: activePreset.hex }}
              aria-hidden="true"
            />
            <div className="studio-live-meta">
              <strong>{activePreset.hex}</strong>
              <span>{activePreset.ratio}</span>
              <small>{activePreset.match}</small>
            </div>
            <button
              type="button"
              className="tool-secondary"
              onClick={() => onOpen('lab')}
            >
              Abrir misturador <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="studio-scale-strip" aria-hidden="true">
            {activePreset.steps.map((hex) => (
              <span
                key={hex}
                data-cursor-color={hex}
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className="home-editorial-split"
        aria-labelledby="home-cel-heading"
      >
        <div className="home-split-copy">
          <h2 id="home-cel-heading">
            Luz, sombra e temperatura
            <br />
            <em>em tempo real.</em>
          </h2>
          <p>
            Defina uma tinta-base para cabelo, pele ou armadura, controle o
            contraste e compare cinco tons do sombreado ao brilho.
          </p>
          <div
            className="home-temp-switch"
            role="group"
            aria-label="Temperatura de exemplo"
          >
            {(['Quente', 'Neutra', 'Fria'] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={temp === item}
                onClick={() => setTemp(item)}
              >
                Luz {item.toLowerCase()}
              </button>
            ))}
          </div>
          <div className="bento-cel-strip" aria-hidden="true">
            {celTemperatures[temp].map((hex) => (
              <span key={hex} style={{ background: hex }} />
            ))}
          </div>
          <button
            type="button"
            className="tool-primary"
            onClick={() => onOpen('cel')}
          >
            Abrir Cel shading <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="home-split-media" data-temperature={temp}>
          <CoverImage
            src="/artwork/laboratorio/cel-shading.webp"
            loading="eager"
          />
        </div>
      </section>

      <section
        className="home-trptych-section"
        aria-labelledby="home-tools-heading"
      >
        <div className="studio-section-header">
          <h2 id="home-tools-heading">
            Tudo o que o ateliê precisa
            <br />
            <em>em um só lugar.</em>
          </h2>
          <button
            type="button"
            className="tool-secondary"
            onClick={() => onOpen('laboratory')}
          >
            Ver laboratório <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="home-triptych">
          <motion.button
            type="button"
            className="triptych-card"
            onClick={() => onOpen('colors')}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.18 }}
          >
            <span className="triptych-cover">
              <CoverImage
                src="/artwork/laboratorio/cores.webp"
                loading="eager"
              />
            </span>
            <span className="triptych-body">
              <strong>Encontrar cores</strong>
              <small>
                Extraia paletas de fotos de referência ou descubra misturas
                equivalentes.
              </small>
            </span>
          </motion.button>
          <motion.button
            type="button"
            className="triptych-card"
            onClick={() => onOpen('atelier')}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.18 }}
          >
            <span className="triptych-cover">
              <CoverImage
                src="/artwork/laboratorio/atelie.webp"
                loading="eager"
              />
            </span>
            <span className="triptych-body">
              <strong>Meu ateliê</strong>
              <small>
                Guarde receitas com primer, notas de bancada e comparação lado a
                lado.
              </small>
            </span>
          </motion.button>
          <motion.button
            type="button"
            className="triptych-card"
            onClick={() => onOpen('costs')}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.18 }}
          >
            <span className="triptych-cover">
              <CoverImage
                src="/artwork/laboratorio/mistura.webp"
                loading="eager"
              />
            </span>
            <span className="triptych-body">
              <strong>Orçamento e PDF</strong>
              <small>
                Calcule resina, tintas e mão de obra para gerar propostas ao
                cliente.
              </small>
            </span>
          </motion.button>
        </div>
      </section>

      <section
        className="home-catalog-directory"
        aria-labelledby="home-brands-heading"
      >
        <div className="home-brands-copy">
          <h2 id="home-brands-heading">Dez catálogos abertos integrados.</h2>
          <p>
            Compare pigmentos e aproximações entre linhas populares de pintura
            sem sair do navegador.
          </p>
        </div>
        <div className="home-brands-grid">
          {catalogBrands.map((brand) => (
            <button
              key={brand.name}
              type="button"
              className="brand-pill"
              onClick={() => onFind(brand.hex)}
            >
              <span style={{ background: brand.hex }} aria-hidden="true" />
              {brand.name}
            </button>
          ))}
        </div>
      </section>

      <StudioGallery />

      <section className="home-closing-banner" aria-labelledby="closing-title">
        <h2 id="closing-title">
          Da primeira peça
          <br />
          <em>à técnica avançada.</em>
        </h2>
        <p>
          Prepare a peça, aplique a cor-base e pinte as primeiras sombras com
          trilhas gratuitas e kit inicial organizado.
        </p>
        <button
          id="home-first-lesson"
          className="tool-primary"
          onClick={onAcademy}
        >
          Pintar minha primeira miniatura{' '}
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}

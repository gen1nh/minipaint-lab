import { studioHeroMedia } from './studio-hero-media';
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
  onOpen,
}: {
  hasDraft: boolean;
  onAcademy: () => void;
  onFind: (hex: string) => void;
  onOpen: (tool: LabTool) => void;
}) {
  const [color, setColor] = useState('#7295da');
  const [temp, setTemp] = useState<'Quente' | 'Neutra' | 'Fria'>('Neutra');
  const hero = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ['start start', 'end start'],
  });
  const photoOffset = useTransform(scrollYProgress, [0, 1], [0, 24]);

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
                id="home-first-lesson"
                onClick={onAcademy}
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                Pintar minha primeira miniatura{' '}
                <ArrowUpRight size={16} aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>

          <figure className="studio-hero-figure">
            <div className="studio-hero-photo">
              <motion.img
                {...studioHeroMedia}
                decoding="async"
                width={1600}
                height={900}
                alt="Mãos pintando uma miniatura entre frascos de tinta e pincéis de precisão"
                loading="lazy"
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
          <div className="home-palette-main">
            <div className="home-palette-copy">
              <strong>Escolha uma cor</strong>
              <p>Compare tintas próximas em dez catálogos.</p>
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

          <div className="home-palette-dock">
            <ColorField label="Escolher cor" hex={color} onChange={setColor} />
            <motion.button
              type="submit"
              className="tool-primary"
              whileHover={reduceMotion ? undefined : { y: -1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            >
              Buscar tintas
            </motion.button>
          </div>
        </form>
      </section>

      <section
        className="home-editorial-split"
        aria-labelledby="home-cel-heading"
      >
        <div className="home-split-copy">
          <h2 id="home-cel-heading">
            Luz, sombra e 3D
            <br />
            <em>antes do pincel.</em>
          </h2>
          <p>
            Teste paletas de cel shading em ilustrações ou modelos 3D e compare
            tons quentes e frios sob luz zenital.
          </p>
          <div className="home-split-actions">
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
            <button
              type="button"
              className="tool-primary home-split-cta"
              onClick={() => onOpen('cel')}
            >
              Abrir Cel shading e 3D <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="home-split-media" data-temperature={temp}>
          <CoverImage
            src="/artwork/laboratorio/cel-shading.webp"
            loading="lazy"
          />
        </div>
      </section>

      <StudioGallery />
    </div>
  );
}

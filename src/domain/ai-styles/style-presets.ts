export type LocalStyleEffect = {
  bands: number;
  inkStrength: number;
  saturation: number;
  contrast: number;
  warmth: number;
  brightness: number;
};

export type StylePreset = {
  id:
    | 'cel-shading'
    | 'grimdark'
    | 'nmm'
    | 'osl'
    | 'slapchop'
    | 'toy-pastel';
  label: string;
  subtitle: string;
  description: string;
  prompt: string;
  negativePrompt: string;
  strength: number;
  localEffect: LocalStyleEffect;
};

export const stylePresets: readonly StylePreset[] = [
  {
    id: 'cel-shading',
    label: 'Cel Shading / Anime',
    subtitle: 'Cores vibrantes e traço fino',
    description:
      'Transforma sombras suaves em blocos limpos e vibrantes de cor com contorno sutil no estilo anime de estúdio.',
    prompt:
      'Repaint only the surface finish of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, eyes, pose, clothing folds and original color hues over a clean neutral dark studio background: matte hand-painted cel shading with crisp stepped two-tone light and shadow planes and subtle delicate dark recess lining',
    negativePrompt:
      'blurry, thick scratchy black ink, heavy comic crosshatching, washed out pale colors, watermark, text, deformed geometry',
    strength: 0.62,
    localEffect: {
      bands: 5,
      inkStrength: 0.26,
      saturation: 1.38,
      contrast: 1.18,
      warmth: 0.08,
      brightness: 1.04,
    },
  },
  {
    id: 'grimdark',
    label: 'Grimdark / Envelhecido',
    subtitle: 'Sombra profunda, sujeira e desgaste',
    description:
      'Visual sombrio de fantasia/wargame com tons terrosos, óleos escuros, batidas metálicas e contraste dramático.',
    prompt:
      'Repaint only the surface finish of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, pose and silhouette over a clean neutral dark studio background: dark grimdark Blanchitsu oil-wash finish with muted earthy pigments, weathered edges and deep atmospheric shadows',
    negativePrompt:
      'bright neon, cartoon cel shading, clean plastic toy, watermark, text',
    strength: 0.64,
    localEffect: {
      bands: 7,
      inkStrength: 0.35,
      saturation: 0.62,
      contrast: 1.34,
      warmth: 0.24,
      brightness: 0.9,
    },
  },
  {
    id: 'nmm',
    label: 'Metal Não Metálico (NMM)',
    subtitle: 'Reflexos pintados com alto contraste',
    description:
      'Simula brilho de aço e ouro apenas com tintas foscas, puxando luzes pontuais nas quinas e sombras profundas.',
    prompt:
      'Repaint only the surface finish of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, pose and silhouette over a clean neutral dark studio background: display-level Non-Metallic Metal NMM finish with crisp matte specular highlights, high light-to-shadow contrast and smooth acrylic blending',
    negativePrompt:
      'grainy photo, flat uniform paint, blurry highlights, watermark, text',
    strength: 0.6,
    localEffect: {
      bands: 6,
      inkStrength: 0.2,
      saturation: 0.9,
      contrast: 1.48,
      warmth: -0.14,
      brightness: 1.0,
    },
  },
  {
    id: 'osl',
    label: 'Luz Dramática / OSL',
    subtitle: 'Brilho colorido direcionado na peça',
    description:
      'Imagina uma fonte de luz secundária (fogo, magia ou neon) banhando um dos lados da miniatura contra sombra fria.',
    prompt:
      'Repaint only the lighting and surface shading of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, pose and silhouette over a clean neutral dark studio background: dramatic Object Source Lighting OSL with a warm glowing ember rim light across sculpted volumes against cool deep shadows',
    negativePrompt:
      'flat even studio lighting, washed out white background, watermark, text',
    strength: 0.65,
    localEffect: {
      bands: 8,
      inkStrength: 0.12,
      saturation: 1.25,
      contrast: 1.3,
      warmth: 0.42,
      brightness: 0.96,
    },
  },
  {
    id: 'slapchop',
    label: 'Zenital / Slapchop',
    subtitle: 'Pincel seco P&B e filtro de cor vivo',
    description:
      'Destaca as arestas claras e os recessos escuros antes da cor translúcida — ideal para planejar luz zenital.',
    prompt:
      'Repaint only the surface finish of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, pose and original color regions over a clean neutral dark studio background: zenithal grisaille slapchop undercoat with crisp drybrushed edge highlights and translucent vibrant contrast glazes',
    negativePrompt:
      'muddy low contrast, smooth airbrush blur, watermark, text',
    strength: 0.58,
    localEffect: {
      bands: 5,
      inkStrength: 0.45,
      saturation: 1.08,
      contrast: 1.42,
      warmth: -0.04,
      brightness: 1.02,
    },
  },
  {
    id: 'toy-pastel',
    label: 'Estúdio / Toy Art Fosco',
    subtitle: 'Cores limpas e transições suaves',
    description:
      'Acabamento limpo e vibrante de peça colecionável com luz difusa de estúdio e sombras suaves.',
    prompt:
      'Repaint only the surface finish of the exact 3D miniature character in the reference photo while keeping the identical camera angle, crop, face, pose and silhouette over a clean neutral dark studio background: ultra-clean matte designer art toy vinyl finish with soft diffused lighting, smooth gradients and harmonious vivid pastel tones',
    negativePrompt:
      'gritty dirt, dark mud, harsh black ink lines, watermark, text',
    strength: 0.58,
    localEffect: {
      bands: 12,
      inkStrength: 0,
      saturation: 1.28,
      contrast: 1.08,
      warmth: 0.06,
      brightness: 1.1,
    },
  },
];

export function findStylePreset(id: string): StylePreset {
  return stylePresets.find((item) => item.id === id) ?? stylePresets[0]!;
}

export function buildStylePrompt(presetId: string, note = '') {
  const preset = findStylePreset(presetId);
  const cleanNote = note.trim().replace(/\s+/g, ' ').slice(0, 140);
  if (!cleanNote) return preset.prompt;
  return `${preset.prompt}, palette preference: ${cleanNote}`;
}

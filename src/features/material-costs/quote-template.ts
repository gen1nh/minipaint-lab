export type QuoteThemeId = 'editorial' | 'studio' | 'minimal';

export const quoteThemes: readonly { id: QuoteThemeId; label: string }[] = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'studio', label: 'Estúdio' },
  { id: 'minimal', label: 'Minimal' },
];

export const quoteAccents = [
  { hex: '#ff6b4a', label: 'Vermelhão' },
  { hex: '#3b82f6', label: 'Cobalto' },
  { hex: '#10b981', label: 'Esmeralda' },
  { hex: '#64748b', label: 'Grafite' },
] as const;

export function studioInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'OR';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[words.length - 1]![0]!).toUpperCase();
}

export async function normalizeLogoFile(file: File): Promise<string> {
  if (file.size > 8 * 1024 * 1024) {
    throw new RangeError('Escolha uma logo com até 8 MB.');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new RangeError('Não foi possível ler esta imagem.'));
      img.src = url;
    });
    const maxSide = 220;
    const width = img.naturalWidth || 220;
    const height = img.naturalHeight || 220;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const outW = Math.max(1, Math.round(width * scale));
    const outH = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, outW, outH);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

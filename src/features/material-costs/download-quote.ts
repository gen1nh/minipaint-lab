import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { ProposalFields } from '../../infrastructure/material-cost-draft-store';

export async function downloadQuote(
  proposal: ProposalFields,
  pieces: number,
  total: string,
) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const sheet = [595, 842] as [number, number];
  let page = doc.addPage(sheet);
  let y = 786;

  function write(value: string, size = 11, font = regular) {
    const supported = new Set(font.getCharacterSet());
    const text = value
      .normalize('NFC')
      .replaceAll('\r\n', '\n')
      .replaceAll('\t', ' ');
    if (
      Array.from(text).some(
        (char) => char !== '\n' && !supported.has(char.codePointAt(0)!),
      )
    ) {
      throw new RangeError(
        'Há caracteres que o download direto não consegue imprimir. Use “Exportar PDF” para preservar o texto na impressão do navegador.',
      );
    }
    for (const paragraph of text.split('\n')) {
      let line = '';
      function draw() {
        if (y < 50) {
          page = doc.addPage(sheet);
          y = 786;
        }
        page.drawText(line, {
          x: 48,
          y,
          size,
          font,
          color: rgb(0.12, 0.12, 0.13),
        });
        y -= size * 1.55;
        line = '';
      }
      for (const char of paragraph) {
        if (font.widthOfTextAtSize(line + char, size) > 499) {
          const space = line.lastIndexOf(' ');
          if (space > 0) {
            const remainder = line.slice(space + 1);
            line = line.slice(0, space);
            draw();
            line = remainder;
          } else draw();
        }
        line += char;
      }
      draw();
    }
    y -= 8;
  }

  write(proposal.seller.trim() || 'Pincel Guia');
  write('Orçamento', 26, bold);
  if (proposal.client.trim()) write('Cliente: ' + proposal.client.trim());
  if (proposal.validity)
    write('Válido até: ' + proposal.validity.split('-').reverse().join('/'));
  write(proposal.project.trim(), 15, bold);
  write('Quantidade de peças: ' + pieces);
  write('Total: ' + total, 17, bold);
  if (proposal.terms.trim()) {
    write('Condições', 13, bold);
    write(proposal.terms.trim());
  }
  const bytes = new Uint8Array(await doc.save());
  const url = URL.createObjectURL(
    new Blob([bytes], { type: 'application/pdf' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'orcamento-pincel-guia.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

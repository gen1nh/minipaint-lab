import type { MaterialEntry } from '../../infrastructure/material-cost-draft-store';

export type MaterialChoice = Pick<
  MaterialEntry,
  'name' | 'unit' | 'packageSize'
>;

const primer = 'https://acrilex.com.br/produto/primer-para-metais-pet-e-vidro/';
const airbrush = 'https://thearmypainter.com/collections/warpaints-air';
const matteVarnish = 'https://acrilex.com.br/produto/verniz-acrilico-fosco/';
export const supplies = [
  {
    name: 'Resina Anycubic Standard Resin V2',
    unit: 'g',
    packageSize: '1000',
    source: 'https://store.anycubic.com/products/standard-resin-v2',
  },
  {
    name: 'Filamento Polymaker Panchroma Matte PLA (PolyTerra)',
    unit: 'g',
    packageSize: '1000',
    source: 'https://eu-wholesale.polymaker.com/products/panchroma-matte',
  },
  {
    name: 'Primer Acrilex para Metais, PET e Vidro',
    unit: 'mL',
    packageSize: '100',
    source: primer,
  },
  {
    name: 'Primer Acrilex para Metais, PET e Vidro',
    unit: 'mL',
    packageSize: '250',
    source: primer,
  },
  {
    name: 'Diluente The Army Painter Airbrush Medium',
    unit: 'mL',
    packageSize: '100',
    source: airbrush,
  },
  {
    name: 'Verniz brilhante The Army Painter Warpaints Air',
    unit: 'mL',
    packageSize: '100',
    source: airbrush,
  },
  {
    name: 'Resina Elegoo ABS-Like V3.0',
    unit: 'g',
    packageSize: '1000',
    source: 'https://us.elegoo.com/products/elegoo-abs-like-resin-v-3-0',
  },
  {
    name: 'Verniz acrílico fosco Acrilex · 16910',
    unit: 'mL',
    packageSize: '100',
    source: matteVarnish,
  },
  {
    name: 'Verniz acrílico fosco Acrilex · 16925',
    unit: 'mL',
    packageSize: '250',
    source: matteVarnish,
  },
] satisfies Array<MaterialChoice & { source: string }>;

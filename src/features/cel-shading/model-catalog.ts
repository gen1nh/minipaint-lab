import type { Region } from './artwork-colors';

type ModelPart = {
  file: string;
  region?: Region;
  scale?: number;
  x?: number;
  z?: number;
};

export type CelModelEntry = {
  id: string;
  title: string;
  credit: string;
  link: string;
  parts: readonly ModelPart[];
  zones: readonly { id: Region; label: string; original: string }[];
};

const stone = { id: 'stone', label: 'Pedra', original: '#aba299' } as const;
const terrain = {
  id: 'terrain',
  label: 'Terreno',
  original: '#656853',
} as const;
const lantern = {
  id: 'lantern',
  label: 'Lanterna',
  original: '#786854',
} as const;

export const celModels: readonly CelModelEntry[] = [
  {
    id: 'diorama',
    title: 'Diorama · jardim de pedra',
    credit: 'Poly Haven, Microsoft e Pincel Guia',
    link: 'https://polyhaven.com/license',
    parts: [
      { file: 'rock_moss_set_01.glb', region: 'terrain', scale: 3 },
      { file: 'gothic_statue.glb', region: 'stone', scale: 1.85, x: -0.55 },
      { file: 'lantern.glb', region: 'lantern', scale: 2.5, x: 0.86, z: -0.36 },
    ],
    zones: [
      terrain,
      { ...stone, label: 'Escultura' },
      lantern,
      { id: 'base', label: 'Base', original: '#36343b' },
    ],
  },
  {
    id: 'goku',
    title: 'Goku · nuvem voadora',
    credit: '275728854 · Cults 3D',
    link: 'https://cults3d.com/es/modelo-3d/arte/goku-bola-de-dragon',
    parts: [{ file: 'goku-nube.glb' }],
    zones: [
      { id: 'clothes', label: 'Kimono', original: '#d46b26' },
      { id: 'hair', label: 'Cabelo', original: '#24242a' },
      { id: 'body', label: 'Pele', original: '#fedfcd' },
      { id: 'stone', label: 'Faixa e punhos', original: '#214596' },
      { id: 'base', label: 'Nuvem', original: '#f2ca46' },
    ],
  },
  {
    id: 'marble',
    title: 'Homem · busto de mármore',
    credit: 'Poly Haven',
    link: 'https://polyhaven.com/a/marble_bust_01',
    parts: [{ file: 'marble_bust_01.glb', region: 'stone' }],
    zones: [{ ...stone, label: 'Mármore' }],
  },
  {
    id: 'pixiv',
    title: 'Mulher · personagem anime',
    credit: 'pixiv Inc.',
    link: 'https://github.com/vrm-c/vrm-specification/tree/master/samples/VRM1_Constraint_Twist_Sample',
    parts: [{ file: 'pixiv.vrm' }],
    zones: [
      { id: 'hair', label: 'Cabelo', original: '#414141' },
      { id: 'body', label: 'Pele', original: '#fedfcd' },
      { id: 'clothes', label: 'Roupa', original: '#d46b26' },
    ],
  },
  {
    id: 'gothic',
    title: 'Escultura gótica',
    credit: 'Poly Haven',
    link: 'https://polyhaven.com/a/gothic_statue',
    parts: [{ file: 'gothic_statue.glb', region: 'stone' }],
    zones: [stone],
  },
  {
    id: 'lantern',
    title: 'Objeto · lanterna antiga',
    credit: 'Microsoft e Frank Galligan',
    link: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Lantern',
    parts: [{ file: 'lantern.glb', region: 'lantern' }],
    zones: [lantern],
  },
];

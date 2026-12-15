export interface FlavourConfig {
  id: number;
  name: string;
  hero: string;
  deep: string;
  pill: string;
  sh: string;
  sideBand: string;
  artUrl: string;
}

export function higgsProxy(rawUrl: string, width: number): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${width}&q=90`;
}

export const LABEL_SHEET_URL = higgsProxy(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094739_47ee9cf8-fcc4-402d-8c88-3b54d8974f45.png',
  3840
);

export const FLAVOURS: FlavourConfig[] = [
  {
    id: 0,
    name: 'Oat Original',
    hero: '#FBE3A0',
    deep: '#5B93BA',
    pill: '#1E2A3A',
    sh: '#0e1622',
    sideBand: '#FBE3A0',
    artUrl: higgsProxy(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094750_a84bfc6b-f01b-410a-85f8-3c966c625801.png',
      2048
    ),
  },
  {
    id: 1,
    name: 'Vanilla',
    hero: '#FBD3B8',
    deep: '#F07A4F',
    pill: '#E8693E',
    sh: '#1E2A3A',
    sideBand: '#FBD3B8',
    artUrl: higgsProxy(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094754_2e6ec8e3-d94e-4b77-bd4d-61281f161d52.png',
      2048
    ),
  },
  {
    id: 2,
    name: 'Chocolate',
    hero: '#D9B49A',
    deep: '#8A5A44',
    pill: '#6B4330',
    sh: '#1E2A3A',
    sideBand: '#D9B49A',
    artUrl: higgsProxy(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094759_82cf29f3-9ae8-48cb-9d17-e69dba82eb0d.png',
      2048
    ),
  },
  {
    id: 3,
    name: 'Barista',
    hero: '#BFDDF2',
    deep: '#2E5E86',
    pill: '#2E5E86',
    sh: '#1E2A3A',
    sideBand: '#BFDDF2',
    artUrl: higgsProxy(
      'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261128_094802_a4a8a4cd-fe3a-45f3-8aaa-7923dd61e3d8.png',
      2048
    ),
  },
];

export const RAINBOW_CLASSES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as const;

export const INTRO_LINES = ['Poured', 'from oat', 'fields'];

export const WIPE_BLOBS: Array<[number, number, number]> = [
  [0.5, 1.05, 1.1],
  [0.15, 1, 0.55],
  [0.85, 1.02, 0.6],
  [0.32, 0.78, 0.45],
  [0.7, 0.8, 0.5],
  [0.05, 0.6, 0.4],
  [0.95, 0.55, 0.42],
  [0.5, 0.5, 0.9],
  [0.25, 0.3, 0.5],
  [0.78, 0.25, 0.55],
  [0.5, 0.05, 0.7],
];

export const RING_ANGLES = [0, 25, 50, 75, 100, 130] as const;

export const STORY_CARDS = [
  {
    id: 0,
    band: 'Whole oats',
    body: 'Gluten free oats, creamy and never chalky.',
  },
  {
    id: 1,
    band: 'No added sugar',
    body: 'Naturally sweet from the oats. Nothing sneaky.',
  },
  {
    id: 2,
    band: 'Plant powered',
    body: 'Made from plants, tastes like a sunny morning.',
  },
  {
    id: 3,
    band: 'Foams like a dream',
    body: 'Steams silky and glossy for lattes at home.',
  },
] as const;

export const ALL_BULLES_CIRCLES: Array<[number, number, number]> = [
  [120, 140, 22],
  [260, 420, 10],
  [400, 90, 14],
  [540, 500, 26],
  [700, 200, 9],
  [860, 460, 18],
  [980, 110, 12],
  [1120, 380, 24],
  [1260, 180, 10],
  [1330, 520, 16],
  [620, 330, 7],
  [200, 300, 13],
];

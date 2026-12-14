const MEDIA_BASE = String(import.meta.env.VITE_MEDIA_URL || '')
  .trim()
  .replace(/\/+$/, '');

const resolveSiteAsset = (path) =>
  MEDIA_BASE ? `${MEDIA_BASE}/site${path}` : `/assets${path}`;

export const STAGE_ACTS = [
  {
    id: 'inicio',
    kind: 'editorial',
    navTab: 'inicio',
    number: '01',
    navLabel: 'Início',
    startProgress: 0,
    endProgress: 0.14,
    jumpProgress: 0,
  },
  {
    id: 'space-1',
    kind: 'editorial',
    navTab: 'espaco',
    number: '02',
    navLabel: 'Saunas & Piscina',
    roomId: 'space-1',
    startProgress: 0.14,
    endProgress: 0.28,
    jumpProgress: 0.2,
  },
  {
    id: 'space-2',
    kind: 'editorial',
    navTab: 'espaco',
    number: '03',
    navLabel: 'Lounge & Bar',
    roomId: 'space-2',
    startProgress: 0.28,
    endProgress: 0.42,
    jumpProgress: 0.34,
  },
  {
    id: 'drinks',
    kind: 'editorial',
    navTab: 'espaco',
    number: '04',
    navLabel: 'Nossos Drinks',
    roomId: 'drinks',
    startProgress: 0.42,
    endProgress: 0.56,
    jumpProgress: 0.48,
  },
  {
    id: 'novidades',
    kind: 'news',
    navTab: 'novidades',
    number: '05',
    navLabel: 'Novidades',
    startProgress: 0.56,
    endProgress: 0.72,
    jumpProgress: 0.64,
  },
  {
    id: 'contato',
    kind: 'contact',
    navTab: 'contato',
    number: '06',
    navLabel: 'Contato',
    startProgress: 0.72,
    endProgress: 0.86,
    jumpProgress: 0.79,
  },
  {
    id: 'como-chegar',
    kind: 'location',
    navTab: 'como-chegar',
    number: '07',
    navLabel: 'Como Chegar',
    startProgress: 0.86,
    endProgress: 1,
    jumpProgress: 1,
  },
];

export const SPACE_IDS = ['space-1', 'space-2', 'drinks'];

export const SPACE_TO_ACT_ID = {
  'space-1': 'space-1',
  'space-2': 'space-2',
  drinks: 'drinks',
};

const defaultPosterUrl = resolveSiteAsset('/wallpaper/age-gate-bg.webp');

export const STAGE_LOCAL_MEDIA = {
  videoUrl: resolveSiteAsset('/video/stage-tour.mp4'),
  posterUrl: defaultPosterUrl,
  actBackdrops: {
    inicio: defaultPosterUrl,
    'space-1': defaultPosterUrl,
    'space-2': defaultPosterUrl,
    drinks: defaultPosterUrl,
    novidades: defaultPosterUrl,
    contato: defaultPosterUrl,
    'como-chegar': defaultPosterUrl,
  },
};
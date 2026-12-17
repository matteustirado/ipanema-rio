const MEDIA_BASE = String(import.meta.env.VITE_MEDIA_URL || '')
  .trim()
  .replace(/\/+$/, '');

const resolveSiteAsset = (path) =>
  MEDIA_BASE ? `${MEDIA_BASE}/site${path}` : `/assets${path}`;

export const STAGE_VIDEO_DURATION_SEC = 33;

export const STAGE_ACTS = [
  {
    id: 'inicio',
    kind: 'editorial',
    navTab: 'inicio',
    number: '01',
    navLabel: 'Início',
    startProgress: 0,
    endProgress: 0.15,
    jumpProgress: 0,
    videoStartSec: 0,
    videoEndSec: 8,
    videoJumpSec: 0,
    mobileJumpSec: 5,
  },
  {
    id: 'space-1',
    kind: 'editorial',
    navTab: 'espaco',
    number: '02',
    navLabel: 'Saunas & Piscina',
    roomId: 'space-1',
    startProgress: 0.15,
    endProgress: 0.33,
    jumpProgress: 0.21,
    videoStartSec: 8,
    videoEndSec: 18.5,
    videoJumpSec: 11.5,
    mobileJumpSec: 11.5,
  },
  {
    id: 'space-2',
    kind: 'editorial',
    navTab: 'espaco',
    number: '03',
    navLabel: 'Lounge & Bar',
    roomId: 'space-2',
    startProgress: 0.33,
    endProgress: 0.5,
    jumpProgress: 0.4,
    videoStartSec: 18.5,
    videoEndSec: 26.5,
    videoJumpSec: 21.8,
    mobileJumpSec: 21.5,
  },
  {
    id: 'drinks',
    kind: 'editorial',
    navTab: 'espaco',
    number: '04',
    navLabel: 'Nossos Drinks',
    roomId: 'drinks',
    startProgress: 0.5,
    endProgress: 0.64,
    jumpProgress: 0.56,
    videoStartSec: 26.5,
    videoEndSec: 30,
    videoJumpSec: 28,
    mobileJumpSec: 28.2,
  },
  {
    id: 'novidades',
    kind: 'news',
    navTab: 'novidades',
    number: '05',
    navLabel: 'Novidades',
    startProgress: 0.64,
    endProgress: 0.76,
    jumpProgress: 0.7,
    videoStartSec: 30,
    videoEndSec: 31,
    videoJumpSec: 30.5,
    mobileJumpSec: 30.5,
  },
  {
    id: 'contato',
    kind: 'contact',
    navTab: 'contato',
    number: '06',
    navLabel: 'Contato',
    startProgress: 0.76,
    endProgress: 0.88,
    jumpProgress: 0.82,
    videoStartSec: 31,
    videoEndSec: 32,
    videoJumpSec: 31.5,
    mobileJumpSec: 31.5,
  },
  {
    id: 'como-chegar',
    kind: 'location',
    navTab: 'como-chegar',
    number: '07',
    navLabel: 'Como Chegar',
    startProgress: 0.88,
    endProgress: 1,
    jumpProgress: 1,
    videoStartSec: 32,
    videoEndSec: 33,
    videoJumpSec: 32.8,
    mobileJumpSec: 32.8,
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
  mobileVideoUrl: resolveSiteAsset('/video/stage-tour-mobile.mp4'),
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

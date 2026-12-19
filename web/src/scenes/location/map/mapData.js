const SCHEDULE_COPY = {
  pt: {
    days: {
      Sun: 'Dom',
      Mon: 'Seg',
      Tue: 'Ter',
      Wed: 'Qua',
      Thu: 'Qui',
      Fri: 'Sex',
      Sat: 'Sáb',
    },
    today: 'Hoje',
    holiday: 'Fer',
    reducedHours: '07h às 23h',
    regularHours: '05h às 00h',
    detailPrefix: 'Metrô',
    detailJoin: 'das',
  },
  en: {
    days: {
      Sun: 'Sun',
      Mon: 'Mon',
      Tue: 'Tue',
      Wed: 'Wed',
      Thu: 'Thu',
      Fri: 'Fri',
      Sat: 'Sat',
    },
    today: 'Today',
    holiday: 'Hol',
    reducedHours: '7am–11pm',
    regularHours: '5am–12am',
    detailPrefix: 'Subway',
    detailJoin: '',
  },
  es: {
    days: {
      Sun: 'Dom',
      Mon: 'Lun',
      Tue: 'Mar',
      Wed: 'Mié',
      Thu: 'Jue',
      Fri: 'Vie',
      Sat: 'Sáb',
    },
    today: 'Hoy',
    holiday: 'Fer',
    reducedHours: '07h a 23h',
    regularHours: '05h a 00h',
    detailPrefix: 'Metro',
    detailJoin: 'de',
  },
};

export const CITY_BLOCKS = [
  { x: 63, y: 0, w: 112, h: 35 },
  { x: 189, y: 0, w: 104, h: 35 },
  { x: 307, y: 0, w: 103, h: 35 },
  { x: 426, y: 0, w: 43, h: 35 },

  { x: 63, y: 49, w: 112, h: 22 },
  { x: 63, y: 83, w: 112, h: 22 },
  { x: 189, y: 49, w: 104, h: 56 },
  { x: 307, y: 49, w: 103, h: 56 },
  { x: 543, y: 0, w: 133, h: 105 },

  { x: 189, y: 119, w: 104, h: 64 },
  { x: 307, y: 119, w: 103, h: 64 },
  { x: 426, y: 119, w: 103, h: 64 },
  { x: 543, y: 119, w: 88, h: 64 },
  { x: 645, y: 119, w: 35, h: 64 },

  { x: 63, y: 201, w: 112, h: 62 },
  { x: 189, y: 201, w: 104, h: 62 },
  { x: 307, y: 201, w: 103, h: 62 },
  { x: 426, y: 201, w: 103, h: 62 },

  { x: 63, y: 277, w: 112, h: 53 },
  { x: 189, y: 277, w: 104, h: 53 },
  { x: 307, y: 277, w: 103, h: 53 },
];

export const BEACH_UMBRELLAS = [
  { x: 96, y: 360, primary: '#E06D53', accent: '#F7F3EA' },
  { x: 146, y: 365, primary: '#2FA69A', accent: '#E8F4F1' },
  { x: 208, y: 358, primary: '#E5B44C', accent: '#FFF7E0' },
  { x: 266, y: 364, primary: '#D95D77', accent: '#FBECEF' },
  { x: 326, y: 359, primary: '#4D96C7', accent: '#EDF6FC' },
  { x: 482, y: 362, primary: '#E28743', accent: '#FFF3E8' },
  { x: 542, y: 358, primary: '#38B28F', accent: '#ECFAF5' },
  { x: 598, y: 364, primary: '#D9725B', accent: '#FBF0ED' },
];

export const SAND_FOOTPRINTS = [
  { x: 358, y: 353.5, angle: 16, side: -1 },
  { x: 367, y: 357.2, angle: 15, side: 1 },
  { x: 377, y: 356.8, angle: 12, side: -1 },
  { x: 386, y: 360.8, angle: 11, side: 1 },
  { x: 396, y: 360.2, angle: 8, side: -1 },
  { x: 406, y: 364.2, angle: 7, side: 1 },
  { x: 416, y: 363.2, angle: 4, side: -1 },
  { x: 426, y: 367.0, angle: 2, side: 1 },
  { x: 436, y: 365.4, angle: -2, side: -1 },
  { x: 446, y: 368.8, angle: -5, side: 1 },
];

const LANDMARKS_BASE = [
  {
    id: 'club',
    distance: '500 m',
    x: 418,
    y: 62,
    originX: 418,
    originY: 368,
    primary: true,
    routePath: 'M 418 368 L 418 62',
  },
  {
    id: 'metro-nsp',
    distance: '550 m',
    x: 162,
    y: 192,
    badge: 'M',
    isMetro: true,
    routePath: 'M 162 192 L 418 192 L 418 62',
  },
  {
    id: 'metro-go',
    distance: '420 m',
    x: 536,
    y: 192,
    badge: 'M',
    isMetro: true,
    routePath: 'M 536 192 L 418 192 L 418 62',
  },
  {
    id: 'parking',
    distance: '620 m',
    x: 118,
    y: 270,
    badge: 'E',
    routePath: 'M 118 270 L 418 270 L 418 62',
  },
  {
    id: 'beach',
    distance: '600 m',
    x: 224,
    y: 338,
    badge: '9',
    routePath: 'M 224 338 L 418 338 L 418 62',
  },
];

const LANDMARK_COPY = {
  pt: {
    club: {
      shortLabel: 'Clube',
      label: 'Ipanema Men’s Club',
      detail: 'Rua Farme de Amoedo, 118 · Ipanema, Rio de Janeiro',
      hint: 'No caminho da Praia de Ipanema, seu novo ponto de encontro',
      duration: '6 min a pé',
    },
    'metro-nsp': {
      shortLabel: 'N. S. da Paz',
      label: 'Metrô Nossa Senhora da Paz',
      detail:
        'Siga pela R. Visconde de Pirajá até a R. Farme de Amoedo e suba até o nº 118.',
      duration: '7 min a pé',
    },
    'metro-go': {
      shortLabel: 'Gen. Osório',
      label: 'Metrô General Osório',
      detail:
        'Siga pela R. Visconde de Pirajá sentido Leblon e suba pela R. Farme de Amoedo até o nº 118.',
      duration: '5 min a pé',
    },
    parking: {
      shortLabel: 'Estac. 24h',
      label: 'Ipanema Parking · 24h',
      detail:
        'R. Prudente de Morais (entre Maria Quitéria e Joana Angélica) · Siga até a R. Farme de Amoedo e suba ao nº 118.',
      duration: '8 min a pé',
      scheduleLabel: 'Funcionamento 24 horas',
      badge: 'E',
    },
    beach: {
      shortLabel: 'Posto 9',
      label: 'Praia de Ipanema · Posto 9',
      detail:
        'Siga pela Av. Vieira Souto até a R. Farme de Amoedo e suba até o nº 118.',
      duration: '7 min a pé',
    },
  },
  en: {
    club: {
      shortLabel: 'Club',
      label: 'Ipanema Men’s Club',
      detail: '118 Farme de Amoedo St. · Ipanema, Rio de Janeiro',
      hint: 'On the way from Ipanema Beach, your new meeting point',
      duration: '6 min walk',
    },
    'metro-nsp': {
      shortLabel: 'N. S. da Paz',
      label: 'Nossa Senhora da Paz Subway',
      detail:
        'Walk along Visconde de Pirajá St. to Farme de Amoedo St. and head up to #118.',
      duration: '7 min walk',
    },
    'metro-go': {
      shortLabel: 'Gen. Osório',
      label: 'General Osório Subway',
      detail:
        'Walk along Visconde de Pirajá St. toward Leblon and turn up Farme de Amoedo St. to #118.',
      duration: '5 min walk',
    },
    parking: {
      shortLabel: '24h Parking',
      label: 'Ipanema Parking · 24h',
      detail:
        'Prudente de Morais St. (between Maria Quitéria & Joana Angélica) · Walk to Farme de Amoedo St. and up to #118.',
      duration: '8 min walk',
      scheduleLabel: 'Open 24 hours',
      badge: 'P',
    },
    beach: {
      shortLabel: 'Station 9',
      label: 'Ipanema Beach · Station 9',
      detail:
        'Walk along Vieira Souto Ave. to Farme de Amoedo St. and head up to #118.',
      duration: '7 min walk',
    },
  },
  es: {
    club: {
      shortLabel: 'Club',
      label: 'Ipanema Men’s Club',
      detail: 'Calle Farme de Amoedo, 118 · Ipanema, Río de Janeiro',
      hint: 'Camino a la Playa de Ipanema, tu nuevo punto de encuentro',
      duration: '6 min a pie',
    },
    'metro-nsp': {
      shortLabel: 'N. S. da Paz',
      label: 'Metro Nossa Senhora da Paz',
      detail:
        'Sigue por C/ Visconde de Pirajá hasta C/ Farme de Amoedo y sube hasta el nº 118.',
      duration: '7 min a pie',
    },
    'metro-go': {
      shortLabel: 'Gen. Osório',
      label: 'Metro General Osório',
      detail:
        'Sigue por C/ Visconde de Pirajá hacia Leblon y sube por C/ Farme de Amoedo hasta el nº 118.',
      duration: '5 min a pie',
    },
    parking: {
      shortLabel: 'Estac. 24h',
      label: 'Ipanema Parking · 24h',
      detail:
        'C/ Prudente de Morais (entre Maria Quitéria y Joana Angélica) · Sigue hasta C/ Farme de Amoedo y sube al nº 118.',
      duration: '8 min a pie',
      scheduleLabel: 'Abierto las 24 horas',
      badge: 'E',
    },
    beach: {
      shortLabel: 'Puesto 9',
      label: 'Playa de Ipanema · Puesto 9',
      detail:
        'Sigue por Av. Vieira Souto hasta C/ Farme de Amoedo y sube hasta el nº 118.',
      duration: '7 min a pie',
    },
  },
};

export function getLandmarks(locale = 'pt', clubAddressOverride = '') {
  const dict = LANDMARK_COPY[locale] ?? LANDMARK_COPY.pt;
  return LANDMARKS_BASE.map((base) => {
    const localized = dict[base.id];
    if (base.id === 'club' && clubAddressOverride) {
      return {
        ...base,
        ...localized,
        detail: clubAddressOverride,
      };
    }
    return {
      ...base,
      ...localized,
    };
  });
}

export const LANDMARKS = getLandmarks('pt');

export function getRioMapSchedule(rioClock, holidays = [], locale = 'pt') {
  const dict = SCHEDULE_COPY[locale] ?? SCHEDULE_COPY.pt;
  const { dateKey, weekday, clock, isDaytime } = rioClock;

  const isHoliday = Array.isArray(holidays) && holidays.includes(dateKey);
  const isSunday = weekday === 'Sun';
  const dayShort = dict.days[weekday] || dict.today;

  const isReducedMetroSchedule = isHoliday || isSunday;
  const metroHoursText = isReducedMetroSchedule
    ? dict.reducedHours
    : dict.regularHours;
  const metroDayPrefix = isHoliday ? dict.holiday : dayShort;

  const detailMiddle = dict.detailJoin ? ` ${dict.detailJoin} ` : ' ';

  return {
    isDaytime,
    clock,
    metroCompactLabel: `${metroDayPrefix}: ${metroHoursText}`,
    metroDetailLabel: `${dict.detailPrefix} (${metroDayPrefix}):${detailMiddle}${metroHoursText}`,
  };
}

const IPANEMA_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=-22.9845&longitude=-43.2044&current=temperature_2m,weather_code,is_day&timezone=America%2FSao_Paulo';

const RAIN_WEATHER_CODES = new Set([
  51, 53, 55, 56, 57,
  61, 63, 65, 66, 67,
  80, 81, 82,
  95, 96, 99,
]);

const COLD_THRESHOLD_C = 21;

export const weatherService = {
  async fetchIpanemaWeather({ signal } = {}) {
    const response = await fetch(IPANEMA_WEATHER_URL, { signal });
    if (!response.ok) {
      throw new Error('Falha ao consultar meteorologia de Ipanema.');
    }

    const payload = await response.json();
    const rawTemp = Number(payload?.current?.temperature_2m);
    const weatherCode = Number(payload?.current?.weather_code ?? 0);
    const isDay = payload?.current?.is_day;

    const temperature = Number.isFinite(rawTemp) ? Math.round(rawTemp) : null;
    const isRainy = RAIN_WEATHER_CODES.has(weatherCode);
    const isCold = temperature !== null ? temperature < COLD_THRESHOLD_C : false;

    return {
      temperature,
      weatherCode,
      isRainy,
      isCold,
      isDaytime: typeof isDay === 'number' ? isDay === 1 : null,
      updatedAt: payload?.current?.time || new Date().toISOString(),
    };
  },
};
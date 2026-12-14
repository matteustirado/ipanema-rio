export const GROUP_ORDER = ['mon_wed', 'thu_sun', 'holidays'];
export const SLOT_ORDER = ['day', 'night'];

export function formatPriceBRL(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 'R$ --';
  const hasCents = Math.round(numeric * 100) % 100 !== 0;
  return `R$ ${numeric.toLocaleString('pt-BR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

export function getPriceRangeLabel(slots = []) {
  const prices = slots
    .map((slot) => Number(slot.price))
    .filter((price) => Number.isFinite(price));

  if (prices.length === 0) return '';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatPriceBRL(min);
  return `${formatPriceBRL(min)} – ${formatPriceBRL(max)}`;
}

export function resolveCurrentPricingState(rioClock, holidays = []) {
  const { year, month, day, weekday, hour, dateKey, clock } = rioClock;

  const prevUtc = new Date(Date.UTC(year, month - 1, day - 1));
  const yesterdayKey = `${prevUtc.getUTCFullYear()}-${String(
    prevUtc.getUTCMonth() + 1
  ).padStart(2, '0')}-${String(prevUtc.getUTCDate()).padStart(2, '0')}`;

  const holidayList = Array.isArray(holidays) ? holidays : [];
  const isTodayHoliday = holidayList.includes(dateKey);
  const isExtendedYesterdayHoliday =
    hour < 6 && holidayList.includes(yesterdayKey);

  let groupId = 'mon_wed';
  if (isTodayHoliday || isExtendedYesterdayHoliday) {
    groupId = 'holidays';
  } else if (['Thu', 'Fri', 'Sat', 'Sun'].includes(weekday)) {
    groupId = 'thu_sun';
  }

  const slotId = hour >= 6 && hour < 15 ? 'day' : 'night';

  return { groupId, slotId, clock };
}

export function normalizePricingGroups(rawGroups = []) {
  if (!Array.isArray(rawGroups)) return [];

  const sortedGroups = [...rawGroups]
    .filter((group) => group && GROUP_ORDER.includes(group.id))
    .sort((a, b) => GROUP_ORDER.indexOf(a.id) - GROUP_ORDER.indexOf(b.id));

  return sortedGroups.map((group) => {
    const rawSlots = Array.isArray(group.slots) ? group.slots : [];
    const sortedSlots = [...rawSlots]
      .filter((slot) => slot && SLOT_ORDER.includes(slot.id))
      .sort((a, b) => SLOT_ORDER.indexOf(a.id) - SLOT_ORDER.indexOf(b.id))
      .map((slot) => ({
        id: slot.id,
        price: Number(slot.price),
      }));

    return {
      id: group.id,
      slots: sortedSlots,
    };
  });
}

export function orderPricingGroups(groups, activeGroupId) {
  const activeGroup = groups.find((group) => group.id === activeGroupId);
  if (!activeGroup) {
    return { mobileGroups: groups, desktopGroups: groups };
  }

  const others = groups.filter((group) => group.id !== activeGroupId);
  const mobileGroups = [activeGroup, ...others];
  const desktopGroups =
    others.length >= 2
      ? [others[0], activeGroup, ...others.slice(1)]
      : [...others, activeGroup];

  return { mobileGroups, desktopGroups };
}
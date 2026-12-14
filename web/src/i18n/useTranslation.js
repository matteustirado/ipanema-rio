import { useUiStore } from '../store/useUiStore';
import { pickLocalized } from './localize';

export { pickLocalized };

export function useLocale() {
  const locale = useUiStore((state) => state.locale);
  const setLocale = useUiStore((state) => state.setLocale);
  return { locale, setLocale };
}

export function useCopy(copyMap) {
  const locale = useUiStore((state) => state.locale);
  return copyMap[locale] ?? copyMap.pt;
}
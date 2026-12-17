import { useUiStore } from '../store/useUiStore';

export const TRANSLATIONS = {
  pt: {
    nav: {
      ariaMain: 'Navegação principal',
      ariaMobile: 'Navegação móvel',
      ariaLanguage: 'Selecionar idioma',
      openMenu: 'Abrir menu de navegação',
      closeMenu: 'Fechar menu',
      items: {
        inicio: 'Início',
        precos: 'Preços',
        espaco: 'Nosso Espaço',
        novidades: 'Novidades',
        contato: 'Contato',
        'como-chegar': 'Como Chegar',
      },
      subchapters: {
        'space-1': 'Saunas & Piscina',
        'space-2': 'Lounge & Bar',
        drinks: 'Nossos Drinks',
      },
    },
    occupancy: {
      eyebrow: 'Ao vivo',
      singular: 'homem aqui agora!',
      plural: 'homens aqui agora!',
      updatedPrefix: 'Atualizado às',
    },
    nowPlaying: {
      eyebrow: 'Tocando agora',
    },
  },
  en: {
    nav: {
      ariaMain: 'Main navigation',
      ariaMobile: 'Mobile navigation',
      ariaLanguage: 'Select language',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close menu',
      items: {
        inicio: 'Home',
        precos: 'Pricing',
        espaco: 'Our Space',
        novidades: 'News',
        contato: 'Contact',
        'como-chegar': 'Location',
      },
      subchapters: {
        'space-1': 'Saunas & Pool',
        'space-2': 'Lounge & Bar',
        drinks: 'Our Drinks',
      },
    },
    occupancy: {
      eyebrow: 'Live',
      singular: 'man here right now!',
      plural: 'men here right now!',
      updatedPrefix: 'Updated at',
    },
    nowPlaying: {
      eyebrow: 'Now playing',
    },
  },
  es: {
    nav: {
      ariaMain: 'Navegación principal',
      ariaMobile: 'Navegación móvil',
      ariaLanguage: 'Seleccionar idioma',
      openMenu: 'Abrir menú de navegación',
      closeMenu: 'Cerrar menú',
      items: {
        inicio: 'Inicio',
        precos: 'Precios',
        espaco: 'Nuestro Espacio',
        novidades: 'Novedades',
        contato: 'Contacto',
        'como-chegar': 'Cómo Llegar',
      },
      subchapters: {
        'space-1': 'Saunas y Piscina',
        'space-2': 'Lounge y Bar',
        drinks: 'Nuestros Tragos',
      },
    },
    occupancy: {
      eyebrow: 'En vivo',
      singular: 'hombre aquí ahora!',
      plural: 'hombres aquí ahora!',
      updatedPrefix: 'Actualizado a las',
    },
    nowPlaying: {
      eyebrow: 'Sonando ahora',
    },
  },
};

export function useI18n() {
  const locale = useUiStore((state) => state.locale);
  const setLocale = useUiStore((state) => state.setLocale);
  const dict = TRANSLATIONS[locale] ?? TRANSLATIONS.pt;

  return { locale, setLocale, dict };
}

export const SPACE_COPY = {
  pt: {
    overviewDefaultCta: 'Explorar ambiente',
    backLabel: 'Voltar',
    backAria: 'Voltar para a visão geral do espaço',
    roomTabsAria: 'Selecionar ambiente do tour',
    tourEyebrow: 'Tour Virtual',
    drinksEyebrow: 'Coquetelaria & Bar',
    prevAngleAria: 'Ângulo anterior',
    nextAngleAria: 'Próximo ângulo',
    zonesAria: 'Zonas deste ambiente',
    areaLabel: 'Área útil',
    hoursLabel: 'Funcionamento',
    atmosphereLabel: 'Clima',
    ctaInvite: 'Resgatar Convite para Conhecer',
    ctaInviteShort: 'Resgatar Convite',
    nfcNote: 'Pedidos registrados diretamente na pulseira NFC',
    drinksFilterAria: 'Filtrar carta de drinks',
    drinksCount: (count) =>
      count === 1 ? '1 drink disponível' : `${count} drinks disponíveis`,
    drinksEmpty: 'Nenhum drink encontrado neste filtro.',
    drinkTapHint: 'Ver completo',
    drinkDetailsAria: (name) => `Ver detalhes completos de ${name}`,
    drinkIngredientsTitle: 'Ingredientes',
    drinkNotesTitle: 'Notas & Composição',
    drinkAllergyLabel: 'Alerta de alergia',
    drinkCloseLabel: 'Fechar',
    drinkCloseAria: 'Fechar detalhes do drink',
    zonesEmpty: 'Nenhuma zona cadastrada para este espaço no momento.',
    errorTitle: 'Não foi possível carregar este espaço agora.',
    errorDescription:
      'Verifique sua conexão ou tente novamente em instantes para explorar os ambientes.',
    retryLabel: 'Tentar novamente',
    filters: {
      all: 'Todos',
      signature: 'Autorais',
      classic: 'Clássicos',
    },
    categoryBadge: {
      signature: 'Autoral',
      classic: 'Clássico',
    },
    fallbackSpaces: {
      'space-1': {
        shortName: 'Saunas & Piscina',
        mobileShortName: 'Saunas',
        overview: {
          eyebrow: 'Nosso Espaço · 01',
          title: 'Saunas & Piscina.',
          description:
            'Piscina aquecida, sauna seca em cedro, vapor aromático e duchas em um percurso pensado para relaxamento, conforto e liberdade.',
          tags: ['Piscina aquecida', 'Sauna seca & vapor', 'Operação 24h'],
          ctaLabel: 'Fazer tour virtual',
        },
      },
      'space-2': {
        shortName: 'Lounge & Bar',
        mobileShortName: 'Lounge',
        overview: {
          eyebrow: 'Nosso Espaço · 02',
          title: 'Lounge & Bar.',
          description:
            'Cruising bar, pista com iluminação cênica e áreas de convivência onde a música e o clima evoluem do fim de tarde à madrugada.',
          tags: ['Cruising bar', 'Boate & DJs', 'Clima intimista'],
          ctaLabel: 'Fazer tour virtual',
        },
      },
      drinks: {
        shortName: 'Nossos Drinks',
        mobileShortName: 'Drinks',
        detailTitle: 'Carta de Drinks',
        detailDescription:
          'Coquetelaria autoral inspirada no frescor de Ipanema lado a lado com clássicos executados com precisão. Todos os pedidos são registrados diretamente na sua pulseira NFC.',
        overview: {
          eyebrow: 'Nosso Espaço · 03',
          title: 'Nossos Drinks.',
          description:
            'Coquetelaria autoral e clássicos executados com precisão, integrados à pulseira NFC para pedir com agilidade em qualquer ambiente.',
          tags: ['Carta autoral & clássicos', 'Pulseira NFC', 'Bar 24h'],
          ctaLabel: 'Ver carta de drinks',
        },
      },
    },
  },
  en: {
    overviewDefaultCta: 'Explore space',
    backLabel: 'Back',
    backAria: 'Back to space overview',
    roomTabsAria: 'Select tour environment',
    tourEyebrow: 'Virtual Tour',
    drinksEyebrow: 'Mixology & Bar',
    prevAngleAria: 'Previous view',
    nextAngleAria: 'Next view',
    zonesAria: 'Zones inside this space',
    areaLabel: 'Floor area',
    hoursLabel: 'Hours',
    atmosphereLabel: 'Atmosphere',
    ctaInvite: 'Claim Invite to Experience',
    ctaInviteShort: 'Claim Invite',
    nfcNote: 'Orders linked directly to your NFC wristband',
    drinksFilterAria: 'Filter drink menu',
    drinksCount: (count) =>
      count === 1 ? '1 drink available' : `${count} drinks available`,
    drinksEmpty: 'No drinks found in this category.',
    drinkTapHint: 'View full',
    drinkDetailsAria: (name) => `View full details for ${name}`,
    drinkIngredientsTitle: 'Ingredients',
    drinkNotesTitle: 'Tasting Notes',
    drinkAllergyLabel: 'Allergy alert',
    drinkCloseLabel: 'Close',
    drinkCloseAria: 'Close drink details',
    zonesEmpty: 'No zones published for this space right now.',
    errorTitle: 'Unable to load this space right now.',
    errorDescription:
      'Check your connection or try again in a moment to explore the club.',
    retryLabel: 'Try again',
    filters: {
      all: 'All',
      signature: 'Signature',
      classic: 'Classics',
    },
    categoryBadge: {
      signature: 'Signature',
      classic: 'Classic',
    },
    fallbackSpaces: {
      'space-1': {
        shortName: 'Saunas & Pool',
        mobileShortName: 'Saunas',
        overview: {
          eyebrow: 'Our Space · 01',
          title: 'Saunas & Pool.',
          description:
            'Heated pool, cedar dry sauna, aromatic steam room, and showers designed for comfort, relaxation, and total freedom.',
          tags: ['Heated pool', 'Dry & steam saunas', 'Open 24h'],
          ctaLabel: 'Take virtual tour',
        },
      },
      'space-2': {
        shortName: 'Lounge & Bar',
        mobileShortName: 'Lounge',
        overview: {
          eyebrow: 'Our Space · 02',
          title: 'Lounge & Bar.',
          description:
            'Cruising bar, moody dance floor, and intimate lounge zones where music and lighting evolve from late afternoon into the night.',
          tags: ['Cruising bar', 'Club & DJs', 'Intimate lighting'],
          ctaLabel: 'Take virtual tour',
        },
      },
      drinks: {
        shortName: 'Our Drinks',
        mobileShortName: 'Drinks',
        detailTitle: 'Drink Menu',
        detailDescription:
          'Signature cocktails inspired by Ipanema’s coastal breeze alongside crisp, timeless classics. Every order is effortlessly logged to your NFC wristband.',
        overview: {
          eyebrow: 'Our Space · 03',
          title: 'Our Drinks.',
          description:
            'Signature cocktails and crisp classics crafted to order, linked directly to your NFC wristband for seamless service anywhere inside.',
          tags: ['Signature & classics', 'NFC wristband', '24h bar'],
          ctaLabel: 'Explore drink menu',
        },
      },
    },
  },
  es: {
    overviewDefaultCta: 'Explorar espacio',
    backLabel: 'Volver',
    backAria: 'Volver a la vista general del espacio',
    roomTabsAria: 'Seleccionar ambiente del tour',
    tourEyebrow: 'Tour Virtual',
    drinksEyebrow: 'Coctelería y Barra',
    prevAngleAria: 'Vista anterior',
    nextAngleAria: 'Siguiente vista',
    zonesAria: 'Zonas de este ambiente',
    areaLabel: 'Superficie',
    hoursLabel: 'Horario',
    atmosphereLabel: 'Ambiente',
    ctaInvite: 'Canjear Invitación para Conocer',
    ctaInviteShort: 'Canjear Invitación',
    nfcNote: 'Pedidos registrados directamente en la pulsera NFC',
    drinksFilterAria: 'Filtrar carta de tragos',
    drinksCount: (count) =>
      count === 1 ? '1 trago disponible' : `${count} tragos disponibles`,
    drinksEmpty: 'No se encontraron tragos en este filtro.',
    drinkTapHint: 'Ver completo',
    drinkDetailsAria: (name) => `Ver detalles completos de ${name}`,
    drinkIngredientsTitle: 'Ingredientes',
    drinkNotesTitle: 'Notas y Composición',
    drinkAllergyLabel: 'Alerta de alergia',
    drinkCloseLabel: 'Cerrar',
    drinkCloseAria: 'Cerrar detalles del trago',
    zonesEmpty: 'No hay zonas publicadas para este espacio en este momento.',
    errorTitle: 'No se pudo cargar este espacio ahora.',
    errorDescription:
      'Verifica tu conexión o inténtalo nuevamente en unos instantes.',
    retryLabel: 'Intentar de nuevo',
    filters: {
      all: 'Todos',
      signature: 'De Autor',
      classic: 'Clásicos',
    },
    categoryBadge: {
      signature: 'De Autor',
      classic: 'Clásico',
    },
    fallbackSpaces: {
      'space-1': {
        shortName: 'Saunas y Piscina',
        mobileShortName: 'Saunas',
        overview: {
          eyebrow: 'Nuestro Espacio · 01',
          title: 'Saunas y Piscina.',
          description:
            'Piscina climatizada, sauna seca de cedro, vapor aromático y duchas en un recorrido pensado para el confort, el relax y la libertad.',
          tags: ['Piscina climatizada', 'Sauna seca y vapor', 'Abierto 24h'],
          ctaLabel: 'Hacer tour virtual',
        },
      },
      'space-2': {
        shortName: 'Lounge y Bar',
        mobileShortName: 'Lounge',
        overview: {
          eyebrow: 'Nuestro Espacio · 02',
          title: 'Lounge y Bar.',
          description:
            'Cruising bar, pista con iluminación escénica y zonas de encuentro donde la música y el ambiente evolucionan hasta la madrugada.',
          tags: ['Cruising bar', 'Discoteca y DJs', 'Ambiente íntimo'],
          ctaLabel: 'Hacer tour virtual',
        },
      },
      drinks: {
        shortName: 'Nuestros Tragos',
        mobileShortName: 'Tragos',
        detailTitle: 'Carta de Tragos',
        detailDescription:
          'Coctelería de autor inspirada en la frescura de Ipanema junto a clásicos ejecutados con precisión. Todos los pedidos se registran directamente en tu pulsera NFC.',
        overview: {
          eyebrow: 'Nuestro Espacio · 03',
          title: 'Nuestros Tragos.',
          description:
            'Coctelería de autor y clásicos ejecutados con precisión, integrados a la pulsera NFC para pedir con agilidad en cualquier ambiente.',
          tags: ['De autor y clásicos', 'Pulsera NFC', 'Barra 24h'],
          ctaLabel: 'Ver carta de tragos',
        },
      },
    },
  },
};

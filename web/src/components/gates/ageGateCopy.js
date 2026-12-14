const MEDIA_BASE = String(import.meta.env.VITE_MEDIA_URL || '')
  .trim()
  .replace(/\/+$/, '');

export const REDIRECT_UNDERAGE_URL = 'https://www.google.com';

export const AGE_GATE_WALLPAPER = MEDIA_BASE
  ? `${MEDIA_BASE}/site/wallpaper/age-gate-bg.webp`
  : '/assets/wallpaper/age-gate-bg.webp';

export const AGE_GATE_COPY = {
  pt: {
    brand: 'IPANEMA',
    title: 'Conteúdo exclusivo para maiores de 18 anos.',
    description:
      'O Ipanema Men’s Club é um espaço voltado exclusivamente para homens, o site contém material com restrições de idade. Ao acessar, você afirma que tem pelo menos 18 anos de idade ou a maioridade na jurisdição de onde está acessando.',
    confirmLine1: 'Tenho 18 anos',
    confirmLine2: 'ou mais',
    denyLine1: 'Tenho menos de',
    denyLine2: '18 anos',
    cookiePrefix:
      'Ao continuar, assumimos sua permissão para utilizar cookies para melhor desempenho e experiência no site conforme nossa ',
    privacyLinkLabel: 'Política de Privacidade',
    cookieSuffix: '.',
    cookieLine2: 'Entrada presencial mediante documento oficial com foto.',
    dialogLabel: 'Verificação de maioridade',
    privacyModal: {
      title: 'Política de Privacidade e Cookies',
      closeLabel: 'Fechar',
      closeAria: 'Fechar Política de Privacidade',
      updatedPrefix: 'Última atualização:',
      intro:
        'Respeitamos sua privacidade e prezamos pela proteção dos seus dados pessoais. Esta política descreve como utilizamos cookies durante sua navegação em nosso site.',
      sections: [
        {
          id: 'cookies-def',
          heading: '1. O que são cookies?',
          body: 'Cookies são pequenos arquivos armazenados em seu dispositivo que permitem melhorar sua experiência de navegação, lembrar preferências e auxiliar no funcionamento do site.',
        },
        {
          id: 'cookies-use',
          heading: '2. Como utilizamos cookies?',
          body: 'Podemos utilizar cookies para:',
          bullets: [
            'Garantir o funcionamento e a segurança do site;',
            'Armazenar preferências de navegação;',
            'Melhorar o desempenho e a experiência do usuário;',
            'Analisar informações sobre a utilização do site.',
          ],
        },
        {
          id: 'cookies-manage',
          heading: '3. Gerenciamento de cookies',
          body: 'Ao prosseguir na tela de acesso exclusivo, assumimos que você autoriza o uso de cookies. Os cookies estritamente necessários permanecem ativos para garantir o funcionamento adequado do site.',
        },
        {
          id: 'data-protection',
          heading: '4. Proteção de dados',
          body: 'O tratamento de dados pessoais observa os princípios e requisitos da Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD).',
        },
        {
          id: 'policy-changes',
          heading: '5. Alterações nesta política',
          body: 'Esta política poderá ser atualizada periodicamente para refletir melhorias em nossos serviços ou alterações na legislação aplicável.',
        },
      ],
      footerNote:
        'Em caso de dúvidas sobre privacidade e proteção de dados, entre em contato por meio dos nossos canais oficiais de atendimento.',
    },
  },
  en: {
    brand: 'IPANEMA',
    title: 'Adults-only experience (18+).',
    description:
      'Ipanema Men’s Club is a space exclusively for men; this website contains age-restricted material. By entering, you affirm that you are at least 18 years of age or the age of majority in the jurisdiction from which you are accessing.',
    confirmLine1: 'I am 18 years',
    confirmLine2: 'or older',
    denyLine1: 'I am under',
    denyLine2: '18 years old',
    cookiePrefix:
      'By continuing, we assume your permission to use cookies for better site performance and experience in accordance with our ',
    privacyLinkLabel: 'Privacy Policy',
    cookieSuffix: '.',
    cookieLine2: 'In-person entry requires a valid official photo ID.',
    dialogLabel: 'Age verification',
    privacyModal: {
      title: 'Privacy & Cookies Policy',
      closeLabel: 'Close',
      closeAria: 'Close Privacy Policy',
      updatedPrefix: 'Last updated:',
      intro:
        'We respect your privacy and value the protection of your personal data. This policy describes how we use cookies while you browse our website.',
      sections: [
        {
          id: 'cookies-def',
          heading: '1. What are cookies?',
          body: 'Cookies are small files stored on your device that help improve your browsing experience, remember preferences, and support website functionality.',
        },
        {
          id: 'cookies-use',
          heading: '2. How do we use cookies?',
          body: 'We may use cookies to:',
          bullets: [
            'Ensure the proper functioning and security of the website;',
            'Store browsing preferences;',
            'Improve performance and user experience;',
            'Analyze information about website usage.',
          ],
        },
        {
          id: 'cookies-manage',
          heading: '3. Cookie management',
          body: 'By proceeding past the age-restricted access screen, we assume you authorize the use of cookies. Strictly necessary cookies remain active to ensure the website works properly.',
        },
        {
          id: 'data-protection',
          heading: '4. Data protection',
          body: 'Personal data processing complies with the principles and requirements of the Brazilian General Data Protection Law (Law No. 13.709/2018 — LGPD).',
        },
        {
          id: 'policy-changes',
          heading: '5. Changes to this policy',
          body: 'This policy may be updated periodically to reflect improvements in our services or changes in applicable legislation.',
        },
      ],
      footerNote:
        'If you have any questions about privacy and data protection, please reach out through our official support channels.',
    },
  },
  es: {
    brand: 'IPANEMA',
    title: 'Acceso exclusivo para mayores de 18 años.',
    description:
      'Ipanema Men’s Club es un espacio dirigido exclusivamente a hombres; el sitio contiene material con restricción de edad. Al acceder, afirmas que tienes al menos 18 años o la mayoría de edad en la jurisdicción desde la que accedes.',
    confirmLine1: 'Tengo 18 años',
    confirmLine2: 'o más',
    denyLine1: 'Tengo menos de',
    denyLine2: '18 años',
    cookiePrefix:
      'Al continuar, asumimos tu permiso para utilizar cookies para un mejor rendimiento y experiencia en el sitio conforme a nuestra ',
    privacyLinkLabel: 'Política de Privacidad',
    cookieSuffix: '.',
    cookieLine2: 'Ingreso presencial mediante documento oficial con foto.',
    dialogLabel: 'Verificación de mayoría de edad',
    privacyModal: {
      title: 'Política de Privacidad y Cookies',
      closeLabel: 'Cerrar',
      closeAria: 'Cerrar Política de Privacidad',
      updatedPrefix: 'Última actualización:',
      intro:
        'Respetamos tu privacidad y valoramos la protección de tus datos personales. Esta política describe cómo utilizamos las cookies durante tu navegación en nuestro sitio.',
      sections: [
        {
          id: 'cookies-def',
          heading: '1. ¿Qué son las cookies?',
          body: 'Las cookies son pequeños archivos almacenados en tu dispositivo que permiten mejorar tu experiencia de navegación, recordar preferencias y ayudar al funcionamiento del sitio.',
        },
        {
          id: 'cookies-use',
          heading: '2. ¿Cómo utilizamos las cookies?',
          body: 'Podemos utilizar cookies para:',
          bullets: [
            'Garantizar el funcionamiento y la seguridad del sitio;',
            'Almacenar preferencias de navegación;',
            'Mejorar el rendimiento y la experiencia del usuario;',
            'Analizar información sobre el uso del sitio.',
          ],
        },
        {
          id: 'cookies-manage',
          heading: '3. Gestión de cookies',
          body: 'Al continuar en la pantalla de acceso exclusivo, asumimos que autorizas el uso de cookies. Las cookies estrictamente necesarias permanecen activas para garantizar el correcto funcionamiento del sitio.',
        },
        {
          id: 'data-protection',
          heading: '4. Protección de datos',
          body: 'El tratamiento de datos personales cumple con los principios y requisitos de la Ley General de Protección de Datos Personales de Brasil (Ley nº 13.709/2018 — LGPD).',
        },
        {
          id: 'policy-changes',
          heading: '5. Cambios en esta política',
          body: 'Esta política podrá actualizarse periódicamente para reflejar mejoras en nuestros servicios o cambios en la legislación aplicable.',
        },
      ],
      footerNote:
        'En caso de dudas sobre privacidad y protección de datos, contáctanos a través de nuestros canales oficiales de atención.',
    },
  },
};
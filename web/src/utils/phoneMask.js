export const COUNTRY_DIAL_CODES = [
  { code: '+55', dial: '+55', iso: 'BR', shortLabel: 'BR +55', label: 'Brasil (+55)', placeholder: '(21) 99999-0000' },
  { code: '+54', dial: '+54', iso: 'AR', shortLabel: 'AR +54', label: 'Argentina (+54)', placeholder: '(11) 5555-1234' },
  { code: '+56', dial: '+56', iso: 'CL', shortLabel: 'CL +56', label: 'Chile (+56)', placeholder: '9 8765 4321' },
  { code: '+598', dial: '+598', iso: 'UY', shortLabel: 'UY +598', label: 'Uruguai (+598)', placeholder: '99 123 456' },
  { code: '+1', dial: '+1', iso: 'US', shortLabel: 'US +1', label: 'EUA / Canadá (+1)', placeholder: '(305) 555-0199' },
  { code: '+351', dial: '+351', iso: 'PT', shortLabel: 'PT +351', label: 'Portugal (+351)', placeholder: '912 345 678' },
  { code: '+34', dial: '+34', iso: 'ES', shortLabel: 'ES +34', label: 'Espanha (+34)', placeholder: '612 345 678' },
  { code: '+33', dial: '+33', iso: 'FR', shortLabel: 'FR +33', label: 'França (+33)', placeholder: '6 12 34 56 78' },
  { code: '+44', dial: '+44', iso: 'GB', shortLabel: 'UK +44', label: 'Reino Unido (+44)', placeholder: '7700 900123' },
  { code: '+49', dial: '+49', iso: 'DE', shortLabel: 'DE +49', label: 'Alemanha (+49)', placeholder: '151 23456789' },
  { code: '+39', dial: '+39', iso: 'IT', shortLabel: 'IT +39', label: 'Itália (+39)', placeholder: '312 345 6789' },
  { code: '+57', dial: '+57', iso: 'CO', shortLabel: 'CO +57', label: 'Colômbia (+57)', placeholder: '300 123 4567' },
  { code: '+52', dial: '+52', iso: 'MX', shortLabel: 'MX +52', label: 'México (+52)', placeholder: '55 1234 5678' },
  { code: '+51', dial: '+51', iso: 'PE', shortLabel: 'PE +51', label: 'Peru (+51)', placeholder: '912 345 678' },
  { code: '+61', dial: '+61', iso: 'AU', shortLabel: 'AU +61', label: 'Austrália (+61)', placeholder: '412 345 678' },
];

const VALID_BR_DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19,
  21, 22, 24, 27, 28,
  31, 32, 33, 34, 35, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55,
  61, 62, 63, 64, 65, 66, 67, 68, 69,
  71, 73, 74, 75, 77, 79,
  81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export function onlyDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

export function formatPhoneByDdi(rawValue, ddi = '+55') {
  const digits = onlyDigits(rawValue);

  if (ddi === '+55') {
    const limited = digits.slice(0, 11);
    if (limited.length === 0) return '';
    if (limited.length <= 2) return `(${limited}`;
    if (limited.length <= 6) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    }
    if (limited.length <= 10) {
      return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
    }
    return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
  }

  if (ddi === '+1') {
    const limited = digits.slice(0, 10);
    if (limited.length === 0) return '';
    if (limited.length <= 3) return `(${limited}`;
    if (limited.length <= 6) return `(${limited.slice(0, 3)}) ${limited.slice(3)}`;
    return `(${limited.slice(0, 3)}) ${limited.slice(3, 6)}-${limited.slice(6)}`;
  }

  const limited = digits.slice(0, 13);
  if (limited.length <= 3) return limited;
  if (limited.length <= 6) return `${limited.slice(0, 3)} ${limited.slice(3)}`;
  if (limited.length <= 10) {
    return `${limited.slice(0, 3)} ${limited.slice(3, 6)}-${limited.slice(6)}`;
  }
  return `${limited.slice(0, 3)} ${limited.slice(3, 7)}-${limited.slice(7)}`;
}

export function formatPhoneByCountry(rawValue, ddi = '+55') {
  return formatPhoneByDdi(rawValue, ddi);
}

export function validatePhoneWithDdi(ddi, formattedPhone) {
  const digits = onlyDigits(formattedPhone);

  if (!digits) {
    return { valid: false, message: 'Informe um telefone ou WhatsApp.' };
  }

  if (/^(\d)\1+$/.test(digits)) {
    return { valid: false, message: 'Número inválido. Informe um telefone real.' };
  }

  if (ddi === '+55') {
    if (digits.length !== 10 && digits.length !== 11) {
      return {
        valid: false,
        message: 'Informe DDD + número completo (10 ou 11 dígitos).',
      };
    }

    const ddd = Number(digits.slice(0, 2));
    if (!VALID_BR_DDDS.has(ddd)) {
      return { valid: false, message: `DDD ${digits.slice(0, 2)} não é válido no Brasil.` };
    }

    const subscriber = digits.slice(2);
    if (/^(\d)\1+$/.test(subscriber)) {
      return { valid: false, message: 'Número inválido. Verifique os dígitos informados.' };
    }

    if (digits.length === 11 && subscriber[0] !== '9') {
      return {
        valid: false,
        message: 'Celulares no Brasil com 11 dígitos devem começar com 9 após o DDD.',
      };
    }

    if (digits.length === 10 && !['2', '3', '4', '5'].includes(subscriber[0])) {
      return {
        valid: false,
        message: 'Para celular, inclua o dígito 9 na frente (ex.: (21) 99999-0000).',
      };
    }

    return { valid: true };
  }

  if (ddi === '+1') {
    if (digits.length !== 10) {
      return { valid: false, message: 'Informe os 10 dígitos do número (+1).' };
    }
    return { valid: true };
  }

  if (digits.length < 7 || digits.length > 13) {
    return { valid: false, message: 'Informe um número internacional válido (7 a 13 dígitos).' };
  }

  return { valid: true };
}

export function getDialPlaceholder(ddi) {
  return (
    COUNTRY_DIAL_CODES.find((item) => item.code === ddi)?.placeholder ||
    '(21) 99999-0000'
  );
}
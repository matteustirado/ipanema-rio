import { z } from 'zod';
import { validateEmailAuthenticity } from './emailValidator';
import {
  COUNTRY_DIAL_CODES as BASE_DIAL_CODES,
  formatPhoneByDdi,
  validatePhoneWithDdi,
} from './phoneMask';
import { calculateAgeInRio, getRioTodayKey, parseBrDate } from './rioTime';

const MIN_ADULT_AGE = 18;
const MAX_HUMAN_AGE = 110;

export { getRioTodayKey };

export const COUNTRY_DIAL_CODES = BASE_DIAL_CODES.map((item) => ({
  ...item,
  label: item.shortLabel,
}));

export function formatPhoneByCountry(rawValue = '', dialCode = '+55') {
  return formatPhoneByDdi(rawValue, dialCode);
}

const AUTH_VALIDATION_MESSAGES = {
  pt: {
    identifierRequired: 'Informe seu e-mail ou @username.',
    passwordRequired: 'Informe sua senha.',
    currentPasswordRequired: 'Informe sua senha atual.',
    passwordMin: 'A senha deve ter pelo menos 6 caracteres.',
    passwordConfirmMismatch: 'As senhas não conferem.',
    passwordSameAsCurrent: 'A nova senha deve ser diferente da atual.',
    fullNameMin: 'Informe seu nome completo.',
    fullNameTwoWords: 'Informe nome e sobrenome.',
    usernameMin: 'Use pelo menos 3 caracteres.',
    usernameMax: 'Máximo de 24 caracteres.',
    usernameFormat: 'Use apenas letras minúsculas, números, ponto ou underline.',
    cpfInvalid: 'Informe um CPF válido.',
    birthInvalid: 'Informe uma data válida (DD/MM/AAAA).',
    birthFuture: 'A data de nascimento não pode ser futura.',
    birthYear: 'Informe um ano de nascimento válido.',
    birthAdult: 'Cadastro exclusivo para maiores de 18 anos.',
    emailInvalid: 'Informe um e-mail válido.',
    phoneInvalid: 'Informe um telefone válido.',
  },
  en: {
    identifierRequired: 'Enter your email or @username.',
    passwordRequired: 'Enter your password.',
    currentPasswordRequired: 'Enter your current password.',
    passwordMin: 'Password must be at least 6 characters.',
    passwordConfirmMismatch: 'Passwords do not match.',
    passwordSameAsCurrent: 'New password must be different from your current one.',
    fullNameMin: 'Please enter your full name.',
    fullNameTwoWords: 'Please enter both first and last name.',
    usernameMin: 'Use at least 3 characters.',
    usernameMax: 'Maximum 24 characters.',
    usernameFormat: 'Use only lowercase letters, numbers, dots, or underscores.',
    cpfInvalid: 'Enter a valid Brazilian CPF.',
    birthInvalid: 'Enter a valid date (DD/MM/YYYY).',
    birthFuture: 'Birth date cannot be in the future.',
    birthYear: 'Enter a valid birth year.',
    birthAdult: 'Registration is strictly for adults (18+).',
    emailInvalid: 'Enter a valid email address.',
    phoneInvalid: 'Enter a valid phone number.',
  },
  es: {
    identifierRequired: 'Ingresa tu correo o @username.',
    passwordRequired: 'Ingresa tu contraseña.',
    currentPasswordRequired: 'Ingresa tu contraseña actual.',
    passwordMin: 'La contraseña debe tener al menos 6 caracteres.',
    passwordConfirmMismatch: 'Las contraseñas no coinciden.',
    passwordSameAsCurrent: 'La nueva contraseña debe ser distinta a la actual.',
    fullNameMin: 'Ingresa tu nombre completo.',
    fullNameTwoWords: 'Ingresa nombre y apellido.',
    usernameMin: 'Usa al menos 3 caracteres.',
    usernameMax: 'Máximo de 24 caracteres.',
    usernameFormat: 'Usa solo letras minúsculas, números, punto o guion bajo.',
    cpfInvalid: 'Ingresa un CPF válido.',
    birthInvalid: 'Ingresa una fecha válida (DD/MM/AAAA).',
    birthFuture: 'La fecha de nacimiento no puede ser futura.',
    birthYear: 'Ingresa un año de nacimiento válido.',
    birthAdult: 'Registro exclusivo para mayores de 18 años.',
    emailInvalid: 'Ingresa un correo electrónico válido.',
    phoneInvalid: 'Ingresa un número de teléfono válido.',
  },
};

export function sanitizeUsernameInput(rawValue = '') {
  return String(rawValue)
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 24);
}

export function formatCpfInput(rawValue = '') {
  const digits = String(rawValue).replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function isValidCpf(rawValue = '') {
  const digits = String(rawValue).replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += Number(digits[i]) * (10 - i);
  }
  let check1 = (sum * 10) % 11;
  if (check1 === 10) check1 = 0;
  if (check1 !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i += 1) {
    sum += Number(digits[i]) * (11 - i);
  }
  let check2 = (sum * 10) % 11;
  if (check2 === 10) check2 = 0;
  return check2 === Number(digits[10]);
}

export function formatBirthDateInput(rawValue = '') {
  const digits = String(rawValue).replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function evaluatePasswordStrength(rawPassword = '') {
  const password = String(rawPassword || '');
  if (!password) return { score: 0, level: 'empty' };
  if (password.length < 6) return { score: 1, level: 'weak' };

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const variety = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  if (variety === 1 && password.length < 10) {
    return { score: 1, level: 'weak' };
  }

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 11) points += 1;
  if (variety >= 2) points += 1;
  if (variety >= 3) points += 1;
  if (variety === 4) points += 1;

  if (points <= 1) return { score: 2, level: 'fair' };
  if (points <= 3) return { score: 3, level: 'good' };
  return { score: 4, level: 'strong' };
}

function createEmailField(locale, msg) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const check = validateEmailAuthenticity(value);
      if (!check.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: locale === 'pt' ? check.message : msg.emailInvalid,
        });
      }
    });
}

function validateBirthDateRule(val, ctx, msg) {
  const parsed = parseBrDate(val);
  if (!parsed) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg.birthInvalid });
    return;
  }
  const age = calculateAgeInRio(parsed);
  if (age === null || age < 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg.birthFuture });
    return;
  }
  if (age > MAX_HUMAN_AGE) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg.birthYear });
    return;
  }
  if (age < MIN_ADULT_AGE) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: msg.birthAdult });
  }
}

export function createLoginSchema(locale = 'pt') {
  const msg = AUTH_VALIDATION_MESSAGES[locale] ?? AUTH_VALIDATION_MESSAGES.pt;

  return z.object({
    identifier: z.string().trim().min(3, msg.identifierRequired),
    password: z.string().min(1, msg.passwordRequired),
  });
}

export function createRegisterSchema(locale = 'pt') {
  const msg = AUTH_VALIDATION_MESSAGES[locale] ?? AUTH_VALIDATION_MESSAGES.pt;

  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(3, msg.fullNameMin)
        .refine((val) => val.split(/\s+/).filter(Boolean).length >= 2, {
          message: msg.fullNameTwoWords,
        }),
      username: z
        .string()
        .trim()
        .transform((val) => val.replace(/^@+/, '').toLowerCase())
        .pipe(
          z
            .string()
            .min(3, msg.usernameMin)
            .max(24, msg.usernameMax)
            .regex(/^[a-z0-9._]+$/, msg.usernameFormat)
        ),
      isForeigner: z.boolean().optional().default(false),
      cpf: z.string().trim().optional().default(''),
      birthDate: z
        .string()
        .trim()
        .superRefine((val, ctx) => validateBirthDateRule(val, ctx, msg)),
      email: createEmailField(locale, msg),
      phoneCountryCode: z.string().trim().default('+55'),
      phone: z.string().trim(),
      password: z.string().min(6, msg.passwordMin),
      confirmPassword: z.string().min(6, msg.passwordMin),
    })
    .superRefine((data, ctx) => {
      if (!data.isForeigner && !isValidCpf(data.cpf)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['cpf'],
          message: msg.cpfInvalid,
        });
      }

      const phoneCheck = validatePhoneWithDdi(data.phoneCountryCode, data.phone);
      if (!phoneCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: locale === 'pt' ? phoneCheck.message : msg.phoneInvalid,
        });
      }

      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmPassword'],
          message: msg.passwordConfirmMismatch,
        });
      }
    });
}

export function createProfileEditSchema(locale = 'pt') {
  const msg = AUTH_VALIDATION_MESSAGES[locale] ?? AUTH_VALIDATION_MESSAGES.pt;

  return z
    .object({
      email: createEmailField(locale, msg),
      phoneCountryCode: z.string().trim().default('+55'),
      phone: z.string().trim(),
    })
    .superRefine((data, ctx) => {
      const phoneCheck = validatePhoneWithDdi(data.phoneCountryCode, data.phone);
      if (!phoneCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: locale === 'pt' ? phoneCheck.message : msg.phoneInvalid,
        });
      }
    });
}

export function createPasswordChangeSchema(locale = 'pt') {
  const msg = AUTH_VALIDATION_MESSAGES[locale] ?? AUTH_VALIDATION_MESSAGES.pt;

  return z
    .object({
      currentPassword: z.string().min(1, msg.currentPasswordRequired),
      newPassword: z.string().min(6, msg.passwordMin),
      confirmNewPassword: z.string().min(6, msg.passwordMin),
    })
    .superRefine((data, ctx) => {
      if (data.newPassword === data.currentPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['newPassword'],
          message: msg.passwordSameAsCurrent,
        });
      }
      if (data.newPassword !== data.confirmNewPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmNewPassword'],
          message: msg.passwordConfirmMismatch,
        });
      }
    });
}

export function createDeleteAccountSchema(locale = 'pt') {
  const msg = AUTH_VALIDATION_MESSAGES[locale] ?? AUTH_VALIDATION_MESSAGES.pt;

  return z.object({
    password: z.string().min(1, msg.currentPasswordRequired),
  });
}
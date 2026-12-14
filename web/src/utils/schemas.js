import { z } from 'zod';
import { validateEmailAuthenticity } from './emailValidator';
import { validatePhoneWithDdi } from './phoneMask';
import { MAX_RESUME_PDF_BYTES } from './pdfValidator';

export const GENERAL_CONTACT_TOPICS = [
  'Dúvidas Gerais',
  'Elogios',
  'Reclamações',
  'Imprensa & Parcerias',
];

export const WORK_WITH_US_AREAS = [
  'Recepção & Atendimento',
  'Bar & Coquetelaria',
  'Limpeza & Manutenção',
  'Segurança & Portaria',
  'Eventos & Marketing',
  'Área Administrativa',
];

const VALIDATION_MESSAGES = {
  pt: {
    fullNameMin: 'Informe seu nome completo.',
    fullNameMax: 'Nome muito longo.',
    emailInvalid: 'Informe um e-mail válido.',
    ddiMin: 'Selecione o DDI.',
    phoneRequired: 'Informe seu telefone.',
    phoneInvalid: 'Informe um telefone válido.',
    generalMessageMin: 'Escreva uma mensagem com pelo menos 12 caracteres.',
    generalMessageMax: 'A mensagem pode ter no máximo 600 caracteres.',
    resumeRequired: 'Anexe seu currículo em formato PDF.',
    resumeInvalid: 'Envie um arquivo PDF válido de até 5 MB.',
    careerMessageMax: 'Resumo limitado a 600 caracteres.',
  },
  en: {
    fullNameMin: 'Please enter your full name.',
    fullNameMax: 'Name is too long.',
    emailInvalid: 'Please enter a valid email address.',
    ddiMin: 'Select a country code.',
    phoneRequired: 'Please enter your phone number.',
    phoneInvalid: 'Please enter a valid phone number.',
    generalMessageMin: 'Please write a message with at least 12 characters.',
    generalMessageMax: 'Message can be at most 600 characters.',
    resumeRequired: 'Please attach your resume in PDF format.',
    resumeInvalid: 'Please upload a valid PDF file up to 5 MB.',
    careerMessageMax: 'Summary is limited to 600 characters.',
  },
  es: {
    fullNameMin: 'Ingresa tu nombre completo.',
    fullNameMax: 'El nombre es demasiado largo.',
    emailInvalid: 'Ingresa un correo electrónico válido.',
    ddiMin: 'Selecciona el código de país.',
    phoneRequired: 'Ingresa tu teléfono.',
    phoneInvalid: 'Ingresa un número de teléfono válido.',
    generalMessageMin: 'Escribe un mensaje con al menos 12 caracteres.',
    generalMessageMax: 'El mensaje puede tener como máximo 600 caracteres.',
    resumeRequired: 'Adjunta tu currículum en formato PDF.',
    resumeInvalid: 'Envía un archivo PDF válido de hasta 5 MB.',
    careerMessageMax: 'El resumen tiene un límite de 600 caracteres.',
  },
};

function createEmailSchema(locale = 'pt') {
  const msg = VALIDATION_MESSAGES[locale] ?? VALIDATION_MESSAGES.pt;

  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const result = validateEmailAuthenticity(value);
      if (!result.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: locale === 'pt' ? result.message : msg.emailInvalid,
        });
      }
    });
}

export const voucherClaimSchema = z.object({
  campaignId: z.string().min(1, 'Selecione um convite disponível.'),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecione uma data válida (AAAA-MM-DD).'),
});

export function createGeneralContactSchema(locale = 'pt') {
  const msg = VALIDATION_MESSAGES[locale] ?? VALIDATION_MESSAGES.pt;

  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(3, msg.fullNameMin)
        .max(100, msg.fullNameMax),
      email: createEmailSchema(locale),
      ddi: z.string().min(2, msg.ddiMin),
      phone: z.string().trim().min(1, msg.phoneRequired),
      topic: z.enum(GENERAL_CONTACT_TOPICS),
      message: z
        .string()
        .trim()
        .min(12, msg.generalMessageMin)
        .max(600, msg.generalMessageMax),
    })
    .superRefine((data, ctx) => {
      const phoneCheck = validatePhoneWithDdi(data.ddi, data.phone);
      if (!phoneCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: locale === 'pt' ? phoneCheck.message : msg.phoneInvalid,
        });
      }
    });
}

export function createWorkWithUsSchema(locale = 'pt') {
  const msg = VALIDATION_MESSAGES[locale] ?? VALIDATION_MESSAGES.pt;

  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(3, msg.fullNameMin)
        .max(100, msg.fullNameMax),
      email: createEmailSchema(locale),
      ddi: z.string().min(2, msg.ddiMin),
      phone: z.string().trim().min(1, msg.phoneRequired),
      area: z.enum(WORK_WITH_US_AREAS),
      resume: z
        .any()
        .refine((val) => val instanceof File, msg.resumeRequired)
        .refine(
          (val) =>
            val instanceof File &&
            val.name.toLowerCase().endsWith('.pdf') &&
            val.size > 0 &&
            val.size <= MAX_RESUME_PDF_BYTES,
          msg.resumeInvalid
        ),
      message: z
        .string()
        .trim()
        .max(600, msg.careerMessageMax)
        .optional()
        .or(z.literal('')),
    })
    .superRefine((data, ctx) => {
      const phoneCheck = validatePhoneWithDdi(data.ddi, data.phone);
      if (!phoneCheck.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['phone'],
          message: locale === 'pt' ? phoneCheck.message : msg.phoneInvalid,
        });
      }
    });
}

export const generalContactSchema = createGeneralContactSchema('pt');
export const workWithUsSchema = createWorkWithUsSchema('pt');
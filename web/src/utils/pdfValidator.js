export const MAX_RESUME_PDF_BYTES = 5 * 1024 * 1024;

const PDF_MAGIC_PREFIX = '%PDF-';
const DANGEROUS_PDF_TOKEN_REGEX =
  /\/(?:JavaScript|JS|Launch|RichMedia|XFA|EmbeddedFile|SubmitForm|ImportData)(?=[\s/<[\]()])/i;

const PDF_VALIDATION_MESSAGES = {
  pt: {
    invalidType: 'Envie apenas arquivos no formato PDF (.pdf).',
    emptyFile: 'O arquivo selecionado está vazio.',
    tooLarge: 'O arquivo excede o limite máximo de 5 MB.',
    corrupted: 'Arquivo PDF inválido ou corrompido.',
    unsafeContent:
      'Este PDF contém scripts ou elementos embutidos não permitidos. Exporte uma versão simples do currículo.',
    readError: 'Não foi possível verificar o arquivo selecionado.',
  },
  en: {
    invalidType: 'Please upload PDF files only (.pdf).',
    emptyFile: 'The selected file is empty.',
    tooLarge: 'File size exceeds the 5 MB limit.',
    corrupted: 'Invalid or corrupted PDF file.',
    unsafeContent:
      'This PDF contains unsupported scripts or embedded objects. Please export a plain resume PDF.',
    readError: 'Could not verify the selected file.',
  },
  es: {
    invalidType: 'Envía únicamente archivos en formato PDF (.pdf).',
    emptyFile: 'El archivo seleccionado está vacío.',
    tooLarge: 'El archivo supera el límite máximo de 5 MB.',
    corrupted: 'Archivo PDF inválido o dañado.',
    unsafeContent:
      'Este PDF contiene scripts o elementos incrustados no permitidos. Exporta una versión simple de tu currículum.',
    readError: 'No se pudo verificar el archivo seleccionado.',
  },
};

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export async function validateResumePdf(file, locale = 'pt') {
  const msg = PDF_VALIDATION_MESSAGES[locale] ?? PDF_VALIDATION_MESSAGES.pt;

  if (!(file instanceof File)) {
    return { valid: false, code: 'INVALID_TYPE', message: msg.invalidType };
  }

  const normalizedName = String(file.name || '').trim().toLowerCase();
  const hasPdfExtension = normalizedName.endsWith('.pdf');
  const hasValidMime =
    file.type === '' || file.type === 'application/pdf';

  if (!hasPdfExtension || !hasValidMime) {
    return { valid: false, code: 'INVALID_TYPE', message: msg.invalidType };
  }

  if (file.size <= 0) {
    return { valid: false, code: 'EMPTY_FILE', message: msg.emptyFile };
  }

  if (file.size > MAX_RESUME_PDF_BYTES) {
    return { valid: false, code: 'TOO_LARGE', message: msg.tooLarge };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    if (bytes.length < 16) {
      return { valid: false, code: 'CORRUPTED', message: msg.corrupted };
    }

    const decoder = new TextDecoder('latin1');
    const header = decoder.decode(bytes.subarray(0, 16));
    if (!header.startsWith(PDF_MAGIC_PREFIX)) {
      return { valid: false, code: 'CORRUPTED', message: msg.corrupted };
    }

    const tailStart = Math.max(0, bytes.length - 2048);
    const tail = decoder.decode(bytes.subarray(tailStart));
    if (!tail.includes('%%EOF')) {
      return { valid: false, code: 'CORRUPTED', message: msg.corrupted };
    }

    const rawText = decoder.decode(bytes);
    if (DANGEROUS_PDF_TOKEN_REGEX.test(rawText)) {
      return { valid: false, code: 'UNSAFE_CONTENT', message: msg.unsafeContent };
    }

    return { valid: true };
  } catch {
    return { valid: false, code: 'READ_ERROR', message: msg.readError };
  }
}
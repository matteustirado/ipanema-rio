export const MAX_AVATAR_RAW_BYTES = 8 * 1024 * 1024;
export const AVATAR_OUTPUT_SIZE = 256;

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const AVATAR_ERROR_MESSAGES = {
  pt: {
    invalidType: 'Envie apenas imagens JPG, PNG ou WebP.',
    emptyFile: 'O arquivo selecionado está vazio.',
    tooLarge: 'A imagem deve ter no máximo 8 MB.',
    corrupted: 'Arquivo de imagem inválido ou incompatível.',
    readError: 'Não foi possível ler a imagem selecionada.',
  },
  en: {
    invalidType: 'Please upload JPG, PNG, or WebP images only.',
    emptyFile: 'The selected file is empty.',
    tooLarge: 'Image must be 8 MB or smaller.',
    corrupted: 'Invalid or unsupported image file.',
    readError: 'Could not read the selected image.',
  },
  es: {
    invalidType: 'Envía únicamente imágenes JPG, PNG o WebP.',
    emptyFile: 'El archivo seleccionado está vacío.',
    tooLarge: 'La imagen debe pesar como máximo 8 MB.',
    corrupted: 'Archivo de imagen inválido o incompatible.',
    readError: 'No se pudo leer la imagen seleccionada.',
  },
};

function detectImageSignature(bytes) {
  if (bytes.length < 12) return null;

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (isJpeg) return 'image/jpeg';

  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  if (isPng) return 'image/png';

  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;
  if (isWebp) return 'image/webp';

  return null;
}

export async function validateAvatarFile(file, locale = 'pt') {
  const msg = AVATAR_ERROR_MESSAGES[locale] ?? AVATAR_ERROR_MESSAGES.pt;

  if (!(file instanceof File)) {
    return { valid: false, message: msg.invalidType };
  }

  const lowerName = String(file.name || '').trim().toLowerCase();
  const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasAllowedMime = file.type === '' || ALLOWED_MIME_TYPES.has(file.type);

  if (!hasAllowedExt || !hasAllowedMime) {
    return { valid: false, message: msg.invalidType };
  }

  if (file.size <= 0) {
    return { valid: false, message: msg.emptyFile };
  }

  if (file.size > MAX_AVATAR_RAW_BYTES) {
    return { valid: false, message: msg.tooLarge };
  }

  try {
    const headerBuffer = await file.slice(0, 16).arrayBuffer();
    const signature = detectImageSignature(new Uint8Array(headerBuffer));

    if (!signature) {
      return { valid: false, message: msg.corrupted };
    }

    return { valid: true, detectedMime: signature };
  } catch {
    return { valid: false, message: msg.readError };
  }
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function exportCroppedAvatarBlob({
  imageElement,
  viewportSize,
  baseScale,
  zoom,
  offsetX,
  offsetY,
  outputSize = AVATAR_OUTPUT_SIZE,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  const totalScale = baseScale * zoom;
  const srcSize = viewportSize / totalScale;
  const centerX = imageElement.naturalWidth / 2 - offsetX / totalScale;
  const centerY = imageElement.naturalHeight / 2 - offsetY / totalScale;

  const sx = Math.max(
    0,
    Math.min(imageElement.naturalWidth - srcSize, centerX - srcSize / 2)
  );
  const sy = Math.max(
    0,
    Math.min(imageElement.naturalHeight - srcSize, centerY - srcSize / 2)
  );

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#050C09';
  ctx.fillRect(0, 0, outputSize, outputSize);
  ctx.drawImage(
    imageElement,
    sx,
    sy,
    srcSize,
    srcSize,
    0,
    0,
    outputSize,
    outputSize
  );

  const webpBlob = await canvasToBlob(canvas, 'image/webp', 0.78);
  if (webpBlob && webpBlob.type === 'image/webp') {
    return { blob: webpBlob, filename: 'avatar.webp' };
  }

  const jpegBlob = await canvasToBlob(canvas, 'image/jpeg', 0.8);
  if (jpegBlob) {
    return { blob: jpegBlob, filename: 'avatar.jpg' };
  }

  throw new Error('ENCODE_FAILED');
}
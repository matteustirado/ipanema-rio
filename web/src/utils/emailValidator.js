const STRICT_EMAIL_REGEX =
  /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  'dispostable.com',
  'fakeinbox.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamailblock.com',
  'maildrop.cc',
  'mailinator.com',
  'mohmal.com',
  'sharklasers.com',
  'temp-mail.org',
  'tempmail.com',
  'tempmail.net',
  'trashmail.com',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
]);

const BLOCKED_TEST_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'invalid.com',
  'localhost',
  'test.com',
  'teste.com',
  'teste.com.br',
]);

const DOMAIN_TYPO_SUGGESTIONS = {
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.com.br': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'yaho.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'icoud.com': 'icloud.com',
  'iclould.com': 'icloud.com',
  'uol.com.b': 'uol.com.br',
  'bol.com.b': 'bol.com.br',
};

export function validateEmailAuthenticity(rawEmail) {
  const email = String(rawEmail ?? '').trim().toLowerCase();

  if (!email) {
    return { valid: false, message: 'Informe seu e-mail.' };
  }

  if (email.length > 254 || email.includes('..') || !STRICT_EMAIL_REGEX.test(email)) {
    return { valid: false, message: 'Formato de e-mail inválido.' };
  }

  const [, domain] = email.split('@');

  if (BLOCKED_TEST_DOMAINS.has(domain)) {
    return { valid: false, message: 'Informe um endereço de e-mail real.' };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      message: 'E-mails temporários não são aceitos. Use seu e-mail principal.',
    };
  }

  if (DOMAIN_TYPO_SUGGESTIONS[domain]) {
    return {
      valid: false,
      message: `Verifique o domínio digitado. Você quis dizer @${DOMAIN_TYPO_SUGGESTIONS[domain]}?`,
    };
  }

  return { valid: true };
}
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');

export const isValidPhone = (phone) => /^[+]?[\d\s-]{8,16}$/.test(phone || '');

export const isRequired = (val) => Boolean(String(val || '').trim());

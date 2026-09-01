export function formatIndianPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);

  if (digits.length <= 5) {
    return digits;
  }

  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

export function toDisplayPhoneNumber(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, '').slice(-10);
  return `+91 ${formatIndianPhoneNumber(digits)}`;
}

export function isValidIndianPhoneNumber(phoneNumber: string): boolean {
  return /^[6-9]\d{9}$/.test(phoneNumber.replace(/\D/g, ''));
}

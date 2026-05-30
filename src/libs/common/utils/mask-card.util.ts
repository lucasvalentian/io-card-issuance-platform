export const maskCardNumber = (cardNumber: string): string => {
  if (!cardNumber) return '';

  const length = cardNumber.length;

  if (length < 8) {
    return cardNumber;
  }

  const visibleStart = 4;
  const visibleEnd = 4;

  const start = cardNumber.slice(0, visibleStart);
  const end = cardNumber.slice(length - visibleEnd);

  const maskedSection = '*'.repeat(length - visibleStart - visibleEnd);

  return `${start}${maskedSection}${end}`;
};
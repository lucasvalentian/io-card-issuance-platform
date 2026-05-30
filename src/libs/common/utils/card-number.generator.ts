export const generateCardNumber = (): string => {

  const prefix = '4';

  const length = 16;

  let cardNumber = prefix;

  while (cardNumber.length < length) {

    cardNumber += Math.floor(
      Math.random() * 10,
    );
  }

  return cardNumber;
};
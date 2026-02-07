export function calcDeliveryFee(subtotal: number) {
  // MVP правило: бесплатно от 7000 ₽
  return subtotal >= 7000 ? 0 : 490;
}

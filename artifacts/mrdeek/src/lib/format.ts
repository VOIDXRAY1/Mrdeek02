export const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-LB', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(price) + ' LL';
};

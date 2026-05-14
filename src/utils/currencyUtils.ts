/**
 * Centralized currency utility for Pasee POS
 */

export const formatCurrency = (
  amount: number,
  currencySymbol: string = '₹',
  locale: string = 'en-IN'
): string => {
  // We use Intl.NumberFormat for locale-aware number grouping (e.g. 1,00,000 for INR)
  // But we manually prepend the symbol if it's not handled perfectly by the locale
  // or if the user wants a specific symbol that might not match the locale (e.g. $ for en-IN)
  
  try {
    const formattedNumber = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

    // Common convention for POS: [Symbol][Space?][Value]
    // For INR, it's usually ₹250.00
    // For USD, it's usually $250.00
    return `${currencySymbol}${formattedNumber}`;
  } catch (error) {
    console.error('Error formatting currency:', error);
    return `${currencySymbol}${amount.toFixed(2)}`;
  }
};

export function calculateItemizedTaxes(subtotal: number, taxes: { label: string; rate: number }[]) {
  return taxes.map(tax => ({
    label: tax.label,
    rate: tax.rate,
    amount: Math.round(subtotal * (tax.rate / 100) * 100) / 100
  }));
}

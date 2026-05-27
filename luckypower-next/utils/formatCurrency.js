/**
 * Format currency to Indonesian Rupiah format with thousand separators
 * @param {number} value - The amount to format
 * @returns {string} - Formatted currency string
 */
export function formatCurrency(value) {
  if (!value && value !== 0) return '0';
  return Math.round(value).toLocaleString('id-ID');
}

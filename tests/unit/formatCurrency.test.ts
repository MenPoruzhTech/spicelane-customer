import { formatCurrency } from '@/utils/formatCurrency';

describe('formatCurrency', () => {
  it('should format INR currency correctly', () => {
    const result = formatCurrency(500);
    expect(result).toContain('500');
    expect(result).toContain('₹');
  });
});

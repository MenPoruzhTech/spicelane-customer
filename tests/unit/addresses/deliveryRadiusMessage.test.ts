import { formatOutsideRadiusMessage } from '@/features/addresses/utils/deliveryRadiusMessage';

describe('formatOutsideRadiusMessage', () => {
  it('includes server max km when provided', () => {
    expect(formatOutsideRadiusMessage(15)).toContain('15 km');
  });

  it('does not invent a distance when max unknown', () => {
    const msg = formatOutsideRadiusMessage(null);
    expect(msg).not.toMatch(/\d+\s*km/);
    expect(msg.toLowerCase()).toContain('outside');
  });
});

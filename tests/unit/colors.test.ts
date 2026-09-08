import { colors } from '@/design-system/colors';

describe('Design System - Colors', () => {
  it('should use SpicyLane brand primary color', () => {
    expect(colors.primary).toBe('#E31E24');
  });

  it('should use SpicyLane brand secondary color', () => {
    expect(colors.secondary).toBe('#008A3E');
  });

  it('should use SpicyLane brand tertiary color', () => {
    expect(colors.tertiary).toBe('#1B1C19');
  });

  it('should use SpicyLane brand neutral color', () => {
    expect(colors.textSecondary).toBe('#8C716E');
  });
});

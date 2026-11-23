/** Shared outside-radius copy. Never invent a max km. */
export function formatOutsideRadiusMessage(maxKm?: number | null): string {
  if (maxKm != null && Number.isFinite(maxKm) && maxKm > 0) {
    return (
      `Sorry for the inconvenience. Your location is not within the delivery radius ` +
      `(${maxKm} km). Please choose an address within the radius or contact admin.`
    );
  }
  return 'This address is outside our delivery area. Choose another address.';
}

/** Client-only extras for cart lines (server cart has no notes / addon labels). */

export interface CartLineExtras {
  specialInstructions?: string;
  addonLabels?: string[];
}

const extrasByKey = new Map<string, CartLineExtras>();

export function cartLineFingerprint(
  menuItemId: string,
  variantId: string | null | undefined,
  addonIds: string[] | undefined,
): string {
  const variant = variantId && variantId.length > 0 ? variantId : '_';
  const addons = [...(addonIds ?? [])].sort().join(',');
  return `${menuItemId}|${variant}|${addons}`;
}

export function setCartLineExtras(
  fingerprint: string,
  extras: CartLineExtras,
): void {
  const specialInstructions = extras.specialInstructions?.trim();
  const addonLabels = extras.addonLabels?.filter(Boolean);
  if (!specialInstructions && (!addonLabels || addonLabels.length === 0)) {
    extrasByKey.delete(fingerprint);
    return;
  }
  extrasByKey.set(fingerprint, {
    specialInstructions: specialInstructions || undefined,
    addonLabels:
      addonLabels && addonLabels.length > 0 ? addonLabels : undefined,
  });
}

export function getCartLineExtras(
  fingerprint: string,
): CartLineExtras | undefined {
  return extrasByKey.get(fingerprint);
}

export function clearCartLineExtras(): void {
  extrasByKey.clear();
}

export function buildOrderSpecialInstructions(
  cartLevel: string,
  lines: Array<{ name: string; specialInstructions?: string }>,
): string | undefined {
  const parts: string[] = [];
  const cartNote = cartLevel.trim();
  if (cartNote) {
    parts.push(cartNote);
  }
  for (const line of lines) {
    const note = line.specialInstructions?.trim();
    if (note) {
      parts.push(`${line.name}: ${note}`);
    }
  }
  const combined = parts.join('\n');
  return combined.length > 0 ? combined : undefined;
}

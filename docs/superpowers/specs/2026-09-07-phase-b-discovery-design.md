# Phase B — Single-Restaurant Discovery API Integration

**Status:** Approved  
**Date:** 2026-09-07  
**Product:** SpicyLane Customer App  
**Rules:** `SPICYLANE_RULES.md`  
**Depends on:** Phase A (auth + apiClient)

---

## 1. Context

The customer app UI is **dish-first for a single restaurant** (not a multi-restaurant marketplace). Phase B wires Home, Search, Food Detail, and Offers to live APIs scoped by a configured `RESTAURANT_ID`.

## 2. Goals

1. Add `RESTAURANT_ID` to environment config (UUID or `RST-…`).
2. Wire discovery through Screen → Hook → Service → `apiClient`.
3. Map server menu items / categories / offers into existing UI models.
4. Handle Loading / Empty / Error / Retry on network screens.
5. Keep cart local (Phase C).

## 3. Non-goals

- Restaurant list / picker screens
- Server cart / checkout / orders
- GPS / location permission
- Favourites API
- React Query / Zustand

## 4. Config

```text
RESTAURANT_ID=RST-...   # or UUID
```

Required in development. All catalog requests must include this restaurant scope where the API supports `restaurantId`.

## 5. APIs

| Surface | Calls |
|---------|--------|
| Home | `GET /customer/v1/menu-items?restaurantId=` + `GET /categories` and/or restaurant categories; optional `GET /home`, `/offers`, `/banners` |
| Search | `GET /customer/v1/search?q=&restaurantId=` (use menuItems; ignore other restaurants) |
| Food detail | `GET /customer/v1/menu-items/:id` |
| Offers | `GET /customer/v1/offers` |

Auth: Bearer (already from Phase A).

## 6. Mapping

- `menuItem.id` → dish `id` (nav `dishId`)
- `isVeg` → `diet: 'veg' | 'nonveg'`
- `price` (string/number) → `number`
- `imageUrl` → `{ uri }` with local placeholder fallback
- variants → portions (`price` absolute or relative as needed for UI)
- addons → addon options
- categories → cuisine chips when available

## 7. State

Per-feature async hooks; no duplicate conflicting caches. Cart remains `CartContext` until Phase C.

## 8. Definition of done

- [x] `RESTAURANT_ID` in env + types
- [x] Home / Search / FoodDetail / Offers use live APIs
- [x] UI states handled
- [x] Typecheck + relevant tests
- [x] No restaurant listing screens added

**Implemented:** 2026-09-07 — single-restaurant dish-first discovery.

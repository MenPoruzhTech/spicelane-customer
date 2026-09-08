# Phase C — Addresses, Server Cart & Checkout

**Status:** Approved  
**Date:** 2026-09-07  
**Depends on:** Phase A (auth), Phase B (catalog / menuItem ids)

## Goals

1. Wire addresses CRUD + default; cart selects `addressId`.
2. Server cart is source of truth (`/cart*`); map menuItemId/variantId/addonIds.
3. Checkout: payment-methods → preview → POST /orders (+ Idempotency-Key) → payment if UPI.
4. Display server pricing only for payable totals.
5. Screen → Hook → Service → apiClient; Loading/Error/Retry.

## Non-goals

Live order tracking/history, Socket.IO, invoice/review, native UPI SDK (open gateway URL if returned).

## Done when

- [x] Addresses + cart + place order work against live API; client does not invent pay totals.

**Implemented:** 2026-09-07

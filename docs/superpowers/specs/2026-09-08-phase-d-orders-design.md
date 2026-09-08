# Phase D — Orders History, Detail & Tracking

**Status:** In progress  
**Date:** 2026-09-08  
**Depends on:** Phase A (auth), Phase C (checkout creates real `orderId` / `orderNumber`)

## Goals

1. Wire Orders tab to `GET /customer/v1/orders` (active + past).
2. Wire Track / View details to `GET /orders/:id` + timeline (polling on focus; no Socket.IO yet).
3. Cancel via `POST /orders/:id/cancel`; reorder via `POST /orders/:id/reorder` then refresh cart.
4. Screen → Hook → Service → `apiClient`; Loading / Empty / Error / Retry.

## Non-goals

Socket.IO live location, invoice PDF, reviews UI, native UPI SDK.

## Done when

- [x] Orders tab shows server orders for the logged-in customer
- [x] Track Order / View Details opens live status timeline
- [x] Cancel and Reorder call live APIs

**Implemented:** 2026-09-08

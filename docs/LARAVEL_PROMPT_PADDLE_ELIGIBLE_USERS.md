# Laravel Backend: “Eligible for paddle purchase” API

**Status: Implemented.** Backend exposes `GET .../paddles/eligible-for-purchase`; frontend uses it for the **شراء مضرب (Buy Paddle)** “المشارك” dropdown.

---

## Context

In the admin panel, when an admin opens **شراء مضرب** and selects a participant in the **المشارك** dropdown:

- **Must appear:** Only users who have **no** `auction_paddle_subscription` record at all for this `group_auction_id` (i.e. they have never had a paddle, or we treat them as eligible for a new one).
- **Must not appear:**
  - Users who have a paddle with `active = true`.
  - Users who have a paddle with `active = false` (e.g. expired or inactive subscription).

So the dropdown should list only users who are **eligible to be assigned a new paddle** for this group auction.

---

## Frontend API usage

The React admin uses **only** the eligible-for-purchase endpoint for the المشارك dropdown:

- **`GET /admin/group-auctions/{group_auction_id}/paddles/eligible-for-purchase?per_page=100`**  
  Optional query: `search` (matches unique_id, name, phone). Response: cursor-paginated list of users with no paddle for this group.

---

## What we need from Laravel

Choose **one** of the two options below.

### Option A (recommended): New endpoint “eligible for paddle”

Add a dedicated endpoint that returns **only users who have no paddle subscription** for this group auction:

- **Endpoint:**  
  `GET /admin/group-auctions/{group_auction_id}/paddles/eligible-for-purchase`  
  (or a name you prefer, e.g. `no-paddle` / `without-any-paddle`)

- **Logic:**  
  Return users (e.g. from your `User` or participants list for this group auction) who do **not** have any row in `auction_paddle_subscriptions` (or equivalent) for this `group_auction_id`, regardless of `active` (so both `active = 0` and `active = 1` mean “has a paddle” and must be excluded).

- **Response shape (same as current `without-active` so the frontend can switch easily):**

```json
{
  "data": {
    "data": [
      {
        "id": "user-uuid",
        "unique_id": "USR0001",
        "name": "User Name",
        "stable_name": "",
        "phone": "+966...",
        "available_balance": 0
      }
    ]
  }
}
```

- **Pagination:**  
  Support `per_page` (and cursor/page if you already use it) so we can load enough users in the dropdown.

Once this exists, the frontend will call only this endpoint for the **المشارك** dropdown and stop mixing `without-active` and `with-active`.

---

### Option B: Clarify and fix existing endpoints

If you prefer not to add a new route, then:

1. **`/paddles/without-active`**  
   Must return **only** users who have **no** `auction_paddle_subscription` row for this group auction (no row at all, not “row with active=0”).  
   So: exclude anyone who has any subscription (active or inactive) for this group.

2. **`/paddles/with-active`**  
   Must return all users who have **any** paddle subscription for this group (both `active = 1` and `active = 0`).  
   The frontend uses this to exclude those users from the dropdown when using `without-active`; if this list is incomplete (e.g. only active), we still get wrong results.

So the contract should be:

- **without-active:** users with **zero** subscription rows for this group.
- **with-active:** users with **at least one** subscription row for this group (any `active` value).

---

## Summary for Laravel

- **Goal:** In the Buy Paddle modal, the “المشارك” dropdown must list only users who have **no** paddle for this group auction (no `auction_paddle_subscription` for this `group_auction_id`).
- **Preferred:** Implement **Option A** (`/paddles/eligible-for-purchase` or similar) that returns only those users, with the response shape above.
- **Alternative:** Implement **Option B** so `without-active` = no subscription at all, and `with-active` = any subscription (active or inactive).

After the backend change, the React app can be updated to use the new endpoint (Option A) or will work as-is with the corrected behavior (Option B).

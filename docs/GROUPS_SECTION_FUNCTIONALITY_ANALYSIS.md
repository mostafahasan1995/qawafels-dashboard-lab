# Groups Section – Functionality Analysis for Next.js Client

This document describes the **functionality only** (no design) of the auction groups section shown in the admin interface, so you can replicate it in a Next.js client app.

---

## 1. Days Tab

### Purpose
Filter auction groups by day number (اليوم 1, اليوم 2, اليوم 3, etc.).

### Data Source
- **`max_allowed_day`** comes from the group auction details API: `GET /admin/group-auctions/{id}`
- Response includes `max_allowed_day` (number of days for this auction)

### Logic
1. **Tab count**: `daysCount = Math.max(0, Number(max_allowed_day) || 1)`
2. **Tab labels**: `Array.from({ length: daysCount }, (_, i) => i + 1)` → `[1, 2, 3, ...]`
3. **Active tab**: Local state `step` (1-based day number)
4. **On tab click**: `setStep(item)` where `item` is the day number
5. **Pass to table**: `day={String(step)}` (e.g. `"1"`, `"2"`, `"3"`)

### API Usage
- Group auction details: `GET /admin/group-auctions/{id}` → `data.max_allowed_day`
- Groups list uses `day_number` as query param (see §2)

---

## 2. Groups Table – Laravel API & Columns

### API Endpoint
```
GET /admin/auction-groups/group-auctions/{group_auction_id}?per_page=10&cursor=&day_number=&status=&search=
```

### Query Parameters
| Param       | Type   | Description                                      |
|------------|--------|--------------------------------------------------|
| `per_page` | string | Page size (e.g. `"10"`)                          |
| `cursor`   | string | Cursor for infinite scroll pagination            |
| `day_number` | string | Active day tab (e.g. `"1"`, `"2"`)            |
| `status`   | string | Optional: `pending`, `withdrawn`, `sold`, `unsold` |
| `search`   | string | Optional: search term (debounced ~800ms)         |

### Response Shape
```ts
{
  data: Group[];
  meta: Meta;  // pagination meta (cursor, hasMore, etc.)
}
```

### Group Type (Laravel columns)
```ts
interface Group {
  id: string;
  first_single_auction_id: string;
  owner: { name: string; phone: string; country?: string; state?: string };
  animal_type: "camel" | "horse";
  animal: {
    unique_id: string;
    name: string;
    father_name: string;
    mother_name: string;
    mother_father_name: string;
    date_of_birth: string;
    breed: string;
  };
  name: string;
  day_order: string;
  group_order: string;
  starting_price: string;
  market_entry_price: string;
  last_price?: string;           // Updated by socket when auction closes
  winner_user?: { id: string; name: string; phone?: string } | null;
  winning_bid?: { id: string; amount: string; status: string; source: string } | null;
  status: "accepted" | "rejected" | "withdrawn" | "sold" | "pending" | "not_sold";
  single_auctions_count: string;
  main_image: { url?: string };
}
```

### Table Columns (Functionality)

| Column Key        | Header (Arabic) | Data Source | Notes |
|-------------------|-----------------|-------------|-------|
| `group_order`     | #               | `group_order` | Display index |
| `animal.name`     | الخيل          | `animal.name`, `animal.father_name`, `animal.mother_name`, `animal.date_of_birth`, `animal.breed` | Horse name, sire, dam, age (from `date_of_birth`), breed |
| `owner_name`      | مالك الخيل     | `owner.name`, `owner.phone` | Only for `type === "public"` |
| `winner_user`     | الرابح         | `winner_user.name`, `winner_user.phone` | From API or socket `auction_group:closed` |
| `starting_price` / `last_price` | آخر سعر | `winning_bid.amount` else `last_price` else `starting_price` | Socket updates `last_price` |
| `status`          | الحالة         | `status` | Display: `live` when row is active auction, else `upcoming` for `pending`, else raw status |
| `actions`         | العمليات       | — | Settings/operations per row |

### Age Calculation
- From `animal.date_of_birth`:
  - `age = today.getFullYear() - birth.getFullYear()` (years)
  - Fallback: `t("horseGroup.undefiend")` if invalid or future date

### Status Filter
- Dropdown: `all`, `pending`, `withdrawn`, `sold`, `unsold`
- Sent as `status` query param when not `all`
- On change: reset `cursor`, clear data, refetch

### Search
- Input value debounced (~800ms)
- Sent as `search` query param
- On change: reset `cursor`, clear data, refetch

### Pagination
- Cursor-based infinite scroll
- `cursor` from `meta.next_cursor` or similar
- On load more: append `cursor` to params, merge new items into existing list (no duplicates by `id`)

### Reset on Filter Change
When `day`, `status`, or `debouncedSearch` changes:
- `setData([])`, `setInitialData([])`, `setCursor("")`
- Next fetch uses empty cursor → first page

---

## 3. Socket Updates

### Connection
- **Namespace**: Yearly auction socket
- **Join rooms**: `group_auction` (by `groupAuctionId`), `auction_group` (by `auctionGroupId` when live)
- **Auth**: Token (e.g. from localStorage) for authenticated connection

### Events Used by Groups Table

| Event                   | Purpose |
|------------------------|---------|
| `auction_group:started` | New auction group goes live; `auctionGroupId` becomes active |
| `auction_group:state`   | Live state (price, timer, etc.); used for “live” status badge |
| `auction_group:closed`  | Auction ended; update `last_price`, `status`, `winner_user` for that row |

### `auction_group:closed` Payload
```ts
{
  auctionGroupId?: string;      // or auction_group_id
  finalPrice?: number;
  winnerId?: string | null;
  reason?: string;
  highestBidder?: { id; name; phone };
  winnerUser?: { id; name; phone };  // or winner_user
}
```

### Table Updates on `auction_group:closed`
1. **Match row**: `item.id === closedAuctionGroupId`
2. **`last_price`**: `String(finalPrice)`
3. **`status`**:
   - `winnerId` and `finalPrice > 0` → `"sold"`
   - `reason` contains `"withdraw"` → `"withdrawn"`
   - Else → `"not_sold"`
4. **`winner_user`**: From `winnerUser` / `winner_user` / `highestBidder` (id, name, phone)
5. Apply to both visible `data` and `initialData` (for sort/reset)

### Active Auction Group
- `activeAuctionGroupId` from socket (current live auction)
- For that row only: show status `"live"` instead of `"pending"` (displayed as `"upcoming"`)

---

## 4. Operations (الإعدادات)

### Per-Row Actions
- **View details**: Link to single auction (horse vs camel URLs differ)
- **Edit** (if `canEdit`): Edit group details
- **Delete** (horse only): Delete single auction

### URL Patterns
- Horse details: `/group-auctions/single-auctions/{type}/{first_single_auction_id}`
- Camel details: `/group-auctions/{groupId}/single-auctions/{group.id}`

### Permissions
- `canEdit`: Typically when `auction_state === "upcoming"`

---

## 5. Client-Specific Considerations for Next.js

### For a Client (Non-Admin) App
1. **API base**: Use client-facing endpoints (e.g. `/api/` or `/client/`) instead of `/admin/`
2. **Auth**: Client token/session
3. **Operations**: Likely no edit/delete; only view details and possibly bid
4. **Columns**: May hide owner/winner or show different fields per role

### State Management
- **Days**: `useState` for active day
- **Groups**: `useQuery` (React Query) with `["groups", groupId, day, cursor, status, debouncedSearch]`
- **Socket**: Custom hook that joins rooms, listens to events, and updates local state via callbacks

### Data Flow Summary
```
Group Auction Details API → max_allowed_day → Days tabs
                    ↓
Groups API (day_number, status, search, cursor) → Table rows
                    ↓
Socket (auction_group:closed) → Update last_price, status, winner_user in place
```

---

## 6. Quick Reference

| Feature        | Source | Key Params/Fields |
|----------------|--------|-------------------|
| Days count     | `GET /admin/group-auctions/{id}` | `max_allowed_day` |
| Groups list    | `GET /admin/auction-groups/group-auctions/{id}` | `day_number`, `status`, `search`, `cursor`, `per_page` |
| Real-time      | Socket `auction_group:closed` | `auctionGroupId`, `finalPrice`, `winnerUser`, `reason` |
| Last price     | `winning_bid.amount` > `last_price` > `starting_price` |
| Winner         | `winner_user` from API or socket |
| Status display | `live` if active, else `upcoming` for pending, else raw status |

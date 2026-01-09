# Dealer Listing Publish Flow - Implementation Spec

## Overview
This document describes the authoritative dealer listing publish flow for the Carly Dealer application.

## Database Schema Contract

### dealership_profiles (Source of Truth for Location)
```sql
- city (TEXT)
- province (TEXT)
- latitude (NUMERIC)
- longitude (NUMERIC)
```

### listings (Dealer Location Snapshot Columns)
```sql
- dealer_city (TEXT)          -- Snapshot from dealership_profiles.city
- dealer_province (TEXT)       -- Snapshot from dealership_profiles.province
- dealer_latitude (NUMERIC)    -- Snapshot from dealership_profiles.latitude
- dealer_longitude (NUMERIC)   -- Snapshot from dealership_profiles.longitude
```

**❌ INVALID:** listings does NOT have `city`, `province`, or generic `postal_code` columns

## Dealer Listing Invariants

For any listing with `seller_type = 'dealer'`:

1. **dealer_id MUST equal dealership_id** (set at creation, never NULL)
2. **owner_user_id MUST be NULL** (dealer listings have no individual owner)
3. **Location is NEVER user-entered** (always snapshotted from dealership_profiles)

## Publish Flow Steps

### 1. Client-Side Pre-Validation (`listing-actions-dropdown.tsx`)

Before calling publish, validate:
- `exterior_color` NOT NULL
- `interior_color` NOT NULL
- `doors > 0`
- `seats > 0`
- `price > 0`
- `drivetrain` NOT NULL
- `transmission` NOT NULL

If any field missing → Block publish with field-level error message

### 2. Server-Side Validation (`can_publish_listing` RPC)

Validates:
- `seller_type = 'dealer'` → requires `dealership_id` NOT NULL
- `dealer_id` NOT NULL
- Dealership profile `is_complete = true`
- VIN OR (Year + Make + Model) exists
- All required fields from step 1

Returns: `{ can_publish: boolean, error_message: text }`

### 3. Location Snapshot Write (`transitionListingStatus` in `publish-listing.ts`)

**CRITICAL:** This happens BEFORE status transition

```typescript
// 1. Validate dealer_id exists
if (!listing.dealer_id) {
  return { success: false, error: "Cannot publish without dealer_id" };
}

// 2. Fetch dealership location
const { data: profile } = await supabase
  .from("dealership_profiles")
  .select("city, province, latitude, longitude")
  .eq("dealership_id", listing.dealership_id)
  .single();

// 3. Validate location complete
if (!profile.city || !profile.province) {
  return { success: false, error: "Dealership location incomplete" };
}

// 4. Write location snapshot to listings
await supabase
  .from("listings")
  .update({
    dealer_city: profile.city,
    dealer_province: profile.province,
    dealer_latitude: profile.latitude,
    dealer_longitude: profile.longitude,
  })
  .eq("id", listing_id);
```

### 4. Status Transition (`transition_listing_status` RPC)

**Function Properties:**
- `SECURITY DEFINER` (bypasses RLS)
- `SET search_path = public`

**Logic:**
```sql
1. Validate dealer_id NOT NULL
2. Validate dealer_id = dealership_id
3. Validate dealer_city and dealer_province exist (snapshot validation)
4. UPDATE listings SET
     status = 'active',
     published_at = NOW(),
     updated_at = NOW()
   WHERE id = listing_id
5. Log success with dealer_city/dealer_province
```

**Does NOT:**
- Re-fetch dealership location
- Write location fields (already written by client)
- Modify dealer_id (already set at creation)

## Error Handling

### Missing dealer_id
```
Error: "Cannot publish dealer listing without dealer_id. This is a data integrity error."
Block: STOP, do not proceed
```

### Missing dealership_id
```
Error: "Cannot publish dealer listing without dealership_id"
Block: STOP, do not proceed
```

### Dealership profile not found
```
Error: "Dealership profile not found. Cannot publish without dealer location."
Block: STOP, do not proceed
```

### Dealership location incomplete
```
Error: "Dealership location incomplete. Please complete dealership profile first."
Block: STOP, do not proceed
```

### Location snapshot write fails
```
Error: "Failed to write dealer location snapshot"
Log: Full UPDATE payload with dealer_city, dealer_province, dealer_latitude, dealer_longitude
Block: STOP, do not proceed
```

### Location snapshot missing at status transition
```
Error: "Dealer location snapshot missing. Cannot publish without dealer_city and dealer_province."
Block: STOP, rollback
```

## Success Logging

Each step logs:

**Pre-transition:**
```
"Pre-transition listing state: { listing_id, seller_type, dealer_id, dealership_id, ... }"
```

**Location snapshot:**
```
"Dealer location snapshot written: { listing_id, dealer_city, dealer_province }"
```

**Status transition:**
```
"Published listing <id> with dealer_city=<city>, dealer_province=<province>"
```

## Prohibited Actions

**❌ NEVER:**
- Write `city`, `province`, or generic location to listings
- Auto-fix missing `dealer_id` (must be set at creation)
- Guess or infer dealer ownership
- Reference consumer logic or columns
- Allow publish without location snapshot

## File Locations

- **Client validation:** `src/components/inventory/listing-actions-dropdown.tsx`
- **Publish logic:** `src/lib/inventory/publish-listing.ts`
- **Create listing:** `src/lib/inventory/create-listing.ts`
- **RPC validation:** `supabase/migrations/20260109062000_fix_dealer_publish_validation.sql`
- **RPC transition:** `supabase/migrations/20260109070000_simplify_transition_function.sql`

## Testing Checklist

- [ ] Create dealer listing → `dealer_id` set automatically
- [ ] Complete dealership profile → `city`, `province` populated
- [ ] Attempt publish with missing fields → Clear field-level errors
- [ ] Publish complete listing → Status changes to `active`
- [ ] Verify `dealer_city`/`dealer_province` populated in listings table
- [ ] Verify `published_at` timestamp set
- [ ] Verify no 400 errors in console
- [ ] Verify location displayed correctly in marketplace

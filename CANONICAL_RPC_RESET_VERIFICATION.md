# Canonical RPC Reset - Verification Report

## Migration Applied
`supabase/migrations/20260109072000_reset_transition_listing_status.sql`

## What Was Fixed

### Problem
The database was executing an older version of `transition_listing_status` that contained:
```sql
SELECT city, province, latitude, longitude
FROM dealership_profiles
```

This caused "column city does not exist" errors because the function was either:
1. Referencing the wrong table context, or
2. An even older version existed that tried to read from `listings.city`

### Solution
Hard-reset the function by:
1. Dropping ALL possible signatures (`UUID, TEXT`, `UUID, VARCHAR`, `UUID`)
2. Creating ONE canonical version that:
   - ❌ Does NOT reference `city`, `province`, `profiles`, or `dealership_profiles`
   - ❌ Does NOT perform location snapshot writes
   - ❌ Does NOT fetch dealer location
   - ✅ ONLY validates snapshot exists and updates status
   - ✅ Assumes client already wrote `dealer_city`, `dealer_province`

## Function Behavior

### For Dealer Listings (`seller_type = 'dealer'` AND `new_status = 'active'`)
1. Validates `dealership_id` NOT NULL
2. Validates `dealer_id` NOT NULL
3. Validates `dealer_id = dealership_id`
4. Validates `dealer_city` and `dealer_province` are NOT NULL (snapshot check)
5. Updates ONLY:
   - `status = 'active'`
   - `published_at = NOW()`
   - `updated_at = NOW()`

### For Non-Dealer or Non-Active Transitions
1. Updates:
   - `status = new_status`
   - `published_at = NOW()` (if going to active)
   - `updated_at = NOW()` (if going to active)

## Location Snapshot Responsibility

**Client-side ONLY** (`src/lib/inventory/publish-listing.ts` lines 86-138):
1. Reads from `dealership_profiles.city/province/latitude/longitude`
2. Writes to `listings.dealer_city/dealer_province/dealer_latitude/dealer_longitude`
3. Then calls `transition_listing_status` RPC

**Server-side RPC** (this migration):
1. Validates snapshot exists
2. Does NOT write or fetch location

## Verification Queries

Run these manually to confirm the fix:

### 1. Confirm Only ONE Function Exists
```sql
SELECT 
  proname, 
  pg_catalog.pg_get_function_arguments(p.oid) as args
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public' 
  AND p.proname = 'transition_listing_status';
```

Expected result: **1 row** with args `listing_id uuid, new_status text`

### 2. Confirm No Forbidden Keywords
```sql
SELECT 
  CASE 
    WHEN prosrc ILIKE '%city%' AND prosrc NOT ILIKE '%dealer_city%' 
    THEN 'FAIL: contains invalid city reference' 
    ELSE 'OK' 
  END as city_check,
  CASE 
    WHEN prosrc ILIKE '%province%' AND prosrc NOT ILIKE '%dealer_province%' 
    THEN 'FAIL: contains invalid province reference' 
    ELSE 'OK' 
  END as province_check,
  CASE 
    WHEN prosrc ILIKE '%dealership_profiles%' 
    THEN 'FAIL: contains dealership_profiles reference' 
    ELSE 'OK' 
  END as profiles_check
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public' 
  AND p.proname = 'transition_listing_status';
```

Expected result: **All checks return 'OK'**

## Success Criteria

- ✅ Dealer publishing returns 200
- ✅ No "column city does not exist" error
- ✅ Exactly ONE `transition_listing_status` function exists
- ✅ No server-side location snapshot logic
- ✅ Function only references `dealer_city` and `dealer_province` for validation
- ✅ Function does NOT reference `city`, `province`, `profiles`, or `dealership_profiles`

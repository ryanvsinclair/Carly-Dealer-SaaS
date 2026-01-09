-- CANONICAL RESET: Ensure exactly ONE version of transition_listing_status exists
-- This migration hard-resets the RPC to fix "column city does not exist" errors

-- Diagnostic verification (commented for reference):
-- SELECT proname, pg_catalog.pg_get_function_arguments(p.oid) as args
-- FROM pg_proc p
-- JOIN pg_namespace n ON p.pronamespace = n.oid
-- WHERE n.nspname = 'public' AND p.proname = 'transition_listing_status';

-- 1) Drop ALL possible signatures of transition_listing_status
DROP FUNCTION IF EXISTS transition_listing_status(UUID, TEXT);
DROP FUNCTION IF EXISTS transition_listing_status(UUID, VARCHAR);
DROP FUNCTION IF EXISTS transition_listing_status(UUID);

-- 2) Create ONE canonical function
-- This function:
-- - Does NOT reference city, province, profiles, dealership_profiles
-- - Does NOT perform location snapshot writes
-- - Does NOT fetch dealer location
-- - ONLY updates status and published_at
-- - Assumes client has already written dealer_city/dealer_province

CREATE OR REPLACE FUNCTION transition_listing_status(
  listing_id UUID,
  new_status TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  listing_record RECORD;
BEGIN
  -- Get current listing (bypasses RLS in SECURITY DEFINER context)
  SELECT 
    id,
    seller_type,
    dealership_id,
    dealer_id,
    dealer_city,
    dealer_province,
    status
  INTO listing_record
  FROM listings
  WHERE id = listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found';
  END IF;

  -- If publishing a dealer listing, validate requirements
  IF new_status = 'active' AND listing_record.seller_type = 'dealer' THEN
    IF listing_record.dealership_id IS NULL THEN
      RAISE EXCEPTION 'Cannot publish dealer listing without dealership_id';
    END IF;

    IF listing_record.dealer_id IS NULL THEN
      RAISE EXCEPTION 'Cannot publish dealer listing without dealer_id';
    END IF;

    IF listing_record.dealer_id != listing_record.dealership_id THEN
      RAISE EXCEPTION 'dealer_id must match dealership_id';
    END IF;

    -- Validate location snapshot exists (should have been written by client)
    IF listing_record.dealer_city IS NULL OR listing_record.dealer_province IS NULL THEN
      RAISE EXCEPTION 'Dealer location snapshot missing. Cannot publish without dealer_city and dealer_province.';
    END IF;

    -- Update status and published timestamp ONLY (no location writes)
    UPDATE listings
    SET 
      status = new_status,
      published_at = NOW(),
      updated_at = NOW()
    WHERE id = listing_id;

    -- Defensive logging (uses already-validated snapshot data)
    RAISE NOTICE 'Published listing % with dealer_city=%, dealer_province=%', 
      listing_id, listing_record.dealer_city, listing_record.dealer_province;
  ELSE
    -- For non-dealer or non-publish transitions, just update status
    UPDATE listings
    SET 
      status = new_status,
      updated_at = CASE 
        WHEN new_status = 'active' THEN NOW()
        ELSE updated_at
      END,
      published_at = CASE
        WHEN new_status = 'active' THEN NOW()
        ELSE published_at
      END
    WHERE id = listing_id;
  END IF;

  RETURN true;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'transition_listing_status error: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION transition_listing_status(UUID, TEXT) TO authenticated;

-- Verification queries (run manually after migration):
-- 1. Confirm only ONE function exists:
--    SELECT proname, pg_catalog.pg_get_function_arguments(p.oid) as args
--    FROM pg_proc p
--    JOIN pg_namespace n ON p.pronamespace = n.oid
--    WHERE n.nspname = 'public' AND p.proname = 'transition_listing_status';
--
-- 2. Confirm no forbidden keywords in source:
--    SELECT 
--      CASE WHEN prosrc ILIKE '%city%' AND prosrc NOT ILIKE '%dealer_city%' THEN 'FAIL: contains city' ELSE 'OK' END as city_check,
--      CASE WHEN prosrc ILIKE '%province%' AND prosrc NOT ILIKE '%dealer_province%' THEN 'FAIL: contains province' ELSE 'OK' END as province_check,
--      CASE WHEN prosrc ILIKE '%profiles%' THEN 'FAIL: contains profiles' ELSE 'OK' END as profiles_check
--    FROM pg_proc p
--    JOIN pg_namespace n ON p.pronamespace = n.oid
--    WHERE n.nspname = 'public' AND p.proname = 'transition_listing_status';

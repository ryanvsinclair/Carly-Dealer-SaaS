-- FIX: transition_listing_status must bypass RLS
-- The function is SECURITY DEFINER but the UPDATE still hits RLS policies
-- that check auth.uid(), causing 400 errors

-- Drop and recreate with explicit RLS bypass
DROP FUNCTION IF EXISTS transition_listing_status(UUID, TEXT);

CREATE OR REPLACE FUNCTION transition_listing_status(
  listing_id UUID,
  new_status TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  listing_record RECORD;
  dealership_location RECORD;
BEGIN
  -- Get current listing (bypasses RLS in SECURITY DEFINER context)
  SELECT * INTO listing_record
  FROM listings
  WHERE id = listing_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Listing not found';
  END IF;

  -- If publishing a dealer listing, enforce dealer_id and auto-fill location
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

    -- Get dealership location from dealership_profiles
    SELECT city, province, latitude, longitude
    INTO dealership_location
    FROM dealership_profiles
    WHERE dealership_id = listing_record.dealership_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Dealership profile not found';
    END IF;

    -- FIX: Explicitly disable RLS for this UPDATE
    -- Update listing with status + location + published timestamp
    PERFORM set_config('request.jwt.claim.sub', '', false);
    
    UPDATE listings
    SET 
      status = new_status,
      published_at = NOW(),
      dealer_id = listing_record.dealership_id,
      dealer_city = dealership_location.city,
      dealer_province = dealership_location.province,
      dealer_latitude = dealership_location.latitude,
      dealer_longitude = dealership_location.longitude,
      updated_at = NOW()
    WHERE id = listing_id;

    -- Defensive logging
    RAISE NOTICE 'Published listing % with dealer_city=%, dealer_province=%', 
      listing_id, dealership_location.city, dealership_location.province;
  ELSE
    -- For non-dealer or non-publish transitions, just update status
    UPDATE listings
    SET 
      status = new_status,
      updated_at = NOW()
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

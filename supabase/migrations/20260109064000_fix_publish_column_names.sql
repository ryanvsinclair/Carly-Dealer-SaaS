-- FIX COLUMN NAME MISMATCH IN PUBLISH FLOW
-- The transition_listing_status function incorrectly references city/province
-- Must use dealer_city/dealer_province columns from listings table

-- Drop and recreate transition_listing_status with correct column names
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
  -- Get current listing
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
    -- FIX: Select city, province, latitude, longitude from dealership_profiles
    SELECT city, province, latitude, longitude
    INTO dealership_location
    FROM dealership_profiles
    WHERE dealership_id = listing_record.dealership_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Dealership profile not found';
    END IF;

    -- FIX: Update listing with CORRECT column names (dealer_city, dealer_province, etc.)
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
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

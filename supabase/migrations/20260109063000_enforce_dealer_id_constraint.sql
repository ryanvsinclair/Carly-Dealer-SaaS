-- ENFORCE DEALER_ID CONSTRAINT FOR DEALER LISTINGS

-- First, fix existing dealer listings: set dealer_id = dealership_id where missing
UPDATE listings
SET dealer_id = dealership_id
WHERE seller_type = 'dealer' 
AND dealer_id IS NULL 
AND dealership_id IS NOT NULL;

-- Add check constraint: dealer listings MUST have dealer_id
ALTER TABLE listings
DROP CONSTRAINT IF EXISTS listings_dealer_id_required;

ALTER TABLE listings
ADD CONSTRAINT listings_dealer_id_required
CHECK (
  (seller_type = 'dealer' AND dealer_id IS NOT NULL) OR
  (seller_type != 'dealer')
);

-- Add check constraint: dealer_id and dealership_id must match for dealer listings
ALTER TABLE listings
DROP CONSTRAINT IF EXISTS listings_dealer_id_match;

ALTER TABLE listings
ADD CONSTRAINT listings_dealer_id_match
CHECK (
  (seller_type = 'dealer' AND dealer_id = dealership_id) OR
  (seller_type != 'dealer')
);

-- Update transition_listing_status to enforce dealer_id validation before publish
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

    -- Get dealership location
    SELECT city, province, latitude, longitude
    INTO dealership_location
    FROM dealership_profiles
    WHERE dealership_id = listing_record.dealership_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Dealership profile not found';
    END IF;

    -- Update listing with status + location + published timestamp
    -- ENFORCE: Set dealer_id = dealership_id at publish time for dealer listings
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

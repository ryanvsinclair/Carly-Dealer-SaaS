-- FIX DEALER LISTING PUBLISH VALIDATION AND LOCATION AUTO-FILL

-- Update can_publish_listing to enforce dealer ownership + required fields
DROP FUNCTION IF EXISTS can_publish_listing(UUID);

CREATE OR REPLACE FUNCTION can_publish_listing(listing_id UUID)
RETURNS TABLE (can_publish BOOLEAN, error_message TEXT) AS $$
DECLARE
  listing_record RECORD;
  profile_complete BOOLEAN;
BEGIN
  SELECT l.*, dp.is_complete as dealership_complete
  INTO listing_record
  FROM listings l
  LEFT JOIN dealership_profiles dp ON l.dealership_id = dp.dealership_id
  WHERE l.id = listing_id;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'Listing not found';
    RETURN;
  END IF;

  -- ENFORCE: Dealer listings MUST have dealership_id
  IF listing_record.seller_type = 'dealer' AND listing_record.dealership_id IS NULL THEN
    RETURN QUERY SELECT false, 'Dealer listings must have a valid dealership ID';
    RETURN;
  END IF;

  -- ENFORCE: Dealer listings MUST have dealer_id
  IF listing_record.seller_type = 'dealer' AND listing_record.dealer_id IS NULL THEN
    RETURN QUERY SELECT false, 'Dealer listings must have a valid dealer_id';
    RETURN;
  END IF;

  -- Check dealership profile completion for dealer listings
  IF listing_record.seller_type = 'dealer' AND 
     (listing_record.dealership_complete IS NULL OR listing_record.dealership_complete = false) THEN
    RETURN QUERY SELECT false, 'Dealership profile must be completed before publishing listings';
    RETURN;
  END IF;

  -- VIN or Year/Make/Model required
  IF listing_record.vin IS NULL AND 
     (listing_record.year IS NULL OR listing_record.make IS NULL OR listing_record.model IS NULL) THEN
    RETURN QUERY SELECT false, 'Listing must have either a VIN or Year/Make/Model';
    RETURN;
  END IF;

  -- Price required
  IF listing_record.price IS NULL OR listing_record.price <= 0 THEN
    RETURN QUERY SELECT false, 'Price is required to publish a listing';
    RETURN;
  END IF;

  -- ENFORCE: Required fields before publish
  IF listing_record.exterior_color IS NULL OR listing_record.exterior_color = '' THEN
    RETURN QUERY SELECT false, 'Exterior color is required to publish';
    RETURN;
  END IF;

  IF listing_record.interior_color IS NULL OR listing_record.interior_color = '' THEN
    RETURN QUERY SELECT false, 'Interior color is required to publish';
    RETURN;
  END IF;

  IF listing_record.doors IS NULL OR listing_record.doors <= 0 THEN
    RETURN QUERY SELECT false, 'Number of doors is required to publish';
    RETURN;
  END IF;

  IF listing_record.seats IS NULL OR listing_record.seats <= 0 THEN
    RETURN QUERY SELECT false, 'Number of seats is required to publish';
    RETURN;
  END IF;

  IF listing_record.drivetrain IS NULL OR listing_record.drivetrain = '' THEN
    RETURN QUERY SELECT false, 'Drivetrain is required to publish';
    RETURN;
  END IF;

  IF listing_record.transmission IS NULL OR listing_record.transmission = '' THEN
    RETURN QUERY SELECT false, 'Transmission is required to publish';
    RETURN;
  END IF;

  RETURN QUERY SELECT true, NULL::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Update transition_listing_status to auto-fill dealer location on publish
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

  -- If publishing a dealer listing, auto-fill location from dealership
  IF new_status = 'active' AND listing_record.seller_type = 'dealer' THEN
    IF listing_record.dealership_id IS NULL THEN
      RAISE EXCEPTION 'Cannot publish dealer listing without dealership_id';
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

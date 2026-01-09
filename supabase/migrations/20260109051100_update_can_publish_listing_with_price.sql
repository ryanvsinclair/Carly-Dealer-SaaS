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

  IF listing_record.dealership_complete IS NULL OR listing_record.dealership_complete = false THEN
    RETURN QUERY SELECT false, 'Dealership profile must be completed before publishing listings';
    RETURN;
  END IF;

  IF listing_record.vin IS NULL AND 
     (listing_record.year IS NULL OR listing_record.make IS NULL OR listing_record.model IS NULL) THEN
    RETURN QUERY SELECT false, 'Listing must have either a VIN or Year/Make/Model';
    RETURN;
  END IF;

  IF listing_record.price IS NULL OR listing_record.price <= 0 THEN
    RETURN QUERY SELECT false, 'Price is required to publish a listing';
    RETURN;
  END IF;

  RETURN QUERY SELECT true, NULL::TEXT;
END;
$$ LANGUAGE plpgsql;

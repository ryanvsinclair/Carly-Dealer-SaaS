-- SIMPLIFY: transition_listing_status should ONLY change status
-- Location snapshot is handled by client-side publish-listing.ts BEFORE calling this
-- This prevents duplicate logic and race conditions

DROP FUNCTION IF EXISTS transition_listing_status(UUID, TEXT);

CREATE OR REPLACE FUNCTION transition_listing_status(
  listing_id UUID,
  new_status TEXT
)
RETURNS BOOLEAN AS $$
DECLARE
  listing_record RECORD;
BEGIN
  -- Get current listing (bypasses RLS in SECURITY DEFINER context)
  SELECT * INTO listing_record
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

    -- Update status and published timestamp ONLY
    UPDATE listings
    SET 
      status = new_status,
      published_at = NOW(),
      updated_at = NOW()
    WHERE id = listing_id;

    -- Defensive logging
    RAISE NOTICE 'Published listing % with dealer_city=%, dealer_province=%', 
      listing_id, listing_record.dealer_city, listing_record.dealer_province;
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

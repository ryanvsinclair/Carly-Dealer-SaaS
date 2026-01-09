-- VALIDATION: Test that dealer publish flow is schema-correct
-- This migration tests the publish flow without actually publishing

DO $$ 
DECLARE
  test_dealership_id UUID;
  test_listing_id UUID;
  profile_data RECORD;
  listing_data RECORD;
BEGIN
  RAISE NOTICE '=== DEALER PUBLISH FLOW VALIDATION ===';
  
  -- Check that transition_listing_status function exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'transition_listing_status'
  ) THEN
    RAISE EXCEPTION 'transition_listing_status function not found';
  END IF;
  
  RAISE NOTICE '✓ transition_listing_status function exists';
  
  -- Check that can_publish_listing function exists
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'can_publish_listing'
  ) THEN
    RAISE EXCEPTION 'can_publish_listing function not found';
  END IF;
  
  RAISE NOTICE '✓ can_publish_listing function exists';
  
  -- Verify dealership_profiles has correct columns
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'dealership_profiles'
    AND column_name = 'city'
  ) THEN
    RAISE EXCEPTION 'dealership_profiles.city column not found';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'dealership_profiles'
    AND column_name = 'province'
  ) THEN
    RAISE EXCEPTION 'dealership_profiles.province column not found';
  END IF;
  
  RAISE NOTICE '✓ dealership_profiles has city, province columns';
  
  -- Verify listings has correct dealer location columns
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings'
    AND column_name = 'dealer_city'
  ) THEN
    RAISE EXCEPTION 'listings.dealer_city column not found';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings'
    AND column_name = 'dealer_province'
  ) THEN
    RAISE EXCEPTION 'listings.dealer_province column not found';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings'
    AND column_name = 'dealer_latitude'
  ) THEN
    RAISE EXCEPTION 'listings.dealer_latitude column not found';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings'
    AND column_name = 'dealer_longitude'
  ) THEN
    RAISE EXCEPTION 'listings.dealer_longitude column not found';
  END IF;
  
  RAISE NOTICE '✓ listings has dealer_city, dealer_province, dealer_latitude, dealer_longitude columns';
  
  -- Verify listings does NOT have invalid generic location columns
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings'
    AND column_name IN ('city', 'province', 'postal_code')
    AND column_name NOT LIKE 'dealer_%'
  ) THEN
    RAISE EXCEPTION 'listings has invalid generic location columns (city, province, or postal_code)';
  END IF;
  
  RAISE NOTICE '✓ listings does NOT have invalid generic location columns';
  
  RAISE NOTICE '=== ALL VALIDATIONS PASSED ===';
  RAISE NOTICE 'Dealer publish flow is schema-correct';
  RAISE NOTICE 'Expected flow:';
  RAISE NOTICE '  1. Client validates required fields';
  RAISE NOTICE '  2. Client reads dealership_profiles.city/province/latitude/longitude';
  RAISE NOTICE '  3. Client writes to listings.dealer_city/dealer_province/dealer_latitude/dealer_longitude';
  RAISE NOTICE '  4. Client calls transition_listing_status RPC';
  RAISE NOTICE '  5. RPC validates dealer_id, validates location snapshot exists';
  RAISE NOTICE '  6. RPC updates status to active, sets published_at';
END $$;

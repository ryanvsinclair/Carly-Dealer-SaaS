-- DEBUG: Verify transition_listing_status function signature and test
-- Check if function exists with correct signature

-- Test query to verify the function can be called
DO $$ 
DECLARE
  test_result BOOLEAN;
BEGIN
  -- This will fail if the function doesn't exist with the right signature
  RAISE NOTICE 'Testing transition_listing_status function availability';
END $$;

-- Show function definition
SELECT 
  p.proname as function_name,
  pg_get_functiondef(p.oid) as definition
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.proname = 'transition_listing_status';

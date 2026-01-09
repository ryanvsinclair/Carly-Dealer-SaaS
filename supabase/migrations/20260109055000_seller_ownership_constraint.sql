-- POST-MIGRATION HARDENING: SELLER OWNERSHIP ENFORCEMENT
-- This migration prepares a CHECK constraint to enforce valid seller states.
-- DO NOT APPLY immediately if legacy data exists - gate this behind cleanup.

-- FUTURE CONSTRAINT (commented out until legacy data is cleaned):
-- ALTER TABLE listings
-- ADD CONSTRAINT valid_seller_state CHECK (
--   (seller_type = 'consumer' AND owner_user_id IS NOT NULL AND dealership_id IS NULL)
--   OR
--   (seller_type = 'dealer' AND dealership_id IS NOT NULL AND owner_user_id IS NULL)
-- );

-- This constraint ensures:
-- 1. Consumer listings MUST have owner_user_id and MUST NOT have dealership_id
-- 2. Dealer listings MUST have dealership_id and MUST NOT have owner_user_id
-- 3. No listing can have both or neither

-- To enable this constraint:
-- 1. Run cleanup query to identify invalid listings
-- 2. Fix or delete invalid listings
-- 3. Uncomment and run the ALTER TABLE statement above

-- Cleanup query (run before enabling constraint):
-- SELECT id, seller_type, owner_user_id, dealership_id
-- FROM listings
-- WHERE NOT (
--   (seller_type = 'consumer' AND owner_user_id IS NOT NULL AND dealership_id IS NULL)
--   OR
--   (seller_type = 'dealer' AND dealership_id IS NOT NULL AND owner_user_id IS NULL)
-- );

-- FIX DEALER_MEMBERSHIPS RLS FOR PROFILE UPDATES

-- Allow users to update their own membership profile fields
DROP POLICY IF EXISTS "Users can update own membership profile" ON dealer_memberships;
CREATE POLICY "Users can update own membership profile"
  ON dealer_memberships
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

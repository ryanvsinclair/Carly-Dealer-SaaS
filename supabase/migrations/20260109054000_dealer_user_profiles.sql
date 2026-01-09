-- DEALER USER PROFILES FOR FIRST-LOGIN ONBOARDING

-- Add profile fields to dealer_memberships
ALTER TABLE dealer_memberships
ADD COLUMN first_name TEXT,
ADD COLUMN last_name TEXT,
ADD COLUMN phone TEXT,
ADD COLUMN department TEXT,
ADD COLUMN profile_complete BOOLEAN DEFAULT FALSE;

-- Create index for profile_complete for faster lookups
CREATE INDEX IF NOT EXISTS idx_dealer_memberships_profile_complete 
ON dealer_memberships(user_id, profile_complete);

-- Function to check if user is first for dealership (becomes owner)
CREATE OR REPLACE FUNCTION is_first_dealership_user(p_dealership_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_count INT;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM dealer_memberships
  WHERE dealership_id = p_dealership_id;
  
  RETURN v_count = 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the create_dealership_with_owner function to set profile_complete to false
CREATE OR REPLACE FUNCTION create_dealership_with_owner(
  p_user_id UUID,
  p_dealership_name TEXT
)
RETURNS JSON AS $$
DECLARE
  v_dealership_id UUID;
  v_dealership_code TEXT;
  v_result JSON;
BEGIN
  UPDATE profiles 
  SET seller_type = 'dealer', updated_at = NOW()
  WHERE id = p_user_id;
  
  INSERT INTO dealerships (name)
  VALUES (p_dealership_name)
  RETURNING id, dealership_code INTO v_dealership_id, v_dealership_code;
  
  INSERT INTO dealer_memberships (user_id, dealership_id, role, status, profile_complete)
  VALUES (p_user_id, v_dealership_id, 'owner', 'active', FALSE);
  
  v_result := json_build_object(
    'dealership_id', v_dealership_id,
    'dealership_code', v_dealership_code,
    'dealership_name', p_dealership_name,
    'role', 'owner'
  );
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the join_dealership function to set role based on first user
CREATE OR REPLACE FUNCTION join_dealership(
  p_user_id UUID,
  p_dealership_code TEXT,
  p_default_role TEXT DEFAULT 'sales'
)
RETURNS JSON AS $$
DECLARE
  v_dealership_id UUID;
  v_dealership_name TEXT;
  v_is_first BOOLEAN;
  v_assigned_role TEXT;
  v_result JSON;
BEGIN
  SELECT id, name INTO v_dealership_id, v_dealership_name
  FROM dealerships
  WHERE dealership_code = p_dealership_code AND status = 'active';
  
  IF v_dealership_id IS NULL THEN
    RAISE EXCEPTION 'Invalid dealership code';
  END IF;
  
  -- Check if this is the first user
  v_is_first := is_first_dealership_user(v_dealership_id);
  
  -- Assign owner role if first user, otherwise use default role
  v_assigned_role := CASE WHEN v_is_first THEN 'owner' ELSE p_default_role END;
  
  UPDATE profiles 
  SET seller_type = 'dealer', updated_at = NOW()
  WHERE id = p_user_id;
  
  INSERT INTO dealer_memberships (user_id, dealership_id, role, status, profile_complete)
  VALUES (p_user_id, v_dealership_id, v_assigned_role, 'active', FALSE);
  
  v_result := json_build_object(
    'dealership_id', v_dealership_id,
    'dealership_code', p_dealership_code,
    'dealership_name', v_dealership_name,
    'role', v_assigned_role
  );
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS POLICIES FOR DEALER_MEMBERSHIPS PROFILE UPDATES

-- Allow users to update their own membership profile fields
DROP POLICY IF EXISTS "Users can update own membership profile" ON dealer_memberships;
CREATE POLICY "Users can update own membership profile"
  ON dealer_memberships
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

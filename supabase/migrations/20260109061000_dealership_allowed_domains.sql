-- DEALERSHIP ALLOWED EMAIL DOMAINS

-- Add allowed_email_domains to dealerships table
ALTER TABLE dealerships
ADD COLUMN allowed_email_domains TEXT[];

-- Create index for allowed domains lookup
CREATE INDEX IF NOT EXISTS idx_dealerships_allowed_domains ON dealerships USING GIN (allowed_email_domains);

-- RLS POLICIES FOR DEALERSHIP DOMAIN MANAGEMENT

-- Allow owners to update allowed_email_domains
DROP POLICY IF EXISTS "Owners can update dealership domains" ON dealerships;
CREATE POLICY "Owners can update dealership domains"
  ON dealerships
  FOR UPDATE
  USING (
    id IN (
      SELECT dealership_id 
      FROM dealer_memberships 
      WHERE user_id = auth.uid() 
      AND role = 'owner' 
      AND status = 'active'
    )
  )
  WITH CHECK (
    id IN (
      SELECT dealership_id 
      FROM dealer_memberships 
      WHERE user_id = auth.uid() 
      AND role = 'owner' 
      AND status = 'active'
    )
  );

-- Function to validate email domain against dealership allowed domains
CREATE OR REPLACE FUNCTION validate_email_domain(
  p_email TEXT,
  p_dealership_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_domain TEXT;
  v_allowed_domains TEXT[];
BEGIN
  -- Extract domain from email
  v_domain := LOWER(SPLIT_PART(p_email, '@', 2));
  
  -- Get allowed domains for dealership
  SELECT allowed_email_domains INTO v_allowed_domains
  FROM dealerships
  WHERE id = p_dealership_id;
  
  -- If no domains configured, allow all (for backwards compatibility)
  IF v_allowed_domains IS NULL OR array_length(v_allowed_domains, 1) IS NULL THEN
    RETURN TRUE;
  END IF;
  
  -- Check if email domain is in allowed list
  RETURN v_domain = ANY(v_allowed_domains);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update join_dealership function to enforce domain restrictions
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
  v_user_email TEXT;
  v_result JSON;
BEGIN
  -- Get dealership
  SELECT id, name INTO v_dealership_id, v_dealership_name
  FROM dealerships
  WHERE dealership_code = p_dealership_code AND status = 'active';
  
  IF v_dealership_id IS NULL THEN
    RAISE EXCEPTION 'Invalid dealership code';
  END IF;
  
  -- Get user email from auth.users
  SELECT email INTO v_user_email
  FROM auth.users
  WHERE id = p_user_id;
  
  -- Validate email domain
  IF NOT validate_email_domain(v_user_email, v_dealership_id) THEN
    RAISE EXCEPTION 'Your email domain is not authorized to join this dealership';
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

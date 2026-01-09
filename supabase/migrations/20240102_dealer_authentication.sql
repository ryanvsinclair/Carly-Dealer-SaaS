-- CARLY DEALER: DEALER AUTHENTICATION & ONBOARDING

-- 1. CREATE DEALERSHIPS TABLE

CREATE TABLE IF NOT EXISTS dealerships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  dealership_code CHAR(8) NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dealerships_code ON dealerships(dealership_code);
CREATE INDEX IF NOT EXISTS idx_dealerships_status ON dealerships(status);

-- 2. CREATE DEALER_MEMBERSHIPS TABLE

CREATE TABLE IF NOT EXISTS dealer_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dealership_id UUID NOT NULL REFERENCES dealerships(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'sales', 'finance')),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, dealership_id)
);

CREATE INDEX IF NOT EXISTS idx_dealer_memberships_user_id ON dealer_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_dealer_memberships_dealership_id ON dealer_memberships(dealership_id);

-- 3. CREATE PROFILES TABLE

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  seller_type TEXT NOT NULL CHECK (seller_type IN ('consumer', 'dealer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_seller_type ON profiles(seller_type);

-- 4. DEALERSHIP CODE GENERATION FUNCTION

CREATE OR REPLACE FUNCTION generate_dealership_code()
RETURNS TEXT AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
  max_attempts INT := 100;
  attempt_count INT := 0;
BEGIN
  LOOP
    new_code := LPAD(FLOOR(RANDOM() * 100000000)::TEXT, 8, '0');
    SELECT EXISTS(SELECT 1 FROM dealerships WHERE dealership_code = new_code) INTO code_exists;
    IF NOT code_exists THEN
      RETURN new_code;
    END IF;
    attempt_count := attempt_count + 1;
    IF attempt_count >= max_attempts THEN
      RAISE EXCEPTION 'Unable to generate unique dealership code after % attempts', max_attempts;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. TRIGGER TO AUTO-GENERATE DEALERSHIP CODE

CREATE OR REPLACE FUNCTION set_dealership_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.dealership_code IS NULL OR NEW.dealership_code = '' THEN
    NEW.dealership_code := generate_dealership_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_set_dealership_code ON dealerships;
CREATE TRIGGER trigger_set_dealership_code
  BEFORE INSERT ON dealerships
  FOR EACH ROW
  EXECUTE FUNCTION set_dealership_code();

-- 6. PROFILE SYNC FUNCTION

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, seller_type)
  VALUES (NEW.id, NEW.email, 'consumer');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. ENABLE ROW LEVEL SECURITY

ALTER TABLE dealerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE dealer_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 8. RLS POLICIES FOR DEALERSHIPS

DROP POLICY IF EXISTS "Users can view their dealerships" ON dealerships;
CREATE POLICY "Users can view their dealerships"
  ON dealerships
  FOR SELECT
  USING (
    id IN (
      SELECT dealership_id 
      FROM dealer_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );

DROP POLICY IF EXISTS "Authenticated users can insert dealerships" ON dealerships;
CREATE POLICY "Authenticated users can insert dealerships"
  ON dealerships
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 9. RLS POLICIES FOR DEALER_MEMBERSHIPS

DROP POLICY IF EXISTS "Users can view their own memberships" ON dealer_memberships;
CREATE POLICY "Users can view their own memberships"
  ON dealer_memberships
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Owners and managers can view dealership memberships" ON dealer_memberships;
CREATE POLICY "Owners and managers can view dealership memberships"
  ON dealer_memberships
  FOR SELECT
  USING (
    dealership_id IN (
      SELECT dealership_id 
      FROM dealer_memberships 
      WHERE user_id = auth.uid() 
        AND role IN ('owner', 'manager')
        AND status = 'active'
    )
  );

DROP POLICY IF EXISTS "Users can insert own memberships" ON dealer_memberships;
CREATE POLICY "Users can insert own memberships"
  ON dealer_memberships
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Owners and managers can update memberships" ON dealer_memberships;
CREATE POLICY "Owners and managers can update memberships"
  ON dealer_memberships
  FOR UPDATE
  USING (
    dealership_id IN (
      SELECT dealership_id 
      FROM dealer_memberships 
      WHERE user_id = auth.uid() 
        AND role IN ('owner', 'manager')
        AND status = 'active'
    )
  );

-- 10. RLS POLICIES FOR PROFILES

DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  USING (id = auth.uid());

DROP POLICY IF EXISTS "System can insert profiles" ON profiles;
CREATE POLICY "System can insert profiles"
  ON profiles
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Dealers can view team profiles" ON profiles;
CREATE POLICY "Dealers can view team profiles"
  ON profiles
  FOR SELECT
  USING (
    id IN (
      SELECT dm.user_id
      FROM dealer_memberships dm
      WHERE dm.dealership_id IN (
        SELECT dealership_id 
        FROM dealer_memberships 
        WHERE user_id = auth.uid() AND status = 'active'
      )
    )
  );

-- 11. HELPER FUNCTIONS FOR SIGNUP FLOWS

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
  
  INSERT INTO dealer_memberships (user_id, dealership_id, role, status)
  VALUES (p_user_id, v_dealership_id, 'owner', 'active');
  
  v_result := json_build_object(
    'dealership_id', v_dealership_id,
    'dealership_code', v_dealership_code,
    'dealership_name', p_dealership_name,
    'role', 'owner'
  );
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION join_dealership(
  p_user_id UUID,
  p_dealership_code TEXT,
  p_default_role TEXT DEFAULT 'sales'
)
RETURNS JSON AS $$
DECLARE
  v_dealership_id UUID;
  v_dealership_name TEXT;
  v_result JSON;
BEGIN
  SELECT id, name INTO v_dealership_id, v_dealership_name
  FROM dealerships
  WHERE dealership_code = p_dealership_code AND status = 'active';
  
  IF v_dealership_id IS NULL THEN
    RAISE EXCEPTION 'Invalid dealership code';
  END IF;
  
  UPDATE profiles 
  SET seller_type = 'dealer', updated_at = NOW()
  WHERE id = p_user_id;
  
  INSERT INTO dealer_memberships (user_id, dealership_id, role, status)
  VALUES (p_user_id, v_dealership_id, p_default_role, 'active');
  
  v_result := json_build_object(
    'dealership_id', v_dealership_id,
    'dealership_code', p_dealership_code,
    'dealership_name', v_dealership_name,
    'role', p_default_role
  );
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_dealerships(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
  v_result JSON;
BEGIN
  SELECT json_agg(
    json_build_object(
      'dealership_id', d.id,
      'dealership_name', d.name,
      'dealership_code', d.dealership_code,
      'role', dm.role,
      'status', dm.status,
      'joined_at', dm.created_at
    )
  ) INTO v_result
  FROM dealer_memberships dm
  JOIN dealerships d ON d.id = dm.dealership_id
  WHERE dm.user_id = p_user_id AND dm.status = 'active' AND d.status = 'active';
  
  RETURN COALESCE(v_result, '[]'::JSON);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

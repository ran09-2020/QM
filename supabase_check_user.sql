-- Run this in the Supabase SQL Editor
CREATE OR REPLACE FUNCTION public.is_user_registered(check_email TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE email = check_email
  );
$$;

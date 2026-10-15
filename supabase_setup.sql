-- 1. Create the allowed_emails table
CREATE TABLE IF NOT EXISTS public.allowed_emails (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Turn on RLS
ALTER TABLE public.allowed_emails ENABLE ROW LEVEL SECURITY;

-- 3. Create a secure function to check if an email is allowed (without exposing the whole list)
CREATE OR REPLACE FUNCTION public.is_email_allowed(check_email TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.allowed_emails WHERE email = check_email
  );
$$;

-- 4. Create a function to get the role of an allowed email
CREATE OR REPLACE FUNCTION public.get_allowed_role(check_email TEXT)
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT role FROM public.allowed_emails WHERE email = check_email LIMIT 1;
$$;

-- 5. Add yourself as the first super_admin! 
-- (Replace 'YOUR_EMAIL@DOMAIN.COM' with your actual email before running)
INSERT INTO public.allowed_emails (email, role) 
VALUES ('YOUR_EMAIL@DOMAIN.COM', 'super_admin') 
ON CONFLICT (email) DO NOTHING;

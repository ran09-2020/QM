-- Run this script in the Supabase SQL Editor to fix the RLS policies.

-- First, drop the old policies if they exist so we can recreate them cleanly
DROP POLICY IF EXISTS "Super admin can insert emails" ON public.allowed_emails;
DROP POLICY IF EXISTS "Super admin can delete emails" ON public.allowed_emails;
DROP POLICY IF EXISTS "Super admin can update emails" ON public.allowed_emails;
DROP POLICY IF EXISTS "Super admin can select emails" ON public.allowed_emails;

-- 1. Create policy to allow super_admin to VIEW the table
CREATE POLICY "Super admin can select emails" 
ON public.allowed_emails 
FOR SELECT 
USING (
  public.get_allowed_role(auth.jwt()->>'email') = 'super_admin'
);

-- 2. Create policy to allow super_admin to INSERT new allowed emails
CREATE POLICY "Super admin can insert emails" 
ON public.allowed_emails 
FOR INSERT 
WITH CHECK (
  public.get_allowed_role(auth.jwt()->>'email') = 'super_admin'
);

-- 3. Create policy to allow super_admin to DELETE allowed emails
CREATE POLICY "Super admin can delete emails" 
ON public.allowed_emails 
FOR DELETE 
USING (
  public.get_allowed_role(auth.jwt()->>'email') = 'super_admin'
);

-- 4. Create policy to allow super_admin to UPDATE allowed emails
CREATE POLICY "Super admin can update emails" 
ON public.allowed_emails 
FOR UPDATE 
USING (
  public.get_allowed_role(auth.jwt()->>'email') = 'super_admin'
);

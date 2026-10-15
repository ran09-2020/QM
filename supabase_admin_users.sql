-- Run this script in the Supabase SQL Editor to allow the Super Admin to manage the users.

-- 1. Create policy to allow super_admin to insert new allowed emails
CREATE POLICY "Super admin can insert emails" 
ON public.allowed_emails 
FOR INSERT 
WITH CHECK (
  (SELECT role FROM public.allowed_emails WHERE email = auth.jwt()->>'email') = 'super_admin'
);

-- 2. Create policy to allow super_admin to delete allowed emails
CREATE POLICY "Super admin can delete emails" 
ON public.allowed_emails 
FOR DELETE 
USING (
  (SELECT role FROM public.allowed_emails WHERE email = auth.jwt()->>'email') = 'super_admin'
);

-- 3. Create policy to allow super_admin to update allowed emails
CREATE POLICY "Super admin can update emails" 
ON public.allowed_emails 
FOR UPDATE 
USING (
  (SELECT role FROM public.allowed_emails WHERE email = auth.jwt()->>'email') = 'super_admin'
);

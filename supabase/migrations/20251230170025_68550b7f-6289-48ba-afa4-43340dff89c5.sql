-- Fix 1: Update messages RLS policy to only allow authenticated users to view messages
-- Drop existing policies that allow NULL user_id access
DROP POLICY IF EXISTS "Users can view their own messages" ON public.messages;
DROP POLICY IF EXISTS "Users can insert their own messages" ON public.messages;

-- Create stricter policies for messages
CREATE POLICY "Authenticated users can view their own messages" 
ON public.messages 
FOR SELECT 
USING (
  auth.uid() IS NOT NULL AND 
  (auth.uid() = user_id OR (user_id IS NULL AND session_id = current_setting('app.session_id', true)))
);

CREATE POLICY "Authenticated users can insert messages" 
ON public.messages 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id OR 
  (auth.uid() IS NULL AND user_id IS NULL)
);

-- Fix 2: Restrict app_settings to authenticated users only (remove public access)
DROP POLICY IF EXISTS "Anyone can view app settings" ON public.app_settings;

-- Only authenticated users can view app settings
CREATE POLICY "Authenticated users can view app settings" 
ON public.app_settings 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Fix 3: Add policy for admins to view all profiles (needed for admin panel)
CREATE POLICY "Admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'));
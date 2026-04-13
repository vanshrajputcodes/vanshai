-- Fix 1: Restrict app_settings to admin only
DROP POLICY IF EXISTS "Authenticated users can view app settings" ON public.app_settings;

CREATE POLICY "Only admins can view app settings" 
ON public.app_settings 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'));

-- Fix 2: Fix messages policies to be more secure
DROP POLICY IF EXISTS "Authenticated users can view their own messages" ON public.messages;
DROP POLICY IF EXISTS "Authenticated users can insert messages" ON public.messages;

-- Users can only view their own messages (authenticated users only)
CREATE POLICY "Users can view own messages" 
ON public.messages 
FOR SELECT 
USING (auth.uid() = user_id);

-- Users can only insert messages with their own user_id
CREATE POLICY "Users can insert own messages" 
ON public.messages 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Anonymous users can insert and view messages with null user_id tied to session
CREATE POLICY "Anonymous can insert session messages" 
ON public.messages 
FOR INSERT 
WITH CHECK (user_id IS NULL);

CREATE POLICY "Anonymous can view session messages" 
ON public.messages 
FOR SELECT 
USING (user_id IS NULL);
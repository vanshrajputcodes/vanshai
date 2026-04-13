-- Add DELETE policy for admin to clear all messages
CREATE POLICY "Admins can delete all messages" 
ON public.messages 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));
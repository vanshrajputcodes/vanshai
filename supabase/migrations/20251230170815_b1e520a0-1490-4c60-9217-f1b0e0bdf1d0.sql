-- Create ratings table for user feedback
CREATE TABLE public.ratings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a rating (anonymous or authenticated)
CREATE POLICY "Anyone can insert ratings"
ON public.ratings
FOR INSERT
WITH CHECK (true);

-- Only admins can view all ratings
CREATE POLICY "Admins can view all ratings"
ON public.ratings
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete ratings
CREATE POLICY "Admins can delete ratings"
ON public.ratings
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));
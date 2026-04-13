-- Create training_notes table for admin training
CREATE TABLE public.training_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  category text DEFAULT 'general',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true
);

-- Enable RLS
ALTER TABLE public.training_notes ENABLE ROW LEVEL SECURITY;

-- Only admins can manage training notes
CREATE POLICY "Admins can manage training notes"
ON public.training_notes
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- AI can read active training notes (for edge function with service role)
CREATE POLICY "Service role can read training notes"
ON public.training_notes
FOR SELECT
USING (is_active = true);

-- Insert initial family information
INSERT INTO public.training_notes (content, category) VALUES
('Vansh ke papa ka naam Mr. Prem Kumar Singh hai, jo Government Teacher hain.', 'family'),
('Vansh ki mummy ka naam Mrs. Mamta Devi hai, jo House Maker hain.', 'family'),
('Vansh ka bhai Aditya Raj Singh hai, jo NDA ki preparation kar raha hai.', 'family');
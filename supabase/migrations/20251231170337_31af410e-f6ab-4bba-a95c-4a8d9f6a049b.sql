-- Insert default theme setting into app_settings
INSERT INTO public.app_settings (key, value, description)
VALUES ('default_theme', 'default', 'Default UI theme for all users (default or gamified)')
ON CONFLICT (key) DO NOTHING;
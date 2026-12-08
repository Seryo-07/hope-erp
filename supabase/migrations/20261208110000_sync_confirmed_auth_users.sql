CREATE OR REPLACE FUNCTION public.handle_new_user_confirm()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.email_confirmed_at IS NOT NULL THEN
        INSERT INTO public.app_user (id, full_name, email, role, status)
        VALUES (
            NEW.id,
            COALESCE(
                NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
                'New User'
            ),
            NEW.email,
            'User',
            'Pending'
        )
        ON CONFLICT (id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;

CREATE TRIGGER on_auth_user_confirmed
AFTER INSERT OR UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user_confirm();

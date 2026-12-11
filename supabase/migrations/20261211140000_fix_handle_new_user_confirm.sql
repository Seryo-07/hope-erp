CREATE OR REPLACE FUNCTION public.handle_new_user_confirm()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NEW.email_confirmed_at IS NOT NULL THEN
        BEGIN
            INSERT INTO public.app_user (id, full_name, email, role, status)
            VALUES (
                NEW.id,
                COALESCE(
                    NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
                    NULLIF(BTRIM(NEW.raw_user_meta_data ->> 'name'), ''),
                    split_part(COALESCE(NEW.email, ''), '@', 1),
                    'New User'
                ),
                COALESCE(NULLIF(BTRIM(NEW.email), ''), NEW.id::text || '@no-email.local'),
                'User',
                'pending'
            )
            ON CONFLICT (id) DO UPDATE
            SET
                email = COALESCE(EXCLUDED.email, public.app_user.email),
                full_name = CASE
                    WHEN public.app_user.full_name IS NULL OR BTRIM(public.app_user.full_name) = '' THEN EXCLUDED.full_name
                    ELSE public.app_user.full_name
                END,
                updated_at = now();
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[handle_new_user_confirm] sync skipped for user %: %', NEW.id, SQLERRM;
        END;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;

CREATE TRIGGER on_auth_user_confirmed
AFTER INSERT OR UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user_confirm();

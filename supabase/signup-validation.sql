create or replace function public.block_disallowed_signup_emails(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  email text := lower(btrim(event->'user'->>'email'));
  email_local_part text;
  email_domain text;
  is_disposable boolean;
begin
  if email is null or email = '' then
    return '{}'::jsonb;
  end if;

  email_local_part := split_part(email, '@', 1);
  email_domain := rtrim(split_part(email, '@', 2), '.');

  if email_domain in ('gmail.com', 'googlemail.com') and position('+' in email_local_part) > 0 then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 400,
        'message', 'Gmail plus-address aliases cannot be used to create an account.'
      )
    );
  end if;

  select exists (
    select 1
    from pg_catalog.unnest(array[
      '10minutemail.com',
      '10minutemail.net',
      'disposablemail.com',
      'dispostable.com',
      'dropmail.me',
      'emailfake.com',
      'emailondeck.com',
      'fakeinbox.com',
      'getnada.com',
      'guerrillamail.com',
      'inboxkitten.com',
      'mail.tm',
      'maildrop.cc',
      'mailinator.com',
      'mintemail.com',
      'minuteinbox.com',
      'mohmal.com',
      'nada.email',
      'sharklasers.com',
      'temp-mail.org',
      'tempmail.com',
      'tempmailo.com',
      'throwawaymail.com',
      'trashmail.com',
      'yopmail.com'
    ]::text[]) as blocked(domain)
    where email_domain = blocked.domain
      or email_domain like '%.' || blocked.domain
  ) into is_disposable;

  if is_disposable then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 400,
        'message', 'Disposable email addresses cannot be used to create an account.'
      )
    );
  end if;

  return '{}'::jsonb;
end;
$$;

grant execute on function public.block_disallowed_signup_emails(jsonb) to supabase_auth_admin;
revoke execute on function public.block_disallowed_signup_emails(jsonb) from authenticated, anon, public;

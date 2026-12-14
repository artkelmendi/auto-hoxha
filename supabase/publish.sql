-- "Publiko në faqe" button in /admin: asks GitHub Actions to rebuild the site right away.
-- The GitHub token lives only in Supabase Vault (encrypted) and is read inside this
-- security-definer function; the browser never sees it. Only emails in public.admins can call it.
--
-- One-time setup, in the Supabase SQL editor:
--   1. run this file;
--   2. store the token yourself (fine-grained, repo artkelmendi/auto-hoxha only, Actions: read & write):
--        select vault.create_secret('<TOKEN>', 'github_deploy_token');
--      (to replace it later: select vault.update_secret(id, '<TOKEN>') from vault.secrets where name = 'github_deploy_token';)

create extension if not exists pg_net;

alter table public.site_meta add column if not exists published_at timestamptz;

create or replace function public.publish_site()
returns timestamptz
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  tok text;
  last timestamptz;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select published_at into last from public.site_meta where id = 1;
  if last is not null and last > now() - interval '60 seconds' then
    return last; -- already asked a moment ago; that build will pick everything up
  end if;

  select decrypted_secret into tok from vault.decrypted_secrets where name = 'github_deploy_token';
  if tok is null then
    raise exception 'github_deploy_token missing in vault';
  end if;

  perform net.http_post(
    url := 'https://api.github.com/repos/artkelmendi/auto-hoxha/actions/workflows/deploy.yml/dispatches',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || tok,
      'Accept', 'application/vnd.github+json',
      'User-Agent', 'auto-hoxha-admin',
      'X-GitHub-Api-Version', '2022-11-28'
    ),
    body := '{"ref":"main"}'::jsonb
  );

  update public.site_meta set published_at = now() where id = 1;
  return now();
end;
$$;

revoke all on function public.publish_site() from public, anon;
grant execute on function public.publish_site() to authenticated;

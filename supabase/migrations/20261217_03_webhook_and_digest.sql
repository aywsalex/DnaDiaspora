-- DnA Properties · triggers that call the notify-enquiry function (PREPARED, APPLY ONLY AFTER the function is deployed and secrets are set)
-- Project ref already filled in (ziczsslkzkudxaueqizn). Before applying, store the webhook secret in Supabase Vault (SQL editor, run once, value = same as the NOTIFY_WEBHOOK_SECRET function secret):
--   select vault.create_secret('<NOTIFY_WEBHOOK_SECRET>', 'notify_webhook_secret');
create extension if not exists pg_net;
create extension if not exists pg_cron;

-- New enquiry → notify-enquiry (same payload shape as a Supabase Database Webhook)
create or replace function dna.notify_new_enquiry() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  perform net.http_post(
    url := 'https://ziczsslkzkudxaueqizn.supabase.co/functions/v1/notify-enquiry',
    headers := jsonb_build_object('Content-Type','application/json',
      'x-webhook-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'notify_webhook_secret')),
    body := jsonb_build_object('type','INSERT','schema','dna','table','enquiries','record', to_jsonb(new)));
  return new;
end $$;
drop trigger if exists enquiries_notify on dna.enquiries;
create trigger enquiries_notify after insert on dna.enquiries for each row execute function dna.notify_new_enquiry();

-- Retry: re-send any failed notification every 15 minutes (idempotent: already-sent emails are skipped)
select cron.schedule('dna-notify-retry', '*/15 * * * *', $$
  select net.http_post(
    url := 'https://ziczsslkzkudxaueqizn.supabase.co/functions/v1/notify-enquiry',
    headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'notify_webhook_secret')),
    body := jsonb_build_object('type','INSERT','schema','dna','table','enquiries','record', to_jsonb(e)))
  from dna.enquiries e
  where exists (select 1 from dna.notifications n where n.reference = e.reference and n.status = 'failed' and n.attempts < 6);
$$);

-- Daily follow-up digest to Info@dnadiaspora.com at 08:00 Morocco time (07:00 UTC)
select cron.schedule('dna-followup-digest', '0 7 * * 1-6', $$
  select net.http_post(
    url := 'https://ziczsslkzkudxaueqizn.supabase.co/functions/v1/notify-enquiry',
    headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'notify_webhook_secret')),
    body := '{"type":"FOLLOWUP_DIGEST"}'::jsonb);
$$);

-- DnA Properties · email notification log and idempotency (PREPARED FOR APPROVAL, NOT APPLIED)
-- One row per (enquiry reference, kind). Guarantees at most one successful email of each kind.

create table if not exists dna.notifications (
  id bigserial primary key,
  reference text not null,
  kind text not null check (kind in ('internal','customer','digest')),
  recipient text,
  status text not null default 'sending' check (status in ('sending','sent','failed')),
  attempts int not null default 1,
  provider_id text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (reference, kind)
);
alter table dna.notifications enable row level security;   -- no policies: not readable from the website

-- Claim a send. Returns true if this call may send (new, previously failed, or stuck > 10 min). False = already sent / in progress.
create or replace function public.dna_notification_claim(p_reference text, p_kind text, p_recipient text)
returns boolean language plpgsql security definer set search_path to '' as $$
declare v_id bigint;
begin
  insert into dna.notifications (reference, kind, recipient) values (p_reference, p_kind, p_recipient)
  on conflict (reference, kind) do update
     set status = 'sending', attempts = dna.notifications.attempts + 1, recipient = excluded.recipient, updated_at = now()
   where dna.notifications.status = 'failed'
      or (dna.notifications.status = 'sending' and dna.notifications.updated_at < now() - interval '10 minutes')
  returning id into v_id;
  return v_id is not null;
end $$;

create or replace function public.dna_notification_result(p_reference text, p_kind text, p_status text, p_provider_id text, p_error text, p_attempts int)
returns void language sql security definer set search_path to '' as $$
  update dna.notifications set status = p_status, provider_id = nullif(p_provider_id,''), last_error = nullif(p_error,''),
         attempts = greatest(attempts, p_attempts), updated_at = now()
   where reference = p_reference and kind = p_kind;
$$;

revoke all on function public.dna_notification_claim(text,text,text) from public, anon, authenticated;
revoke all on function public.dna_notification_result(text,text,text,text,text,int) from public, anon, authenticated;
grant execute on function public.dna_notification_claim(text,text,text) to service_role;
grant execute on function public.dna_notification_result(text,text,text,text,text,int) to service_role;

-- Monitoring: failed or stuck deliveries
create or replace view dna.notification_failures as
select * from dna.notifications
where status = 'failed' or (status = 'sending' and updated_at < now() - interval '10 minutes')
order by updated_at desc;
revoke all on dna.notification_failures from anon, authenticated;

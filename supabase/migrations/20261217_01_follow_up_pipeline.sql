-- DnA Properties · lead follow-up management (PREPARED FOR APPROVAL, NOT APPLIED)
-- Safe for existing records: only adds columns, defaults, a trigger and views. No data is deleted.
-- Pipeline (already enforced by enquiries_status_check):
--   new → contacted → qualified → consultation → proposal → negotiation → won / lost

alter table dna.enquiries
  add column if not exists assigned_department text,
  add column if not exists next_action text,
  add column if not exists proposal_status text default 'none'
    check (proposal_status in ('none','drafting','sent','accepted','rejected'));

-- Responsible department = the division team (filled for existing rows too)
update dna.enquiries set assigned_department = coalesce(assigned_department, assigned_team);

create or replace function dna.lead_rules() returns trigger language plpgsql set search_path to '' as $$
begin
  if tg_op = 'INSERT' then
    new.assigned_department := coalesce(new.assigned_department, new.assigned_team);
    new.next_follow_up := coalesce(new.next_follow_up, (now() at time zone 'Africa/Casablanca')::date + 1);
    new.next_action := coalesce(new.next_action, 'First contact with the customer');
  end if;
  -- every qualified lead needs an owner, a department, a next action and a follow-up date
  if new.status in ('qualified','consultation','proposal','negotiation') and (
       coalesce(new.assigned_to,'') = '' or coalesce(new.assigned_department,'') = ''
       or coalesce(new.next_action,'') = '' or new.next_follow_up is null) then
    raise exception 'Lead % (status %) needs assigned_to, assigned_department, next_action and next_follow_up', new.reference, new.status;
  end if;
  if new.status = 'won' and new.won_value_mad is null then
    raise exception 'Lead % marked won needs won_value_mad (revenue)', new.reference;
  end if;
  if new.status = 'lost' and coalesce(new.outcome_reason,'') = '' then
    raise exception 'Lead % marked lost needs outcome_reason', new.reference;
  end if;
  return new;
end $$;

drop trigger if exists enquiries_lead_rules on dna.enquiries;
create trigger enquiries_lead_rules before insert or update on dna.enquiries
  for each row execute function dna.lead_rules();

-- Work list: open leads that are due (or never contacted)
create or replace view dna.follow_up_due as
select reference, division, service, assigned_department, assigned_to, status, consultation_status, proposal_status,
       next_action, next_follow_up, name, email, phone, lang, created_at,
       attribution->>'channel' as channel, attribution->>'landing' as landing_page
from dna.enquiries
where not is_test and status not in ('won','lost')
  and (next_follow_up <= (now() at time zone 'Africa/Casablanca')::date or status = 'new')
order by next_follow_up nulls first, created_at;
revoke all on dna.follow_up_due from anon, authenticated;

-- Service-role-only list for the daily digest email
create or replace function public.dna_follow_up_due_list() returns setof dna.follow_up_due
language sql security definer set search_path to '' as $$ select * from dna.follow_up_due $$;
revoke all on function public.dna_follow_up_due_list() from public, anon, authenticated;
grant execute on function public.dna_follow_up_due_list() to service_role;

-- Allow a booking_click event (for when a booking link exists). Same function otherwise.
create or replace function public.dna_track(p jsonb)
 returns void language plpgsql security definer set search_path to ''
as $function$
begin
  if coalesce(p->>'event','') not in ('page_view','whatsapp_click','email_click','phone_click','needs_select','cta_click','form_start','form_step','details_skipped','enquiry_success','booking_click') then return; end if;
  insert into dna.events (event, division, service, page, lang, source)
  values (p->>'event', left(p->>'division',20), left(p->>'service',40), left(p->>'page',200), left(p->>'lang',5), left(p->>'source',80));
end; $function$;

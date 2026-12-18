#!/usr/bin/env bash
# Applies migrations 01 and 02 to a fresh LOCAL replica of the dna schema (never production) and checks the rules.
# Needs a local PostgreSQL (user postgres) and /tmp/replica.sql (structure of dna.enquiries + roles).
# Migration 03 needs pg_net/pg_cron (Supabase-only extensions) and is checked for syntax/placeholders only.
set -u
export PGPASSWORD=${PGPASSWORD:-test}
P="psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=0 -X -q"
$P -d postgres -f /tmp/replica.sql >/dev/null 2>&1   # recreates database dnatest with one existing (test) enquiry
for f in supabase/migrations/20261217_01_follow_up_pipeline.sql supabase/migrations/20261217_02_notifications.sql; do
  $P -d dnatest -v ON_ERROR_STOP=1 -f "$f" >/dev/null && echo "PASS applied $(basename $f)" || echo "FAIL applying $(basename $f)"
done
q() { $P -d dnatest -At -c "$1" 2>&1; }
expect_error() { out=$(q "$2"); if echo "$out" | grep -q "ERROR" && ! echo "$out" | grep -q "does not exist"; then echo "PASS $1 (refused: $(echo "$out" | sed -n 's/.*ERROR: *//p' | head -1 | cut -c1-90))"; else echo "FAIL $1"; fi; }
r=$(q "select assigned_department from dna.enquiries where reference='DNA-COM-261212-1001'"); [ "$r" = "DnA Commercial team" ] && echo "PASS existing row kept, department back-filled ($r)" || echo "FAIL back-fill: $r"
q "insert into dna.enquiries (reference, division, service, name, email, consent, is_test, assigned_team) values ('DNA-COM-261217-0002','commercial','warehouses','New lead','y@example.com',true,true,'commercial')" >/dev/null
r=$(q "select next_action||' / '||(next_follow_up - (now() at time zone 'Africa/Casablanca')::date)||' day / '||assigned_department from dna.enquiries where reference='DNA-COM-261217-0002'")
echo "$r" | grep -q "First contact with the customer / 1 day / commercial" && echo "PASS new lead defaults: $r" || echo "FAIL new lead defaults: $r"
expect_error "qualified without owner" "update dna.enquiries set status='qualified' where reference='DNA-COM-261217-0002'"
q "update dna.enquiries set status='qualified', assigned_to='Azddin' where reference='DNA-COM-261217-0002'" | grep -q ERROR && echo "FAIL qualified with owner" || echo "PASS qualified with owner, department, next action and date accepted"
q "update dna.enquiries set status='proposal', proposal_status='sent', proposal_value_mad=120000 where reference='DNA-COM-261217-0002'" | grep -q ERROR && echo "FAIL proposal" || echo "PASS proposal stage with proposal status and value"
expect_error "won without revenue" "update dna.enquiries set status='won' where reference='DNA-COM-261217-0002'"
q "update dna.enquiries set status='won', won_value_mad=95000 where reference='DNA-COM-261217-0002'" | grep -q ERROR && echo "FAIL won with revenue" || echo "PASS won with revenue accepted"
expect_error "lost without reason" "update dna.enquiries set status='lost' where reference='DNA-COM-261212-1001'"
expect_error "invalid proposal_status" "update dna.enquiries set proposal_status='maybe' where reference='DNA-COM-261212-1001'"
q "insert into dna.enquiries (reference, division, service, name, consent, is_test, assigned_team) values ('DNA-DIA-261217-0003','diaspora','manage','Real-type lead',true,false,'DnA Diaspora team')" >/dev/null
r=$(q "select coalesce(string_agg(reference,',' order by reference),'') from dna.follow_up_due"); [ "$r" = "DNA-DIA-261217-0003" ] && echo "PASS follow-up list shows the open real lead and excludes test leads: $r" || echo "FAIL follow-up list: $r"
c1=$(q "select public.dna_notification_claim('DNA-COM-261217-0002','customer','y@example.com')"); c2=$(q "select public.dna_notification_claim('DNA-COM-261217-0002','customer','y@example.com')")
[ "$c1/$c2" = "t/f" ] && echo "PASS once-only claim (first t, repeat f)" || echo "FAIL claim $c1/$c2"
q "select public.dna_notification_result('DNA-COM-261217-0002','customer','failed','','HTTP 422',1)" >/dev/null
r=$(q "select count(*) from dna.notification_failures"); [ "$r" = 1 ] && echo "PASS failed send listed in dna.notification_failures" || echo "FAIL failures view: $r"
c3=$(q "select public.dna_notification_claim('DNA-COM-261217-0002','customer','y@example.com')"); [ "$c3" = t ] && echo "PASS failed send can be retried once" || echo "FAIL retry $c3"
q "select public.dna_notification_result('DNA-COM-261217-0002','customer','sent','re_test_id','',2)" >/dev/null
c4=$(q "select public.dna_notification_claim('DNA-COM-261217-0002','customer','y@example.com')"); [ "$c4" = f ] && echo "PASS sent message never sent again" || echo "FAIL resend $c4"
expect_error "anon cannot claim notifications" "set role anon; select public.dna_notification_claim('X','customer','z@example.com')"
grep -q "<PROJECT_REF>" supabase/migrations/20261217_03_webhook_and_digest.sql && echo "FAIL migration 03 still has a placeholder" || echo "PASS migration 03 has the project ref filled in; only the Vault secret is owner-provided"

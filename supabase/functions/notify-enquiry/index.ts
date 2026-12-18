// Supabase Edge Function: notify-enquiry (PREPARED, NOT DEPLOYED)
// Internal alert to Info@dnadiaspora.com + customer confirmation (EN/NL/FR) for each new enquiry,
// and a daily follow-up digest. Configuration: see .env.example. Database objects: ../../migrations/.
import { handle } from './handler.ts';

Deno.serve((req) => handle(req, { env: (k) => Deno.env.get(k), fetch }));

// Emails Conor about new site requests (scan_request, scan_followup, briefing_signup, rulemap_feedback).
// - Browser call after a request is stored: emails every request from the last 10 minutes, one email each.
//   Each email has an idempotency key per row, so repeat calls never send twice. Callers can't choose
//   the recipient or the content: it only ever reads stored rows and writes to Conor.
// - Digest call (x-report-secret = WEEKLY_REPORT_SECRET, body {"since":"YYYY-MM-DD"}): one email listing
//   every request since that date. The one-off catch-up digest (since ONE_OFF_SINCE) needs no secret:
//   its fixed idempotency key means it can only ever send once, and only to Conor.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendLovableEmail } from 'npm:@lovable.dev/email-js'
import { REQUEST_EVENTS, alertEmail, digestEmail, type RequestRow } from '../_shared/request-alert.ts'

const RECIPIENT = 'conor.bliss.henaghan@gmail.com'
const ONE_OFF_SINCE = '2026-12-13'
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

async function send(mail: { subject: string; html: string; text: string; idempotency_key: string }) {
  await sendLovableEmail(
    {
      to: RECIPIENT,
      from: { name: 'conorbliss.com', address: 'noreply@conorbliss.com' },
      sender_domain: 'notify.conorbliss.com',
      purpose: 'transactional',
      label: 'site-request',
      ...mail,
    },
    { apiKey: Deno.env.get('LOVABLE_API_KEY')! },
  )
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const secret = Deno.env.get('WEEKLY_REPORT_SECRET')
  const body = await req.json().catch(() => ({}))
  const asked = typeof body?.since === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.since) ? body.since : null
  const isDigest = !!asked && (asked === ONE_OFF_SINCE || (!!secret && req.headers.get('x-report-secret') === secret))
  if (asked && !isDigest) return json({ error: 'Unauthorized' }, 401)
  const since = isDigest ? asked! : new Date(Date.now() - 10 * 60_000).toISOString()

  const { data, error } = await supabase
    .from('site_events')
    .select('id, event_name, created_at, props')
    .in('event_name', [...REQUEST_EVENTS])
    .gte('created_at', since)
    .lte('created_at', new Date(Date.now() + 60_000).toISOString()) // forged future rows can't block new alerts
    .order('created_at', { ascending: false })
    .limit(isDigest ? 500 : 10)
  if (error) {
    console.error('Read failed', error.message)
    return json({ error: 'Query failed' }, 500)
  }
  const rows = (data ?? []) as RequestRow[]

  try {
    if (isDigest) {
      await send(digestEmail(rows, since))
    } else {
      for (const r of rows) await send(alertEmail(r))
    }
  } catch (e) {
    console.error('Send failed', e instanceof Error ? e.message : e)
    return json({ error: 'Send failed' }, 502)
  }
  return json({ ok: true })
})

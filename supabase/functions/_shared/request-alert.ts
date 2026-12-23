// Pure helpers for the site-request alert emails to Conor (no Deno or npm imports, so vitest can test them).

export const REQUEST_EVENTS = ['scan_request', 'scan_followup', 'briefing_signup', 'rulemap_feedback'] as const

export interface RequestRow {
  id: string
  event_name: string
  created_at: string
  props: Record<string, unknown> | null
}

const KIND: Record<string, string> = {
  scan_request: 'Scan request',
  scan_followup: 'Scan follow-up',
  briefing_signup: 'Briefing signup',
  rulemap_feedback: 'Rules-map feedback',
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : v == null ? '' : JSON.stringify(v).slice(0, max))

/** The site the request is about: url, domain or the email's domain. */
export function siteOf(r: RequestRow): string {
  const p = r.props ?? {}
  const raw = str(p.url) || str(p.domain) || str(p.email).split('@')[1] || ''
  return raw.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')
}

/** Label + value lines for one request, in a fixed order, skipping empty fields. */
export function fieldsOf(r: RequestRow): [string, string][] {
  const p = r.props ?? {}
  const out: [string, string][] = []
  const add = (label: string, v: unknown) => {
    const s = str(v)
    if (s && s !== 'null') out.push([label, s])
  }
  add('Site', p.url ?? p.domain)
  add('Email', p.email)
  add('Action', p.action)
  add('Verdict', p.verdict)
  add('Note', p.note ?? p.message ?? p.feedback)
  add('Topic', p.topic ?? p.card)
  add('Flags', Array.isArray(p.flags) ? p.flags.join(', ') : p.flags)
  if (r.event_name === 'scan_request') out.push(['Profile answered', p.profile ? 'yes' : 'no'])
  return out
}

const stamp = (iso: string) =>
  new Date(iso).toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' }).slice(0, 16)

function block(r: RequestRow): { html: string; text: string } {
  const head = `${KIND[r.event_name] ?? r.event_name} · ${stamp(r.created_at)}`
  const f = fieldsOf(r)
  return {
    html:
      `<p style="margin:16px 0 4px;font-weight:600;color:#0f172a">${esc(head)}</p>` +
      f.map(([k, v]) => `<p style="margin:0 0 2px;color:#334155">${esc(k)}: ${esc(v)}</p>`).join(''),
    text: [head, ...f.map(([k, v]) => `${k}: ${v}`)].join('\n'),
  }
}

const wrap = (inner: string) =>
  `<div style="font-family:-apple-system,Segoe UI,sans-serif;font-size:14px;line-height:22px;max-width:560px">${inner}` +
  `<p style="margin:20px 0 0;color:#64748b;font-size:12px">Sent by conorbliss.com to Conor only. Reply in your own words from your own inbox.</p></div>`

/** One email per new request. */
export function alertEmail(r: RequestRow) {
  const b = block(r)
  const site = siteOf(r)
  return {
    subject: `${KIND[r.event_name] ?? r.event_name}${site ? `: ${site}` : ''}`,
    html: wrap(b.html),
    text: b.text,
    idempotency_key: `site-request-${r.id}`,
  }
}

/** One email listing every request since a date, newest first. */
export function digestEmail(rows: RequestRow[], since: string) {
  const sorted = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const blocks = sorted.map(block)
  const intro = `${rows.length} site request${rows.length === 1 ? '' : 's'} since ${since}.`
  return {
    subject: `Site requests since ${since}: ${rows.length}`,
    html: wrap(`<p style="margin:0 0 8px;color:#0f172a">${esc(intro)}</p>` + blocks.map((b) => b.html).join('')),
    text: [intro, ...blocks.map((b) => b.text)].join('\n\n'),
    idempotency_key: `site-request-digest-${since}`,
  }
}

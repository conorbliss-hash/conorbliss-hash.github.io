import { describe, expect, it } from "vitest";
import { alertEmail, digestEmail, fieldsOf, siteOf, type RequestRow } from "../../supabase/functions/_shared/request-alert";

const row = (over: Partial<RequestRow>): RequestRow => ({
  id: "r1",
  event_name: "scan_request",
  created_at: "2026-12-23T10:05:00Z",
  props: { url: "https://www.example.com/", email: "a@example.com", profile: null },
  ...over,
});

describe("request alert emails", () => {
  it("names the site from url, domain or email", () => {
    expect(siteOf(row({}))).toBe("example.com");
    expect(siteOf(row({ props: { domain: "acme.io" } }))).toBe("acme.io");
    expect(siteOf(row({ props: { email: "x@firm.se" } }))).toBe("firm.se");
  });

  it("lists only fields that are present, in a fixed order", () => {
    const f = fieldsOf(row({ event_name: "scan_followup", props: { action: "call", domain: "acme.io", email: "x@acme.io", note: "hi" } }));
    expect(f).toEqual([["Site", "acme.io"], ["Email", "x@acme.io"], ["Action", "call"], ["Note", "hi"]]);
    expect(fieldsOf(row({ event_name: "rulemap_feedback", props: { verdict: "partly", note: "" } }))).toEqual([["Verdict", "partly"]]);
  });

  it("one email per request, keyed by row so it never sends twice", () => {
    const m = alertEmail(row({}));
    expect(m.subject).toBe("Scan request: example.com");
    expect(m.idempotency_key).toBe("site-request-r1");
    expect(m.text).toContain("Email: a@example.com");
    expect(m.text).toContain("Profile answered: no");
    expect(m.text).toContain("2026-12-23 11:05");
  });

  it("escapes visitor text in the html", () => {
    const m = alertEmail(row({ event_name: "scan_followup", props: { note: "<script>x</script>" } }));
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;script&gt;");
  });

  it("digest lists every request newest first", () => {
    const d = digestEmail([row({ id: "a", created_at: "2026-12-14T09:00:00Z" }), row({ id: "b", created_at: "2026-12-20T09:00:00Z", event_name: "briefing_signup", props: { email: "b@x.com" } })], "2026-12-13");
    expect(d.subject).toBe("Site requests since 2026-12-13: 2");
    expect(d.text.indexOf("Briefing signup")).toBeLessThan(d.text.indexOf("Scan request"));
    expect(d.idempotency_key).toBe("site-request-digest-2026-12-13");
  });
});

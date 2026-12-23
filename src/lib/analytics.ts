type PlausibleEventOptions = {
  props?: Record<string, string | number | boolean | undefined>;
};

declare global {
  interface Window {
    plausible?: (eventName: string, options?: PlausibleEventOptions) => void;
  }
}

const SESSION_KEY = "cb_session_id";

// The Supabase client is only needed to record events, so it is loaded on demand
// instead of being part of the bundle that has to download before the page renders.
let supabasePromise: Promise<typeof import("@/integrations/supabase/client")["supabase"]> | null = null;
const getSupabase = () => {
  supabasePromise ??= import("@/integrations/supabase/client").then((m) => m.supabase);
  return supabasePromise;
};

const getSessionId = () => {
  if (typeof window === "undefined") return null;
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
};

const getDevice = () => {
  if (typeof window === "undefined") return null;
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
};

// Owner and local visits are not counted. Open any page once with ?me on a
// device to mark it as yours (?me=0 undoes it). Local dev servers never count.
// plausible_ignore is Plausible's own opt-out flag, so both counters agree.
const OWNER_KEY = "cb_owner";
export const isOwnVisit = () => {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".local")) return true;
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("me")) {
      if (q.get("me") === "0") {
        localStorage.removeItem(OWNER_KEY);
        localStorage.removeItem("plausible_ignore");
      } else {
        localStorage.setItem(OWNER_KEY, "1");
        localStorage.setItem("plausible_ignore", "true");
      }
    }
    return localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
};

const record = async (
  eventName: string,
  props?: PlausibleEventOptions["props"],
) => {
  if (typeof window === "undefined") return;
  if (isOwnVisit()) return;
  try {
    const supabase = await getSupabase();
    await supabase.from("site_events").insert({
      event_name: eventName,
      path: window.location.pathname,
      referrer: document.referrer || null,
      session_id: getSessionId(),
      device: getDevice(),
      screen_width: window.innerWidth,
      props: props ? JSON.parse(JSON.stringify(props)) : null,
    });
  } catch {
    // analytics must never break the page
  }
};

export const trackEvent = (
  eventName: string,
  props?: PlausibleEventOptions["props"],
) => {
  window.plausible?.(eventName, props ? { props } : undefined);
  void record(eventName, props);
};

/** A ref names a campaign or post (li-post-12, outreach-w50), never a person: short slug only. */
const SOURCE_SLUG = /^[a-z][a-z0-9_-]{0,31}$/;

/**
 * Where a visit came from: ?ref=… (set on our links; untrusted input) or utm_source=…,
 * so outreach and posts can be counted. Anything that is not a short slug (an email,
 * a long id, free text) is dropped, so no emails, ids or free text end up in the events table.
 */
export const visitSource = (search: string): Record<string, string> | undefined => {
  const q = new URLSearchParams(search);
  const ref = (q.get("ref") ?? q.get("utm_source") ?? "").trim().toLowerCase();
  return SOURCE_SLUG.test(ref) ? { ref } : undefined;
};

export const trackPageview = () => {
  void record("pageview", typeof window === "undefined" ? undefined : visitSource(window.location.search));
};

/** After a site request is stored, ask the server to email Conor about it. Best-effort: never blocks the visitor. */
export const notifyRequest = () => {
  if (typeof window === "undefined") return;
  void import("@/integrations/supabase/client")
    .then(({ supabase }) => supabase.functions.invoke("site-request-alert", { body: {} }))
    .catch(() => undefined);
};

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { trackEvent } from "@/lib/analytics";
import type { PackStatus } from "@/lib/answerPack";
import { consentText, EMAIL_OK, siteOf } from "@/lib/contactForm";

// "Report a wrong answer" under each draft. Stored the same way as the follow-up requests: one
// answer_reported row in site_events. Someone who disagrees with an answer is the most useful
// reader, and with no Contact link this is how they push back. Note and email are both optional.

export const ReportAnswer = ({ domain, question, status }: { domain: string; question: string; status: PackStatus }) => {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const site = siteOf(domain);
  const clean = email.trim().toLowerCase();
  // No email is fine. An email must be a real address, and stored only with consent.
  const valid = clean === "" || (EMAIL_OK.test(clean) && consent);
  const id = `iot-report-${question}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || state === "sending") return;
    setState("sending");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { error } = await supabase.from("site_events").insert({
        event_name: "answer_reported",
        path: "/intelligence-on-tap",
        props: { domain: site, question, status, note: note.trim().slice(0, 500) || undefined, email: clean || undefined },
      });
      if (error) throw error;
      trackEvent("Answer reported", { question, status });
      setState("done");
    } catch {
      setState("error");
    }
  };

  if (state === "done") return <p className="text-xs text-muted-foreground">Thanks. I read every report.</p>;

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-xs text-muted-foreground underline-offset-2 hover:text-primary hover:underline">
        Report a wrong answer
      </button>
    );

  return (
    <form onSubmit={submit} className="w-full space-y-2 rounded-md border border-border p-3" aria-label="Report a wrong answer">
      <label htmlFor={`${id}-note`} className="block text-xs font-medium">
        What's wrong with this answer? (optional)
      </label>
      <textarea
        id={`${id}-note`}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
        rows={2}
        className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <label htmlFor={`${id}-email`} className="block text-xs font-medium">
        Your email, if you'd like a reply (optional)
      </label>
      <input
        id={`${id}-email`}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={site ? `you@${site}` : "you@yourcompany.com"}
        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {clean !== "" && (
        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
          <span>{consentText(site)}</span>
        </label>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!valid || state === "sending"}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground disabled:opacity-50"
        >
          {state === "sending" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Send
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted-foreground hover:underline">
          Cancel
        </button>
      </div>
      {state === "error" && <p className="text-xs text-destructive">That didn't save. Try again in a moment.</p>}
    </form>
  );
};

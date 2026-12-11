import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ insert }) } }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

import { AnswerPack } from "@/components/iot/AnswerPack";
import { FollowUp } from "@/components/iot/FollowUp";
import { ReportAnswer } from "@/components/iot/ReportAnswer";
import type { Readiness } from "@/lib/answerPack";

const readiness: Readiness = {
  answered: 1,
  contradicted: 0,
  web: 9,
  total: 20,
  checked: [{ n: 19, id: "features", short: "", status: "answered", note: "", evidence: [{ quote: "We use AI to sort tickets", url: "https://example.com/product" }] }],
};

beforeEach(() => {
  insert.mockReset();
  insert.mockResolvedValue({ error: null });
});

describe("FollowUp", () => {
  it("leads with the turnaround and shows DORA only with finance signals", () => {
    const { unmount } = render(<FollowUp domain="https://example.com" flags={0} only={["questionnaire"]} />);
    const body = screen.getByText(/Got a security or procurement questionnaire/);
    expect(body.textContent).toMatch(/^Back to you within 5 working days, free\./);
    expect(body.textContent).not.toMatch(/DORA/);
    unmount();
    render(<FollowUp domain="https://example.com" flags={0} only={["questionnaire"]} finance />);
    expect(screen.getByText(/Got a security or procurement questionnaire/).textContent).toContain("(plus DORA, for banks and insurers)");
  });

  it("the fixes offer says when first", () => {
    render(<FollowUp domain="https://example.com" flags={1} only={["fix"]} />);
    expect(screen.getByText(/a suggested sentence that makes your pages agree/).textContent).toMatch(/^Within a few days/);
  });

  it("no NDA or other new promise in the copy", () => {
    const { container } = render(<FollowUp domain="https://example.com" flags={1} only={["questionnaire"]} finance />);
    expect(container.textContent).not.toMatch(/NDA|never shared|compliant/i);
  });
});

describe("ReportAnswer", () => {
  it("sends an answer_reported event with domain, question, status and note; no email needed", async () => {
    render(<ReportAnswer domain="https://www.example.com/" question="location" status="contradicted" />);
    fireEvent.click(screen.getByRole("button", { name: "Report a wrong answer" }));
    fireEvent.change(screen.getByLabelText(/What's wrong with this answer/), { target: { value: "  Both are true: EU only.  " } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText("Thanks, report received.");
    expect(insert).toHaveBeenCalledWith({
      event_name: "answer_reported",
      path: "/intelligence-on-tap",
      props: { domain: "example.com", question: "location", status: "contradicted", note: "Both are true: EU only.", email: undefined },
    });
  });

  it("an email is stored only with the same consent line FollowUp uses", async () => {
    render(<ReportAnswer domain="https://example.com" question="audit" status="private" />);
    fireEvent.click(screen.getByRole("button", { name: "Report a wrong answer" }));
    fireEvent.change(screen.getByLabelText(/Your email, if you'd like a reply/), { target: { value: "Me@Example.com" } });
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/Store my email and this website to reply to this\. Used for nothing else; ask and it's deleted\./));
    expect(send).toBeEnabled();
    fireEvent.click(send);
    await waitFor(() => expect(insert).toHaveBeenCalled());
    expect(insert.mock.calls[0][0].props.email).toBe("me@example.com");
  });

  it("says so when it didn't save", async () => {
    insert.mockResolvedValue({ error: { message: "nope" } });
    render(<ReportAnswer domain="https://example.com" question="audit" status="private" />);
    fireEvent.click(screen.getByRole("button", { name: "Report a wrong answer" }));
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText("That didn't save. Try again in a moment.");
  });
});

describe("AnswerPack", () => {
  it("Copy answer copies only the draft; Have ready is shown under it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<AnswerPack readiness={readiness} disagree={0} origin="https://example.com" />);
    expect(screen.getByText("We use AI to sort tickets. (Source: example.com/product)")).toBeInTheDocument();
    expect(screen.getByText("An AI inventory listing every AI feature.", { selector: "p" }).textContent).toBe("Have ready: An AI inventory listing every AI feature.");
    fireEvent.click(screen.getAllByRole("button", { name: /Copy answer/ })[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("We use AI to sort tickets. (Source: example.com/product)"));
    expect(screen.getAllByRole("button", { name: "Report a wrong answer" })).toHaveLength(20);
  });

  it("the tile splits internal records from gaps on the site", () => {
    render(<AnswerPack readiness={readiness} disagree={0} origin="https://example.com" />);
    expect(screen.getByText("11 need your internal records · 8 missing from your site")).toBeInTheDocument();
    expect(screen.queryByText(/can't show/)).toBeNull();
  });

  it("an unreadable trust centre gets one line above the answers; old results without one don't", () => {
    const { unmount } = render(<AnswerPack readiness={readiness} disagree={0} origin="https://example.com" />);
    expect(screen.queryByText(/You have a trust centre/)).toBeNull();
    unmount();
    render(<AnswerPack readiness={readiness} disagree={0} origin="https://example.com" trustCentre={{ url: "https://trust.example.com", readable: false }} />);
    const line = screen.getByText(/You have a trust centre at/);
    expect(line.textContent).toBe(
      "You have a trust centre at https://trust.example.com. It loads with JavaScript, so we couldn't read it. Answers marked 'Check your trust centre' may already be there.",
    );
    expect(screen.getAllByText("[Check your trust centre covers this first.] See our trust centre: https://trust.example.com")).toHaveLength(10);
  });
});

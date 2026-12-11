// Shared by the forms under a scan result (FollowUp, ReportAnswer), so they store and word things the same way.

/** The bare domain from a scan origin ("https://www.example.com/x" -> "example.com"). */
export const siteOf = (domain: string) => domain.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
export const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** The one privacy line for every form that stores an email. */
export const consentText = (site: string) => `Store my email${site ? " and this website" : ""} to reply to this. Used for nothing else; ask and it's deleted.`;

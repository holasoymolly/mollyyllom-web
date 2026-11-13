/**
 * Kit (formerly ConvertKit) forms: the workshops' waitlists and the footer newsletter.
 *
 * The form id is public: it is the same number Kit prints in its own HTML
 * embed, so it lives in code rather than in an env var. While it is empty the
 * page renders the form disabled ("Muy pronto") instead of posting nowhere.
 *
 * From the 12 Jan 2027 reveal, /talleres is the workshops page: the design
 * workshop (sold on /talleres/diseno-con-ia) and the general workshop, whose
 * waitlist form is the only one on that page. Both waitlist forms redirect to
 * /talleres?lista=ok after signup and to /talleres?lista=confirmada after the
 * subscriber confirms by email (set in each form's Settings in Kit); those
 * drive the page's thank-you notice. The newsletter form posts into a hidden
 * iframe instead, so the reader never leaves the page they are on.
 */

/**
 * "Lista de espera · Talleres (web)": the design workshop's waitlist from
 * 15 Dec 2026 to the reveal. No longer rendered once /talleres became the
 * workshops page; the list itself stays in Kit (it receives the USD 97 code).
 */
export const KIT_WAITLIST_FORM_ID: string = '10170146';

/**
 * Waitlist of the general workshop (out in March 2027). Not created in Kit
 * yet: paste the id here once the form exists, with the same redirects as above.
 */
export const KIT_GENERAL_WAITLIST_FORM_ID: string = '';

/** "Newsletter · Web (footer)": shows its own success state, no redirect. */
export const KIT_NEWSLETTER_FORM_ID: string = '10170155';

export const kitFormAction = (formId: string) =>
  `https://app.kit.com/forms/${formId}/subscriptions`;

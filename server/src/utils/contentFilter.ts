/**
 * Basic content safety checks for review text.
 * Defamation-risk mitigation: we block personal contact info and full names
 * of individuals are discouraged via guidelines (can't reliably detect).
 */

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
const URL_RE = /(https?:\/\/|www\.)\S+/i;

export function checkReviewContent(text: string): string | null {
  if (EMAIL_RE.test(text)) {
    return 'Reviews cannot contain email addresses. Please remove any personal contact information.';
  }
  if (PHONE_RE.test(text)) {
    return 'Reviews cannot contain phone numbers. Please remove any personal contact information.';
  }
  if (URL_RE.test(text)) {
    return 'Reviews cannot contain links.';
  }
  return null;
}

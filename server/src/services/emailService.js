/**
 * Email abstraction — no provider wired in MVP.
 * Swap implementation later without touching callers.
 */
export async function sendEmail({ to, subject, html, text }) {
  if (process.env.NODE_ENV === 'development') {
    console.log('[email:stub]', { to, subject, text: text || html?.slice?.(0, 80) });
  }
  return { queued: false, stub: true };
}

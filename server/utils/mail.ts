/** Thin wrapper around Resend's transactional API (https://resend.com/docs/api-reference/emails/send-email). */
export interface MailMessage {
  from: string
  to: string | string[]
  replyTo?: string
  subject: string
  html: string
  text: string
  attachments?: { filename: string; content: Buffer }[]
}

export async function sendMail(apiKey: string, msg: MailMessage): Promise<void> {
  await $fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: {
      from: msg.from,
      to: msg.to,
      reply_to: msg.replyTo,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      attachments: msg.attachments?.map((a) => ({ filename: a.filename, content: a.content.toString('base64') })),
    },
    timeout: 10_000,
    retry: 1,
    retryDelay: 500,
  })
}

/** Pull Resend's error message out of a failed $fetch, for the server log */
export function mailErrorDetail(err: unknown): string {
  const e = err as { statusCode?: number; data?: { message?: string; name?: string }; message?: string }
  return [e.statusCode, e.data?.name, e.data?.message ?? e.message].filter(Boolean).join(' · ')
}

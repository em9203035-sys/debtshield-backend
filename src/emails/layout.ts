export function baseEmailLayout(input: {
  title: string;
  eyebrow?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}) {
  const ctaHtml =
    input.ctaLabel && input.ctaUrl
      ? `
        <div style="margin: 28px 0;">
          <a
            href="${input.ctaUrl}"
            style="
              display:inline-block;
              background:#111827;
              color:#ffffff;
              text-decoration:none;
              padding:12px 18px;
              border-radius:10px;
              font-weight:600;
            "
          >
            ${input.ctaLabel}
          </a>
        </div>
      `
      : "";

  return `
  <!doctype html>
  <html>
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${input.title}</title>
    </head>
    <body style="margin:0; padding:0; background:#f3f4f6; font-family:Arial, Helvetica, sans-serif; color:#111827;">
      <div style="max-width:640px; margin:0 auto; padding:32px 16px;">
        <div style="background:#ffffff; border-radius:18px; overflow:hidden; box-shadow:0 8px 30px rgba(0,0,0,0.08);">
          <div style="background:linear-gradient(135deg,#111827,#1f2937); padding:24px 28px; color:#ffffff;">
            <div style="font-size:12px; letter-spacing:0.12em; text-transform:uppercase; opacity:0.8;">
              ${input.eyebrow ?? "Protected Transaction Infrastructure"}
            </div>
            <h1 style="margin:10px 0 0; font-size:24px; line-height:1.3;">
              ${input.title}
            </h1>
          </div>

          <div style="padding:28px;">
            ${input.bodyHtml}
            ${ctaHtml}
          </div>

          <div style="padding:18px 28px; border-top:1px solid #e5e7eb; font-size:12px; color:#6b7280;">
            ${input.footerNote ?? "This message was sent by your protected transaction system."}
          </div>
        </div>
      </div>
    </body>
  </html>
  `;
}

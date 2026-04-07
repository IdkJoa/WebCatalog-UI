export type SubscriberEmailImage = {
  alt: string
  src: string
}

export type BuildSubscriberEmailHtmlInput = {
  accentColor: string
  body: string
  ctaLabel: string
  ctaUrl: string
  footerNote: string
  headline: string
  images: SubscriberEmailImage[]
  preheader: string
  subject: string
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function escapeAttribute(value: string) {
  return escapeHtml(value).replace(/`/g, '&#96;')
}

function normalizeAccentColor(value: string) {
  const trimmed = value.trim()

  if (/^#[0-9a-f]{3,8}$/i.test(trimmed)) {
    return trimmed
  }

  return '#7b83ff'
}

function bodyToParagraphs(body: string) {
  const safeBody = body.trim()

  if (!safeBody) {
    return ''
  }

  return safeBody
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 14px;color:#dfe7ff;font-size:16px;line-height:1.7;">${escapeHtml(
          paragraph,
        ).replace(/\n/g, '<br>')}</p>`,
    )
    .join('')
}

function buildGalleryRows(images: SubscriberEmailImage[]) {
  if (images.length === 0) {
    return ''
  }

  const rows: string[] = []

  for (let index = 0; index < images.length; index += 2) {
    const rowImages = images.slice(index, index + 2)
    const cells = rowImages
      .map(
        (image) => `
          <td width="50%" style="padding:0 8px 16px 8px;vertical-align:top;">
            <img
              src="${escapeAttribute(image.src)}"
              alt="${escapeAttribute(image.alt)}"
              width="100%"
              style="display:block;width:100%;height:auto;border:0;border-radius:18px;object-fit:cover;"
            />
          </td>
        `,
      )
      .join('')

    const fillers = rowImages.length === 1 ? '<td width="50%" style="padding:0 8px 16px 8px;"></td>' : ''

    rows.push(`<tr>${cells}${fillers}</tr>`)
  }

  return `
    <tr>
      <td style="padding:0 24px 8px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          ${rows.join('')}
        </table>
      </td>
    </tr>
  `
}

function buildInfoCard(label: string, value: string, accentColor: string) {
  return `
    <table
      role="presentation"
      width="100%"
      cellspacing="0"
      cellpadding="0"
      border="0"
      style="background:#0e1730;border:1px solid rgba(145,165,255,0.12);border-radius:18px;"
    >
      <tr>
        <td style="padding:14px 16px;">
          <div style="color:rgba(214,225,255,0.58);font-size:11px;letter-spacing:0.12em;text-transform:uppercase;">
            ${escapeHtml(label)}
          </div>
          <div style="margin-top:6px;color:${accentColor};font-size:14px;font-weight:700;line-height:1.5;">
            ${escapeHtml(value)}
          </div>
        </td>
      </tr>
    </table>
  `
}

export function buildSubscriberEmailHtml(input: BuildSubscriberEmailHtmlInput) {
  const accentColor = normalizeAccentColor(input.accentColor)
  const subject = input.subject.trim() || input.headline.trim() || 'Newsletter'
  const heroImage = input.images[0]
  const galleryImages = input.images.slice(1, 5)

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background:#02060f;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(input.preheader.trim() || input.headline.trim() || subject)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#02060f;">
      <tr>
        <td align="center" style="padding:28px 16px 36px;">
          <table
            role="presentation"
            width="100%"
            cellspacing="0"
            cellpadding="0"
            border="0"
            style="max-width:680px;background:#091120;border:1px solid rgba(123,131,255,0.18);border-radius:30px;overflow:hidden;box-shadow:0 28px 90px rgba(2,6,18,0.56);"
          >
            <tr>
              <td style="height:9px;background:${accentColor};line-height:9px;font-size:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="padding:26px 30px 12px;">
                <div style="display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:rgba(123,131,255,0.14);color:${accentColor};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">
                  Midnight Slate Subscribers
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:16px;">
                  <tr>
                    <td style="vertical-align:top;padding-right:14px;">
                      <h1 style="margin:0 0 12px;color:#f4f7ff;font-family:Arial,Helvetica,sans-serif;font-size:34px;line-height:1.08;letter-spacing:-0.04em;">
                        ${escapeHtml(input.headline.trim() || subject)}
                      </h1>
                      ${bodyToParagraphs(input.body)}
                    </td>
                    <td width="220" style="vertical-align:top;">
                      ${buildInfoCard('Campaign', subject, accentColor)}
                      <div style="height:10px;line-height:10px;font-size:0;">&nbsp;</div>
                      ${buildInfoCard('Images attached', String(input.images.length), accentColor)}
                      <div style="height:10px;line-height:10px;font-size:0;">&nbsp;</div>
                      ${buildInfoCard('CTA', input.ctaLabel.trim() || 'Read more', accentColor)}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            ${
              heroImage
                ? `<tr>
              <td style="padding:10px 30px 18px 30px;">
                <img
                  src="${escapeAttribute(heroImage.src)}"
                  alt="${escapeAttribute(heroImage.alt)}"
                  width="100%"
                  style="display:block;width:100%;height:auto;border:0;border-radius:22px;object-fit:cover;box-shadow:0 20px 50px rgba(2,6,18,0.34);"
                />
              </td>
            </tr>`
                : ''
            }
            <tr>
              <td style="padding:0 30px 18px 30px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="border-radius:999px;background:${accentColor};box-shadow:0 10px 28px rgba(123,131,255,0.26);">
                      <a
                        href="${escapeAttribute(input.ctaUrl.trim() || '#')}"
                        style="display:inline-block;padding:14px 24px;color:#050b18;font-size:15px;font-weight:700;text-decoration:none;border-radius:999px;"
                      >
                        ${escapeHtml(input.ctaLabel.trim() || 'Read more')}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            ${buildGalleryRows(galleryImages)}
            <tr>
              <td style="padding:0 30px 30px 30px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#0d1730;border-radius:18px;border:1px solid rgba(145,165,255,0.08);">
                  <tr>
                    <td style="padding:16px 18px;">
                      <p style="margin:0;color:rgba(214,225,255,0.68);font-size:12px;line-height:1.7;">
                  ${escapeHtml(input.footerNote.trim())}
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

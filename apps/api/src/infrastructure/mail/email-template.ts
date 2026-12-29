export const EMAIL_LOGO_CID = 'mcollection-logo';

type EmailContent = {
  title: string;
  greeting: string;
  description: string;
  code?: string;
  action?: { label: string; url: string };
  details: string;
  warning: string;
};

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]!,
  );
}

export function renderEmail(content: EmailContent): { html: string; text: string } {
  const { title, greeting, description, code, details, warning, action } = content;

  const safe = {
    title: escapeHtml(title),
    greeting: escapeHtml(greeting),
    description: escapeHtml(description),
    code: escapeHtml(code ?? ''),
    details: escapeHtml(details),
    warning: escapeHtml(warning),
  };

  if (action && !/^https?:\/\//.test(action.url)) {
    throw new Error('Invalid email action URL');
  }

  return {
    text: `${title}\n\n${greeting}\n\n${description}\n\n${
      action ? `${action.label}: ${action.url}` : (code ?? '')
    }\n\n${details}\n\n${warning}\n\nTrân trọng,\nĐội ngũ MCollection`,

    html: `
      <!doctype html>
      <html lang="vi">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>${safe.title}</title>
        </head>
        <body style="margin:0;padding:0;background:#f4f7fa;font-family:Arial,Helvetica,sans-serif;color:#172b45;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f7fa;">
            <tr>
              <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;">
                  <tr>
                    <td style="padding:0 0 20px;">
                      <img
                        src="cid:${EMAIL_LOGO_CID}"
                        width="40"
                        height="29"
                        alt=""
                        style="vertical-align:middle;border:0;"
                      >
                      <span style="font-size:22px;font-weight:bold;vertical-align:middle;color:#172b45;">
                        MCollection
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="background:#009efb;padding:30px 28px;color:#ffffff;font-size:24px;line-height:1.3;font-weight:bold;">
                      ${safe.title}
                    </td>
                  </tr>
                  <tr>
                    <td style="background:#ffffff;padding:28px;border:1px solid #e3e8ef;border-top:0;font-size:15px;line-height:1.6;">
                      <p style="margin:0 0 16px;">${safe.greeting}</p>
                      <p style="margin:0 0 18px;">${safe.description}</p>

                      ${
                        action
                          ? `<p style="margin:24px 0;text-align:center;">
                              <a href="${escapeHtml(action.url)}" style="display:inline-block;background:#009efb;color:#ffffff;padding:13px 24px;text-decoration:none;border-radius:6px;font-weight:bold;">
                                ${escapeHtml(action.label)}
                              </a>
                            </p>`
                          : `<p style="margin:22px 0;text-align:center;font-size:30px;line-height:1.2;letter-spacing:5px;font-weight:bold;color:#172b45;">
                              ${safe.code}
                            </p>`
                      }

                      <p style="margin:0 0 16px;">${safe.details}</p>
                      <p style="margin:0 0 24px;">${safe.warning}</p>

                      <p style="margin:0;">
                        Trân trọng,<br>
                        <strong>Đội ngũ MCollection</strong>
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:20px 4px;color:#718096;font-size:12px;line-height:1.5;">
                      Email tự động từ MCollection.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>`,
  };
}

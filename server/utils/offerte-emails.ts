/**
 * HTML e-mails for an offerte request: the notification to René and the confirmation to the customer.
 * Email-client rules apply here, not web rules: table layout, inline styles, no SVG, no web fonts,
 * absolute image URLs. Colours follow docs/brand-guidelines.md.
 */
import { dienstLabels, periodeLabels, type OfferteData } from '#shared/offerte';
import { site } from '../../app/content/site';

const c = {
  black: '#000000',
  page: '#F2F2F3',
  card: '#FFFFFF',
  muted: '#535353',
  hairline: '#D9D9DC',
  accent: '#D8973C',
};
const font =
  "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, Arial, sans-serif";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        ch
      ]!,
  );
/** Escape and keep line breaks (Outlook ignores white-space: pre-wrap) */
const escLines = (s: string) => esc(s).replace(/\r?\n/g, '<br>');

const telHref = (phone: string) =>
  'tel:' + phone.replace(/^0(?!0)/, '+31').replace(/^0031/, '+31');
/** Normalised input (0612345678 / +31612345678) → national format, mobiles grouped as 06 12 34 56 78 */
const phoneDisplay = (phone: string) => {
  const national = phone.replace(/^(\+|00)31/, '0');
  return /^06\d{8}$/.test(national)
    ? national.replace(/^(06)(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5')
    : national;
};
const werkList = (d: OfferteData) =>
  d.werk.map((w) => dienstLabels[w]).join(', ');

// ── building blocks ─────────────────────────────────────────────────────────

function layout(opts: {
  siteUrl: string;
  preheader: string;
  title: string;
  body: string;
}): string {
  const { siteUrl, preheader, title, body } = opts;
  const a = site.address;
  return `<!doctype html>
<html lang="nl" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<meta name="format-detection" content="telephone=no, address=no, email=no">
<title>${esc(title)}</title>
<style>
  @media (max-width: 620px) {
    .px { padding-left: 24px !important; padding-right: 24px !important; }
    .h1 { font-size: 24px !important; line-height: 30px !important; }
    .btn { display: block !important; width: 100% !important; box-sizing: border-box; text-align: center !important; }
    .btn-gap { display: block !important; height: 12px !important; width: auto !important; }
    .label { display: block !important; width: auto !important; padding-bottom: 2px !important; }
    .value { display: block !important; padding-top: 0 !important; border-top: 0 !important; }
  }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
</style>
</head>
<body style="margin:0;padding:0;background:${c.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.page};">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
      <tr><td class="px" bgcolor="${c.black}" style="background:${c.black};padding:36px 48px 32px;border-radius:16px 16px 0 0;">
        <a href="${siteUrl}" style="text-decoration:none;"><img src="${siteUrl}/email/logo.png" width="176" height="119" alt="RT Schilderwerken — René van der Tuijn" style="display:block;border:0;outline:none;width:176px;height:auto;color:#F2F2F3;font:600 18px ${font};"></a>
      </td></tr>
      <tr><td bgcolor="${c.accent}" style="background:${c.accent};height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>
      <tr><td class="px" bgcolor="${c.card}" style="background:${c.card};padding:40px 48px 44px;font-family:${font};color:${c.black};border-radius:0 0 16px 16px;">
        ${body}
      </td></tr>
      <tr><td class="px" style="padding:28px 48px 0;font-family:${font};font-size:13px;line-height:20px;color:${c.muted};">
        <strong style="color:${c.black};font-weight:600;">${esc(site.name)}</strong> · ${esc(site.owner)}<br>
        ${esc(a.street)}, ${esc(a.postalCode)} ${esc(a.city)}<br>
        <a href="${site.phone.href}" style="color:${c.muted};text-decoration:none;">${esc(site.phone.display)}</a> ·
        <a href="mailto:${site.email}" style="color:${c.muted};text-decoration:none;">${esc(site.email)}</a> ·
        <a href="${siteUrl}" style="color:${c.muted};text-decoration:none;">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a><br>
        KvK ${esc(site.kvk)} · BTW ${esc(site.btw)}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const eyebrow = (text: string) =>
  `<p style="margin:0 0 10px;font-size:12px;line-height:16px;letter-spacing:0.12em;text-transform:uppercase;font-weight:600;color:${c.muted};">${esc(text)}</p>`;

const h1 = (text: string) =>
  `<h1 class="h1" style="margin:0 0 20px;font-size:28px;line-height:34px;font-weight:600;letter-spacing:-0.01em;color:${c.black};">${esc(text)}</h1>`;

const p = (html: string, extra = '') =>
  `<p style="margin:0 0 16px;font-size:16px;line-height:25px;color:${c.black};${extra}">${html}</p>`;

function button(
  href: string,
  label: string,
  variant: 'accent' | 'outline' = 'accent',
) {
  const style =
    variant === 'accent'
      ? `background:${c.accent};color:${c.black};border:1px solid ${c.accent};`
      : `background:${c.card};color:${c.black};border:1px solid ${c.black};`;
  return `<a class="btn" href="${href}" style="${style}display:inline-block;padding:13px 24px;border-radius:999px;font-family:${font};font-size:15px;line-height:20px;font-weight:600;text-decoration:none;">${esc(label)}</a>`;
}

const buttons = (...btns: string[]) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px;width:100%;"><tr><td>${btns.join(
    '<span class="btn-gap" style="display:inline-block;width:10px;"></span>',
  )}</td></tr></table>`;

function details(rows: [label: string, valueHtml: string][]) {
  const tr = rows
    .map(
      ([label, value], i) => `<tr>
  <td class="label" valign="top" width="128" style="padding:12px 16px 12px 0;${i ? `border-top:1px solid ${c.hairline};` : ''}font-size:14px;line-height:21px;color:${c.muted};">${esc(label)}</td>
  <td class="value" valign="top" style="padding:12px 0;${i ? `border-top:1px solid ${c.hairline};` : ''}font-size:15px;line-height:22px;color:${c.black};">${value}</td>
</tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;border-top:1px solid ${c.black};border-bottom:1px solid ${c.hairline};">${tr}</table>`;
}

const quote = (text: string) =>
  `<div style="margin:24px 0 0;padding:18px 20px;background:${c.page};border-radius:8px;font-size:15px;line-height:24px;color:${c.black};">${escLines(text)}</div>`;

const link = (href: string, text: string) =>
  `<a href="${href}" style="color:${c.black};text-decoration:underline;text-decoration-color:${c.accent};text-underline-offset:3px;">${esc(text)}</a>`;

// ── 1. notification to René ─────────────────────────────────────────────────

export function offerteNotification(d: OfferteData, siteUrl: string, photoCount: number) {
  const subject = `Offerteaanvraag — ${d.naam}, ${d.plaats}`;
  const fotos = photoCount
    ? `${photoCount} (in bijlage)`
    : "Geen foto's meegestuurd";

  const body = [
    eyebrow('Nieuwe offerteaanvraag'),
    h1(`${d.naam} uit ${d.plaats}`),
    p(
      `${esc(werkList(d))} · ${esc(periodeLabels[d.periode])}`,
      `color:${c.muted};margin:0;`,
    ),
    details([
      ['Naam', esc(d.naam)],
      ['Telefoon', link(telHref(d.telefoon), phoneDisplay(d.telefoon))],
      ['E-mail', link(`mailto:${d.email}`, d.email)],
      ['Plaats', esc(d.plaats)],
      ['Werk', esc(werkList(d))],
      ['Periode', esc(periodeLabels[d.periode])],
      ["Foto's", fotos],
    ]),
    quote(d.omschrijving),
    buttons(
      button(telHref(d.telefoon), `Bel ${d.naam.split(' ')[0]}`),
      button(
        `mailto:${d.email}?subject=${encodeURIComponent(`Uw offerteaanvraag — ${site.name}`)}`,
        'Mail terug',
        'outline',
      ),
    ),
    p(
      'Beantwoorden van deze e-mail gaat direct naar de klant.',
      `margin:12px 0 0;font-size:13px;line-height:20px;color:${c.muted};`,
    ),
  ].join('\n');

  const text = [
    'Nieuwe offerteaanvraag',
    '',
    `Naam: ${d.naam}`,
    `Telefoon: ${d.telefoon}`,
    `E-mail: ${d.email}`,
    `Plaats: ${d.plaats}`,
    `Werk: ${werkList(d)}`,
    `Periode: ${periodeLabels[d.periode]}`,
    `Foto's: ${photoCount ? `${photoCount} (in bijlage)` : 'geen'}`,
    '',
    d.omschrijving,
  ].join('\n');

  return {
    subject,
    text,
    html: layout({
      siteUrl,
      title: subject,
      preheader: `${werkList(d)} · ${phoneDisplay(d.telefoon)}`,
      body,
    }),
  };
}

// ── 2. confirmation to the customer ─────────────────────────────────────────

export function offerteConfirmation(d: OfferteData, siteUrl: string) {
  const subject = `Uw offerteaanvraag is ontvangen — ${site.name}`;
  const firstName = d.naam.split(' ')[0];

  // The free-text description is deliberately not echoed back: this mail goes to an address
  // anyone can type in, so it should carry as little visitor-written text as possible.
  const body = [
    eyebrow('Aanvraag ontvangen'),
    h1(`Bedankt, ${firstName}.`),
    p(
      'Uw aanvraag is goed aangekomen. Binnen 2 werkdagen bel ik u terug om een afspraak te maken.',
    ),
    p(
      'Dan kom ik vrijblijvend langs om op te meten en te kijken wat er nodig is. Daarna krijgt u van mij een vaste prijs, zonder verrassingen achteraf.',
    ),
    details([
      ['Werk', esc(werkList(d))],
      ['Plaats', esc(d.plaats)],
      ['Periode', esc(periodeLabels[d.periode])],
      ['Ik bel u op', esc(phoneDisplay(d.telefoon))],
    ]),
    p(
      "Wil je nog iets toevoegen, of foto's van het werk sturen? Beantwoord deze e-mail gewoon.",
      'margin:28px 0 0;',
    ),
    buttons(button(site.phone.href, `Bel René · ${site.phone.display}`)),
    p(
      `Met vriendelijke groet,<br><strong style="font-weight:600;">${esc(site.owner)}</strong><br><span style="color:${c.muted};">${esc(site.name)}</span>`,
      'margin:24px 0 0;',
    ),
  ].join('\n');

  const text = [
    `Bedankt, ${firstName}.`,
    '',
    'Uw aanvraag is goed aangekomen. Binnen 2 werkdagen bel ik u terug om een afspraak te maken.',
    'Dan kom ik vrijblijvend langs om op te meten. Daarna krijgt u van mij een vaste prijs.',
    '',
    `Werk: ${werkList(d)}`,
    `Plaats: ${d.plaats}`,
    `Periode: ${periodeLabels[d.periode]}`,
    `Ik bel u op: ${phoneDisplay(d.telefoon)}`,
    '',
    "Wil je nog iets toevoegen, of foto's sturen? Beantwoord deze e-mail gewoon.",
    `Liever direct bellen: ${site.phone.display}`,
    '',
    'Met vriendelijke groet,',
    site.owner,
    site.name,
    '',
    `${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
    `${site.phone.display} · ${site.email} · ${siteUrl.replace(/^https?:\/\//, '')}`,
    `KvK ${site.kvk} · BTW ${site.btw}`,
  ].join('\n');

  return {
    subject,
    text,
    html: layout({
      siteUrl,
      title: subject,
      preheader: 'Ik bel u binnen 2 werkdagen terug om een afspraak te maken.',
      body,
    }),
  };
}

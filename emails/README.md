# Emails

Templates for Brevo, composed from the Figma frames "EMAIL CONFIRMATION ES/EN" (page IG FEED): Overused Grotesk, ink on the site canvas (#fcfbfb), uppercase, the frame's hairlines and crosshairs, 600 px wide.
Paste them in Brevo with **Templates > New template > Code your own**, and fill in
the subject, preview text and sender (Stint Foundry <hello@stintfoundry.com>) in
the template settings. They use
Brevo's template language: `{{ contact.PRODUCT }}` (pieces the person asked about)
and `{{ unsubscribe }}` (required unsubscribe link).

| File              | Subject            | Preview text                                                     | Sent                                                  |
| ----------------- | ------------------ | ---------------------------------------------------------------- | ----------------------------------------------------- |
| `welcome.en.html` | You're on the list | Thanks for signing up. We'll email you before the store opens.   | When someone joins the notify list, if LOCALE is `en` |
| `welcome.es.html` | Estás en la lista  | Gracias por apuntarte. Te escribiremos antes de abrir la tienda. | When someone joins the notify list, if LOCALE is `es` |

The automation (Brevo > Automations): start when a contact is added to the list
`HEAT_01`, split by the attribute LOCALE, and send the matching template.

The logo is `public/email/logo.png` (240 px wide, shown at 72 px), uploaded to Brevo's
image library:
`https://img.mailinblue.com/13031355/images/content_library/original/6b14180d53dd986d355eea1a.png`.

Fonts: Overused Grotesk loads from the site (`public/email/fonts`, so it needs a deploy
before the emails use it) in Apple Mail, iOS Mail, Outlook for Mac and Thunderbird.
Gmail and Outlook for Windows ignore web fonts and show Helvetica or Arial.

Other images: `public/email/cross.png` (the hairline with its two crosshairs, 1200 × 20,
shown at 600 × 10), served from the site.

Fill in the owner name and postal address in the footer of both templates (the same
data as `src/lib/legal.ts`) before using them.

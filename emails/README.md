# Emails

Templates for Brevo, in the site's style (IBM Plex Mono, ink on canvas, uppercase).
Paste them in Brevo with **Templates > New template > Code your own**, and fill in
the subject, preview text and sender (Stint Foundry <hello@stintfoundry.com>) in
the template settings. They use
Brevo's template language: `{{ contact.PRODUCT }}` (pieces the person asked about)
and `{{ unsubscribe }}` (required unsubscribe link).

| File | Subject | Preview text | Sent |
| --- | --- | --- | --- |
| `welcome.en.html` | You're on the list for HEAT_01 | Thanks for signing up. We'll email you before the store opens. | When someone joins the notify list, if LOCALE is `en` |
| `welcome.es.html` | Estás en la lista de HEAT_01 | Gracias por apuntarte. Te escribiremos antes de abrir la tienda. | When someone joins the notify list, if LOCALE is `es` |

The automation (Brevo > Automations): start when a contact is added to the list
`HEAT_01`, split by the attribute LOCALE, and send the matching template.

The logo is `public/email/logo.png` (240 px wide, shown at 72 px), uploaded to Brevo's
image library:
`https://img.mailinblue.com/13031355/images/content_library/original/6b14180d53dd986d355eea1a.png`.

Fonts: IBM Plex Mono only loads in Apple Mail and a few other clients; Gmail and
Outlook ignore web fonts. The stack falls back to the closest system monospace
(SF Mono / Menlo on Apple, Consolas on Windows) before Courier New.

import type { Locale } from "@/i18n/routing";
import { LEGAL_OWNER as o } from "@/lib/legal";

/*
 * Legal texts, in Spanish (the binding version) and English. Owner data comes
 * from src/lib/legal.ts. Drafts: have them reviewed before launch.
 */

export type LegalSection = { heading: string; body: (string | string[])[] };
export type LegalKey = "notice" | "privacy" | "cookies";

const owner = {
  es: [
    `Titular: ${o.name}`,
    `NIF: ${o.nif}`,
    `Domicilio: ${o.address}`,
    `Correo electrónico: ${o.email}`,
    `Sitio web: ${o.site}`,
  ],
  en: [
    `Owner: ${o.name}`,
    `Tax ID (NIF): ${o.nif}`,
    `Address: ${o.address}`,
    `Email: ${o.email}`,
    `Website: ${o.site}`,
  ],
};

const docs: Record<LegalKey, Record<Locale, LegalSection[]>> = {
  notice: {
    es: [
      {
        heading: "Datos identificativos",
        body: [
          "En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de los datos del titular de este sitio web:",
          owner.es,
        ],
      },
      {
        heading: "Objeto",
        body: [
          `${o.site} es la tienda online de Stint Foundry, marca de joyería de acero. A través de este sitio se informa sobre sus productos y, cuando la tienda esté activa, se pueden comprar. Las compras se rigen por las condiciones de venta publicadas en este sitio.`,
        ],
      },
      {
        heading: "Condiciones de uso",
        body: [
          "El acceso a este sitio es libre y gratuito. Quien lo usa se compromete a hacerlo de forma lícita, sin dañar el sitio ni impedir que otros lo usen, y sin introducir programas o código malicioso.",
        ],
      },
      {
        heading: "Propiedad intelectual e industrial",
        body: [
          "La marca Stint Foundry, sus logotipos, los textos, las fotografías, los diseños y el código de este sitio pertenecen al titular o se usan con permiso de sus autores. No se permite reproducirlos, distribuirlos o transformarlos, total o parcialmente, sin autorización expresa por escrito.",
        ],
      },
      {
        heading: "Responsabilidad",
        body: [
          "El titular trabaja para que la información del sitio sea correcta y esté actualizada, pero no garantiza que el sitio esté disponible sin interrupciones ni libre de errores. Los enlaces a sitios de terceros se ofrecen solo como referencia; el titular no responde de su contenido.",
        ],
      },
      {
        heading: "Legislación y jurisdicción",
        body: [
          "Este aviso legal se rige por la legislación española. Si eres consumidor, cualquier conflicto se resolverá en los juzgados de tu domicilio. También puedes usar la plataforma europea de resolución de litigios en línea: ec.europa.eu/consumers/odr.",
        ],
      },
    ],
    en: [
      {
        heading: "Owner details",
        body: [
          "In accordance with article 10 of Spanish Law 34/2002 on information society services and e-commerce (LSSI-CE), these are the details of the owner of this website:",
          owner.en,
        ],
      },
      {
        heading: "Purpose",
        body: [
          `${o.site} is the online store of Stint Foundry, a steel jewellery brand. The site presents its products and, once the store is open, lets you buy them. Purchases are governed by the terms of sale published on this site.`,
        ],
      },
      {
        heading: "Terms of use",
        body: [
          "Access to this site is free. You agree to use it lawfully, without damaging it or preventing others from using it, and without introducing malicious software or code.",
        ],
      },
      {
        heading: "Intellectual and industrial property",
        body: [
          "The Stint Foundry brand, its logos, texts, photographs, designs and the code of this site belong to the owner or are used with their authors' permission. They may not be reproduced, distributed or transformed, in whole or in part, without express written permission.",
        ],
      },
      {
        heading: "Liability",
        body: [
          "The owner works to keep the information on this site accurate and up to date, but does not guarantee that the site will be available without interruption or free of errors. Links to third-party sites are provided for reference only; the owner is not responsible for their content.",
        ],
      },
      {
        heading: "Law and jurisdiction",
        body: [
          "This legal notice is governed by Spanish law. If you are a consumer, any dispute will be settled by the courts of your place of residence. You can also use the EU online dispute resolution platform: ec.europa.eu/consumers/odr.",
        ],
      },
    ],
  },

  privacy: {
    es: [
      {
        heading: "Responsable del tratamiento",
        body: [owner.es],
      },
      {
        heading: "Qué datos tratamos y para qué",
        body: [
          [
            "Lista de aviso. Si nos dejas tu email para que te avisemos cuando abra la tienda, salga una pieza nueva o esté lista la que te interesa, lo usamos solo para eso, junto con la fecha, el idioma, tu país y, si nos lo indicas, la pieza y el largo que te interesan. Base legal: tu consentimiento. Lo guardamos hasta que te des de baja (cada email incluye un enlace para hacerlo) o nos lo pidas.",
            "Estadísticas de visitas. Contamos cuántas personas visitan la web, qué páginas ven, desde qué país y con qué tipo de dispositivo, con Vercel Web Analytics. No usa cookies ni guarda nada en tu dispositivo, y los datos se ven solo de forma agregada, sin identificarte. Base legal: nuestro interés legítimo en saber cómo se usa la web para mejorarla.",
            "Analítica de uso, solo si la aceptas. Con PostHog vemos qué páginas visitas, por dónde navegas, qué pulsas y hasta qué paso llega una compra, y podemos ver grabaciones de la sesión en las que no aparece lo que escribes en los campos. Te reconocemos con un identificador aleatorio, nunca con tu nombre ni tu email; si llegas al pago, ese identificador acompaña a la compra para saber en qué paso se queda. Base legal: tu consentimiento, que puedes retirar cuando quieras desde el enlace Cookies del pie de página. Lo guardamos un máximo de un año.",
            "Contacto. Si nos escribes, usamos tus datos para responderte. Base legal: tu consentimiento al escribirnos. Los guardamos el tiempo necesario para atender tu consulta.",
            "Pedidos. Cuando la tienda esté activa, usaremos tu nombre, dirección, email y teléfono para gestionar tu compra, el envío, la facturación y las devoluciones. Base legal: la ejecución del contrato de compraventa y el cumplimiento de obligaciones legales. Los guardamos durante los plazos que exige la normativa fiscal y mercantil.",
          ],
          "La cesta de la compra se guarda solo en tu navegador; no la recibimos.",
        ],
      },
      {
        heading: "A quién se comunican",
        body: [
          "No vendemos ni cedemos tus datos a terceros, salvo obligación legal. Para prestar el servicio, algunos proveedores tratan datos por nuestra cuenta, con contratos que los obligan a protegerlos:",
          [
            `Alojamiento web y estadísticas de visitas: ${o.hosting}.`,
            `Envío de emails y gestión de la lista de aviso: ${o.emailProvider}.`,
            "Analítica de uso (solo si la aceptas): PostHog, con los datos alojados en la Unión Europea.",
            "Protección del formulario de aviso contra bots: Cloudflare (Turnstile), que analiza señales técnicas de tu navegador al enviarlo para comprobar que lo envía una persona. Base legal: nuestro interés legítimo en evitar abusos.",
            "Plataforma de la tienda y pagos (cuando esté activa): Shopify y su pasarela de pago.",
            "Empresas de transporte, para entregarte los pedidos.",
          ],
          "Si alguno de estos proveedores trata datos fuera del Espacio Económico Europeo, lo hace con las garantías que exige el RGPD (decisiones de adecuación o cláusulas contractuales tipo).",
        ],
      },
      {
        heading: "Tus derechos",
        body: [
          `Puedes pedir acceso a tus datos, su rectificación o supresión, oponerte a su tratamiento, limitarlo, solicitar su portabilidad y retirar tu consentimiento en cualquier momento, escribiendo a ${o.email}. Si crees que no hemos tratado bien tus datos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).`,
        ],
      },
      {
        heading: "Menores",
        body: [
          "Este sitio no está dirigido a menores de 14 años. Si tienes menos de 14 años, no nos facilites datos personales.",
        ],
      },
      {
        heading: "Cambios",
        body: [
          "Podemos actualizar esta política cuando cambien nuestros servicios o la normativa. La fecha de la última revisión aparece al principio.",
        ],
      },
    ],
    en: [
      {
        heading: "Data controller",
        body: [owner.en],
      },
      {
        heading: "What data we process and why",
        body: [
          [
            "Notify list. If you leave your email so we can tell you when the store opens, a new piece comes out or the one you want is ready, we use it only for that, together with the date, the language, your country and, if you tell us, the piece and length you are interested in. Legal basis: your consent. We keep it until you unsubscribe (every email has a link to do so) or ask us to delete it.",
            "Visit statistics. We count how many people visit the site, which pages they see, from which country and on what kind of device, with Vercel Web Analytics. It doesn't use cookies or store anything on your device, and the data is only seen in aggregate, without identifying you. Legal basis: our legitimate interest in knowing how the site is used so we can improve it.",
            "Usage analytics, only if you accept them. With PostHog we see which pages you visit, how you move around the site, what you click and how far a purchase gets, and we can watch session recordings in which nothing you type into a field appears. We recognise you by a random identifier, never by your name or email; if you go on to pay, that identifier travels with the purchase so we can see which step you stop at. Legal basis: your consent, which you can withdraw at any time from the Cookies link in the footer. We keep it for one year at most.",
            "Contact. If you write to us, we use your details to reply. Legal basis: your consent when you write. We keep them for as long as it takes to deal with your enquiry.",
            "Orders. Once the store is open, we will use your name, address, email and phone number to process your purchase, shipping, invoicing and returns. Legal basis: performance of the sales contract and compliance with legal obligations. We keep them for the periods required by tax and commercial law.",
          ],
          "Your cart is stored only in your browser; we don't receive it.",
        ],
      },
      {
        heading: "Who receives it",
        body: [
          "We don't sell or share your data with third parties, unless required by law. To run the service, some providers process data on our behalf, under contracts that oblige them to protect it:",
          [
            `Web hosting and visit statistics: ${o.hosting}.`,
            `Email sending and notify list: ${o.emailProvider}.`,
            "Usage analytics (only if you accept them): PostHog, with the data hosted in the European Union.",
            "Protecting the notify form from bots: Cloudflare (Turnstile), which checks technical signals from your browser when you send it to confirm a person sent it. Legal basis: our legitimate interest in preventing abuse.",
            "Store platform and payments (once open): Shopify and its payment gateway.",
            "Carriers, to deliver your orders.",
          ],
          "If any of these providers processes data outside the European Economic Area, it does so with the safeguards required by the GDPR (adequacy decisions or standard contractual clauses).",
        ],
      },
      {
        heading: "Your rights",
        body: [
          `You can ask to access, correct or delete your data, object to or restrict its processing, request its portability and withdraw your consent at any time by writing to ${o.email}. If you believe we have not handled your data properly, you can complain to the Spanish Data Protection Agency (aepd.es).`,
        ],
      },
      {
        heading: "Minors",
        body: [
          "This site is not aimed at children under 14. If you are under 14, please don't give us any personal data.",
        ],
      },
      {
        heading: "Changes",
        body: [
          "We may update this policy when our services or the law change. The date of the last revision is shown at the top.",
        ],
      },
    ],
  },

  cookies: {
    es: [
      {
        heading: "Qué son",
        body: [
          "Las cookies y tecnologías parecidas (como el almacenamiento local del navegador) guardan pequeños datos en tu dispositivo para que la web funcione o para entender cómo se usa.",
        ],
      },
      {
        heading: "Técnicas (siempre activas)",
        body: [
          "Son necesarias para que la web funcione y no requieren tu consentimiento:",
          [
            "NEXT_LOCALE (cookie, propia): recuerda el idioma que has elegido. Dura hasta que cierras el navegador.",
            "sf-cart (almacenamiento local, propio): guarda tu cesta en este navegador hasta que la vacíes.",
            "sf-consent (almacenamiento local, propio): recuerda tu elección sobre cookies durante 12 meses.",
          ],
        ],
      },
      {
        heading: "Estadísticas sin cookies",
        body: [
          "Para contar visitas usamos Vercel Web Analytics, que no usa cookies ni guarda nada en tu dispositivo. Por eso no te pedimos permiso. Más detalles en la política de privacidad.",
        ],
      },
      {
        heading: "Analítica (solo con tu permiso)",
        body: [
          "Si aceptas la analítica, PostHog (datos en la Unión Europea) guarda en tu dispositivo un identificador aleatorio para saber que varias visitas son de la misma persona, y datos de la sesión en curso:",
          [
            "ph_<clave>_posthog (cookie y almacenamiento local, propia, de PostHog): identificador aleatorio y preferencias de PostHog. Dura un año.",
            "ph_<clave>_window_id y datos de grabación (almacenamiento de sesión, propio, de PostHog): relacionan la grabación con la pestaña abierta. Se borran al cerrarla.",
          ],
          "Si no aceptas, no se carga.",
        ],
      },
      {
        heading: "Cómo gestionarlas",
        body: [
          "Puedes aceptar, rechazar o cambiar tu elección sobre la analítica en cualquier momento desde el enlace Cookies del pie de página; si la retiras, PostHog deja de recoger datos y olvida tu identificador. También puedes borrar o bloquear las cookies desde los ajustes de tu navegador; si bloqueas las técnicas, puede que la web no funcione bien.",
        ],
      },
    ],
    en: [
      {
        heading: "What they are",
        body: [
          "Cookies and similar technologies (such as the browser's local storage) save small pieces of data on your device so the site works, or to understand how it is used.",
        ],
      },
      {
        heading: "Technical (always on)",
        body: [
          "These are needed for the site to work and don't require your consent:",
          [
            "NEXT_LOCALE (cookie, first party): remembers the language you chose. Lasts until you close your browser.",
            "sf-cart (local storage, first party): keeps your cart in this browser until you empty it.",
            "sf-consent (local storage, first party): remembers your cookie choice for 12 months.",
          ],
        ],
      },
      {
        heading: "Cookieless statistics",
        body: [
          "To count visits we use Vercel Web Analytics, which doesn't use cookies or store anything on your device. That's why we don't ask for your permission. More details in the privacy policy.",
        ],
      },
      {
        heading: "Analytics (only with your permission)",
        body: [
          "If you accept analytics, PostHog (data in the European Union) stores a random identifier on your device so it can tell that several visits come from the same person, plus data about the current session:",
          [
            "ph_<key>_posthog (cookie and local storage, first party, PostHog): random identifier and PostHog settings. Lasts one year.",
            "ph_<key>_window_id and recording data (session storage, first party, PostHog): link the recording to the open tab. Deleted when you close it.",
          ],
          "If you don't accept, it isn't loaded.",
        ],
      },
      {
        heading: "How to manage them",
        body: [
          "You can accept, reject or change your choice about analytics at any time from the Cookies link in the footer; if you withdraw it, PostHog stops collecting data and forgets your identifier. You can also delete or block cookies in your browser settings; if you block the technical ones, the site may not work properly.",
        ],
      },
    ],
  },
};

export function getLegalDoc(key: LegalKey, locale: Locale) {
  return docs[key][locale];
}

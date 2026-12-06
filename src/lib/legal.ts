import { CONTACT_EMAIL } from "./store-config";

/*
 * Data shown in the legal notice and the privacy policy. Fill in the bracketed
 * values before launch (LSSI-CE art. 10: name, NIF, address and email are
 * mandatory). Have the final texts reviewed by a lawyer.
 */
export const LEGAL_OWNER = {
  name: "[NOMBRE Y APELLIDOS O RAZÓN SOCIAL]",
  nif: "[NIF]",
  address: "[DIRECCIÓN POSTAL COMPLETA]",
  email: CONTACT_EMAIL,
  site: "stintfoundry.com",
  /** Hosting provider of the website. */
  hosting: "[PROVEEDOR DE HOSTING, P. EJ. VERCEL INC.]",
  /** Service that stores the notify-me list and sends the emails. */
  emailProvider: "[PROVEEDOR DE EMAIL, P. EJ. BREVO]",
};

/** Date of the last change to the legal texts. */
export const LEGAL_UPDATED = "06.12.2026";

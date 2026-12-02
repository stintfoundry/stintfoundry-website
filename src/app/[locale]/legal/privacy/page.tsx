import { contentPage } from "@/components/content-page";

// Required before launch (RGPD/LOPDGDD): controller, purposes, legal basis, rights.
const page = contentPage("privacy", "/legal/privacy");

export const generateMetadata = page.generateMetadata;
export default page.Page;

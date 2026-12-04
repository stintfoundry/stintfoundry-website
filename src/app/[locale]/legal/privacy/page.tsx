import { legalPage } from "@/components/legal-page";

const page = legalPage("privacy", "privacy", "/legal/privacy");

export const generateMetadata = page.generateMetadata;
export default page.Page;

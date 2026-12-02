import { contentPage } from "@/components/content-page";

// Required before launch (LSSI-CE): owner name, NIF, address, contact email.
const page = contentPage("legalNotice", "/legal/notice");

export const generateMetadata = page.generateMetadata;
export default page.Page;

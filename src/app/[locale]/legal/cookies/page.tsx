import { contentPage } from "@/components/content-page";

// Required before launch (LSSI-CE art. 22): cookie list and consent mechanism.
const page = contentPage("cookies", "/legal/cookies");

export const generateMetadata = page.generateMetadata;
export default page.Page;

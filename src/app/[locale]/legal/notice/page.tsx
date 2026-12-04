import { legalPage } from "@/components/legal-page";

const page = legalPage("notice", "legalNotice", "/legal/notice");

export const generateMetadata = page.generateMetadata;
export default page.Page;

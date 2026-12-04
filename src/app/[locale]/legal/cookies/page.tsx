import { legalPage } from "@/components/legal-page";

const page = legalPage("cookies", "cookies", "/legal/cookies");

export const generateMetadata = page.generateMetadata;
export default page.Page;

import { contentPage } from "@/components/content-page";

const page = contentPage("shipping", "/shipping");

export const generateMetadata = page.generateMetadata;
export default page.Page;

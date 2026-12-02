import { contentPage } from "@/components/content-page";

// Required before the first sale: 14-day withdrawal right, returns process, legal guarantee.
const page = contentPage("returns", "/legal/returns");

export const generateMetadata = page.generateMetadata;
export default page.Page;

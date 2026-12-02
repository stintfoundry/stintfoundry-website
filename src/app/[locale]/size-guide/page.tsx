import { contentPage } from "@/components/content-page";

// TODO: chain lengths and bracelet sizes with a measuring guide.
const page = contentPage("sizeGuide", "/size-guide");

export const generateMetadata = page.generateMetadata;
export default page.Page;

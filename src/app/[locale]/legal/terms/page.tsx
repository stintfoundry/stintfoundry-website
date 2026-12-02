import { contentPage } from "@/components/content-page";

// Required before the first sale (incl. pre-orders): seller, prices, delivery, payment.
const page = contentPage("terms", "/legal/terms");

export const generateMetadata = page.generateMetadata;
export default page.Page;

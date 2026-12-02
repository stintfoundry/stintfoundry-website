import { contentPage } from "@/components/content-page";

// TODO: contact form or email address (and a privacy notice next to any form).
const page = contentPage("contact", "/contact");

export const generateMetadata = page.generateMetadata;
export default page.Page;

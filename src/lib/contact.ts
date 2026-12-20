import { SITE_CONFIG } from "./constants";
import { waLink } from "./pos/receipt";

/** Link kontak tim TRACE: WhatsApp bila NEXT_PUBLIC_WA_NUMBER diisi, selain itu email. Pesan sudah terisi. */
export function contactHref(text: string) {
  const wa = process.env.NEXT_PUBLIC_WA_NUMBER;
  return wa ? waLink(wa, text) : `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent("TRACE POS")}&body=${encodeURIComponent(text)}`;
}
export const contactVia = () => (process.env.NEXT_PUBLIC_WA_NUMBER ? "WhatsApp" : "Email");

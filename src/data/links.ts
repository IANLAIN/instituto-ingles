import { INSTITUTE } from './institute';

const { address, email, instagram, phones } = INSTITUTE;

export const mobilePhoneHref = `tel:${phones.mobile.e164}`;
export const landlinePhoneHref = `tel:${phones.landline.e164}`;
export const emailHref = `mailto:${email}`;

/** `wa.me` link with a prefilled message (message text lives in the dictionaries). */
export function whatsappHref(message: string): string {
  return `https://wa.me/${phones.mobile.e164.replace('+', '')}?text=${encodeURIComponent(message)}`;
}

/** Google Maps search by the street address (no coordinates). */
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${INSTITUTE.name}, ${address.street}, ${address.city}, ${address.region}, ${address.country}`,
)}`;

/** Instagram `@handle` derived from the official profile URL. */
export const instagramHandle = `@${new URL(instagram).pathname.replaceAll('/', '')}`;

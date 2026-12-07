import { INSTITUTE } from './institute';

const { address, phone, youtube } = INSTITUTE;

export const phoneHref = `tel:${phone.e164}`;

/** `wa.me` link with a prefilled message (message text lives in the dictionaries). */
export function whatsappHref(message: string): string {
  return `https://wa.me/${phone.e164.replace('+', '')}?text=${encodeURIComponent(message)}`;
}

/** Google Maps search by the street address (no coordinates). */
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${address.street}, ${address.city}, ${address.region}, ${address.country}`,
)}`;

/** YouTube URL without the protocol, for display. */
export const youtubeLabel = youtube.replace(/^https?:\/\//, '');

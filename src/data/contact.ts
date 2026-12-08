import type { IconName } from '../components/ui/icons';
import type { Dictionary } from '../i18n/types';
import { INSTITUTE } from './institute';
import { emailHref, instagramHandle, landlinePhoneHref, mapsHref, mobilePhoneHref } from './links';

export interface PhoneEntry {
  label: string;
  display: string;
  href: string;
  action: string;
}

export type ContactCardChannel =
  | {
      kind: 'cta';
      id: 'address' | 'instagram';
      icon: IconName;
      title: string;
      lines: string[];
      href: string;
      action: string;
      external: boolean;
    }
  | {
      kind: 'phones';
      id: 'phone';
      icon: IconName;
      title: string;
      phones: [PhoneEntry, PhoneEntry];
    };

export interface FooterContactInfo {
  address: { title: string; text: string; href: string };
  phones: [PhoneEntry, PhoneEntry];
  email: { title: string; display: string; href: string };
}

export interface SocialLink {
  id: 'instagram' | 'youtube';
  icon: IconName;
  label: string;
  href: string;
}

function buildPhoneEntries(t: Dictionary): [PhoneEntry, PhoneEntry] {
  return [
    {
      label: t.contact.phone.mobileLabel,
      display: INSTITUTE.phones.mobile.display,
      href: mobilePhoneHref,
      action: t.contact.phone.action,
    },
    {
      label: t.contact.phone.landlineLabel,
      display: INSTITUTE.phones.landline.display,
      href: landlinePhoneHref,
      action: t.contact.phone.action,
    },
  ];
}

/** The three channels displayed as cards on the Contact page, in pyramid order. */
export function getContactCards(
  t: Dictionary,
): [ContactCardChannel, ContactCardChannel, ContactCardChannel] {
  const { address, instagram } = INSTITUTE;
  const landmarkLine =
    t.contact.address.landmark.charAt(0).toUpperCase() + t.contact.address.landmark.slice(1);
  return [
    {
      kind: 'cta',
      id: 'address',
      icon: 'map-pin',
      title: t.contact.address.title,
      lines: [address.street, landmarkLine, `${address.city}, ${address.region}`],
      href: mapsHref,
      action: t.contact.address.action,
      external: true,
    },
    {
      kind: 'phones',
      id: 'phone',
      icon: 'phone',
      title: t.contact.phone.title,
      phones: buildPhoneEntries(t),
    },
    {
      kind: 'cta',
      id: 'instagram',
      icon: 'instagram',
      title: t.contact.instagram.title,
      lines: [instagramHandle],
      href: instagram,
      action: t.contact.instagram.action,
      external: true,
    },
  ];
}

/** Address, both phone numbers and email displayed in the centered footer. */
export function getFooterContact(t: Dictionary): FooterContactInfo {
  const { address, email } = INSTITUTE;
  return {
    address: {
      title: t.contact.address.title,
      text: `${address.street}, ${t.contact.address.landmark}, ${address.city}, ${address.region}`,
      href: mapsHref,
    },
    phones: buildPhoneEntries(t),
    email: {
      title: t.contact.emailTitle,
      display: email,
      href: emailHref,
    },
  };
}

/** Circular icon-only social links shown in the centered footer (no raw URLs). */
export function getFooterSocials(t: Dictionary): [SocialLink, SocialLink] {
  return [
    {
      id: 'instagram',
      icon: 'instagram',
      label: t.contact.instagram.title,
      href: INSTITUTE.instagram,
    },
    {
      id: 'youtube',
      icon: 'youtube',
      label: t.contact.youtubeTitle,
      href: INSTITUTE.youtube,
    },
  ];
}

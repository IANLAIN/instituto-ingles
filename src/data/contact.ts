import type { IconName } from '../components/ui/icons';
import type { Dictionary } from '../i18n/types';
import { INSTITUTE } from './institute';
import { mapsHref, phoneHref, whatsappHref, youtubeLabel } from './links';

export interface ContactChannel {
  id: 'address' | 'phone' | 'whatsapp' | 'youtube';
  icon: IconName;
  title: string;
  lines: string[];
  href: string;
  action: string;
  external: boolean;
}

/** Contact channels shared by the Contact page and the footer. */
export function getContactChannels(t: Dictionary): ContactChannel[] {
  const { address, phone, youtube } = INSTITUTE;
  return [
    {
      id: 'address',
      icon: 'map-pin',
      title: t.contact.address.title,
      lines: [t.contact.address.landmark, address.street, `${address.city}, ${address.region}`],
      href: mapsHref,
      action: t.contact.address.action,
      external: true,
    },
    {
      id: 'phone',
      icon: 'phone',
      title: t.contact.phone.title,
      lines: [phone.display],
      href: phoneHref,
      action: t.contact.phone.action,
      external: false,
    },
    {
      id: 'whatsapp',
      icon: 'whatsapp',
      title: t.contact.whatsapp.title,
      lines: [phone.display],
      href: whatsappHref(t.whatsapp.message),
      action: t.contact.whatsapp.action,
      external: true,
    },
    {
      id: 'youtube',
      icon: 'youtube',
      title: t.contact.youtube.title,
      lines: [youtubeLabel],
      href: youtube,
      action: t.contact.youtube.action,
      external: true,
    },
  ];
}

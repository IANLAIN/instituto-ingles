import type { IconName } from '../components/ui/icons';
import type { Dictionary } from '../i18n/types';

export type ProgramId = keyof Dictionary['courses']['programs']['items'];
export type WhatsAppMessageKey = keyof Dictionary['whatsapp']['messages'];

/** Official academic programs in display order, paired with icon and WhatsApp message key. */
export const PROGRAMS: readonly {
  id: ProgramId;
  icon: IconName;
  messageKey: WhatsAppMessageKey;
}[] = [
  { id: 'children', icon: 'users', messageKey: 'childrenProgram' },
  { id: 'youthAdults', icon: 'user-check', messageKey: 'youthAdultsProgram' },
];

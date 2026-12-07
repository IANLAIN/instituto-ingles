import type { IconName } from '../components/ui/icons';
import type { Dictionary } from '../i18n/types';

type OfferId = keyof Dictionary['home']['offer']['items'];
type AudienceId = keyof Dictionary['courses']['audiences']['items'];

/** Highlights of the home page, in display order, with their icon. */
export const OFFER: readonly { id: OfferId; icon: IconName }[] = [
  { id: 'audiences', icon: 'users' },
  { id: 'levels', icon: 'chart' },
  { id: 'personalized', icon: 'user-check' },
  { id: 'certification', icon: 'award' },
];

/** Audiences listed on the Courses page, in display order. */
export const AUDIENCES = ['children', 'teens', 'adults'] as const satisfies readonly AudienceId[];

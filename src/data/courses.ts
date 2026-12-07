import type { Dictionary } from '../i18n/types';

export type CourseLevel = keyof Dictionary['courses']['levels']['items'];

/**
 * Courses shown on the Courses page, in display order.
 * To add one: append its level here and add its texts to every dictionary.
 */
export const COURSES = ['A1', 'A2', 'B1', 'B2', 'C1'] as const satisfies readonly CourseLevel[];

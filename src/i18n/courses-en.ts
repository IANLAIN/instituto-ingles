import type { Dictionary } from './types';

/** English translations for the Courses section (programs, CEFR levels and enrollment). */
export const coursesEn = {
  audiences: 'For children, teenagers and adults',
  heading: 'English courses from basic (A1) to advanced (C1) level',
  programs: {
    title: 'Programs',
    cta: 'Request information on WhatsApp',
    items: {
      children: "General Children's Program",
      youthAdults: 'General Youth and Adult Program',
    },
    descriptions: {
      children: 'English learning for children in the classroom.',
      youthAdults: 'English learning for young people and adults in the classroom.',
    },
  },
  cefr: {
    title: 'Common European Framework of Reference (CEFR)',
    intro:
      'The CEFR is the Council of Europe standard for describing what a person can do in a language. Our programs are based on it, from A1 to C1.',
    items: {
      A1: {
        group: 'Basic user',
        description:
          'Understands and uses everyday expressions and simple phrases. Can introduce themselves and ask basic questions.',
      },
      A2: {
        group: 'Basic user',
        description:
          'Communicates in simple, routine situations about themselves, their environment and immediate needs.',
      },
      B1: {
        group: 'Independent user',
        description:
          'Understands the main points of familiar topics, handles travel situations and describes experiences and plans.',
      },
      B2: {
        group: 'Independent user',
        description: 'Understands complex texts, converses fluently and defends their viewpoints.',
      },
      C1: {
        group: 'Proficient user',
        description: 'Uses the language flexibly across social, academic and professional contexts.',
      },
    },
    cta: 'Request information',
    ctaContext: 'about level {level} on WhatsApp',
  },
  enrollment: {
    title: 'Enrollment requirements',
    steps: {
      idCopy: 'Copy of your ID document (regular size).',
      photo: 'One passport-size color photo.',
      form: 'Complete the enrollment form at the institute.',
    },
    cta: 'Ask about fees, schedules and payment methods',
  },
} satisfies Dictionary['courses'];

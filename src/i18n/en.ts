import type { Dictionary } from './types';

/** English dictionary. `satisfies` makes the check fail on missing or extra keys. */
export const en = {
  meta: { ogLocale: 'en_US' },
  language: {
    name: 'English',
    switchTo: 'Switch language to',
    choose: 'Choose your language',
    continue: 'Continue in English',
  },
  a11y: {
    skipToContent: 'Skip to main content',
    newTab: '(opens in a new tab)',
    mainNav: 'Main navigation',
    footerNav: 'Site sections',
    menu: 'Menu',
    home: 'Go to home page',
  },
  images: {
    logo: 'Instituto de Inglés logo',
    banner:
      'Instituto de Inglés: Institution for Teaching English as a Foreign Language. Operating License 0857 - Program License 0858',
    director: 'Photo of Sandra Baldión Franco, director of Instituto de Inglés',
  },
  pages: {
    home: {
      label: 'Home',
      title: 'English courses in Cartago',
      description:
        'English language school. We offer personalized courses for children, teenagers and adults, from beginner A1 to advanced C1, with certification.',
    },
    courses: {
      label: 'Courses',
      title: 'English courses from A1 to C1',
      description:
        'Personalized English courses for children, teenagers and adults in Cartago, from beginner A1 to advanced C1, with certification.',
    },
    contact: {
      label: 'Contact',
      title: 'Contact',
      description:
        'Visit us next to the Church of Guadalupe in Cartago, Valle del Cauca, call us or message us on WhatsApp.',
    },
  },
  notFound: {
    title: 'Page not found',
    text: 'The page you are looking for does not exist or has moved.',
    action: 'Go to the English home page',
  },
  whatsapp: {
    message: 'Hello, I would like to learn English',
    cta: 'Message us on WhatsApp',
    floatLabel: 'Message us!',
    channel: 'on WhatsApp',
  },
  home: {
    hero: { secondaryCta: 'See courses' },
    offer: {
      eyebrow: 'What we offer',
      title: 'English for every stage',
      items: {
        audiences: { title: 'Children, teens and adults', text: 'Courses for all ages.' },
        levels: { title: 'Levels A1 to C1', text: 'From beginner A1 to advanced C1.' },
        personalized: { title: 'Personalized courses', text: 'Classes adapted to each student.' },
        certification: { title: 'Certification', text: 'Courses with certification.' },
      },
    },
    director: { eyebrow: 'Leadership', title: 'Our director', role: 'Director' },
  },
  courses: {
    eyebrow: 'Personalized courses',
    intro:
      'Courses for children, teenagers and adults, from beginner A1 to advanced C1, with certification.',
    audiences: {
      title: 'For all ages',
      items: { children: 'Children', teens: 'Teenagers', adults: 'Adults' },
    },
    levels: {
      title: 'Levels',
      intro: 'Levels follow the Common European Framework of Reference for Languages (CEFR).',
      items: {
        A1: {
          name: 'Beginner',
          description:
            'Understand and use everyday expressions and basic phrases to introduce yourself, ask simple questions and interact in a simple way.',
        },
        A2: {
          name: 'Elementary',
          description:
            'Understand frequently used phrases on familiar topics and communicate in simple, routine tasks.',
        },
        B1: {
          name: 'Intermediate',
          description:
            'Understand the main points of familiar topics, handle travel situations and describe experiences, plans and opinions.',
        },
        B2: {
          name: 'Upper intermediate',
          description:
            'Understand complex texts and communicate fluently and naturally on a wide range of topics.',
        },
        C1: {
          name: 'Advanced',
          description:
            'Understand long, demanding texts and express yourself fluently and precisely in social, academic and professional contexts.',
        },
      },
    },
    cta: 'Request information',
    ctaContext: 'about level {level} on WhatsApp',
  },
  contact: {
    eyebrow: 'Find us in Cartago',
    intro: 'Visit us, call us or message us.',
    address: { title: 'Address', landmark: 'Next to the Church of Guadalupe', action: 'Get directions' },
    phone: { title: 'Phone', action: 'Call' },
    whatsapp: { title: 'WhatsApp', action: 'Message' },
    youtube: { title: 'YouTube', action: 'Watch channel' },
  },
  footer: { navTitle: 'Sections', contactTitle: 'Contact', rights: 'All rights reserved.' },
} satisfies Dictionary;

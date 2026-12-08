import { coursesEn } from './courses-en';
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
  institute: {
    motto: 'Personalized English for your life since 1994',
    operatingLicenseLabel: 'Operating License',
    programLicenseLabel: 'Program License',
    issuedByLabel: 'Issued by',
    issuingAuthority: 'Secretariat of Education of Cartago, Valle del Cauca',
  },
  images: {
    logo: 'Instituto de Inglés logo',
    banner:
      'Instituto de Inglés emblem alongside the text: Institution for Teaching English as a Foreign Language, Operating License 0857 - Program License 699',
    director: 'Photo of Sandra Baldión Franco, director of Instituto de Inglés',
  },
  carousel: {
    role: 'carousel',
    slide: 'slide',
    previous: 'Previous photo',
    next: 'Next photo',
    pause: 'Pause automatic rotation',
    play: 'Resume automatic rotation',
    goTo: 'Go to photo {number}',
    zoom: 'Zoom photo: {alt}',
    zoomDialog: 'Enlarged photo',
    closeZoom: 'Close enlarged photo',
    labels: {
      home: 'Instituto de Inglés photos',
      children: "Children's program photos",
      'teens-adults': 'Youth and adult program photos',
    },
    alts: {
      home: 'Instituto de Inglés, photo {current} of {total}',
      children: "Children's class, photo {current} of {total}",
      'teens-adults': 'Youth and adult class, photo {current} of {total}',
    },
  },
  pages: {
    home: {
      label: 'Home',
      description:
        'Personalized English for your life since 1994 in Cartago, Valle del Cauca. Courses for children, teenagers and adults from A1 to C1, under Operating License 0857 and Program License 699.',
    },
    courses: {
      label: 'Courses',
      description:
        'English courses from basic (A1) to advanced (C1) level for children, teenagers and adults, based on the Common European Framework of Reference (CEFR).',
    },
    contact: {
      label: 'Contact',
      description:
        'Visit us at Calle 8 Bis # 3A - 52, next to the Church of Guadalupe, Cartago, Valle del Cauca. Call 316 536 5863 or (602) 213 8596, or reach us by email or WhatsApp.',
    },
  },
  notFound: {
    title: 'Page not found',
    text: 'The page you are looking for does not exist or has moved.',
    action: 'Go to the English home page',
  },
  whatsapp: {
    messages: {
      general: 'Hello, I would like to learn English',
      childrenProgram: "Hello, I would like information about the children's program",
      youthAdultsProgram: 'Hello, I would like information about the youth and adult program',
      level: 'Hello, I would like information about level {nivel}',
      enrollment: 'Hello, I would like to ask about fees, schedules and payment methods',
    },
    cta: 'Message us on WhatsApp',
    inquireScheduleFees: 'Ask about fees and schedules on WhatsApp',
    floatLabel: 'Message us!',
    channel: 'on WhatsApp',
  },
  home: {
    hero: { secondaryCta: 'View courses' },
    intro: {
      title: 'Your future starts now!',
      subtitle: 'Study English with us',
      text: 'With over 30 years of experience, we train students through a practical, personalized method tailored to your pace. Learn English to travel, study or advance professionally with dynamic classes and certified teachers.',
    },
    about: {
      title: 'Who we are',
      text: 'Since {year} we have taught English in a personalized way, under Operating License {operating} and Program License {program}, based on the Common European Framework of Reference for Languages, levels A1 to C1, and Colombian Technical Standards NTC {ntc1} and {ntc2}.',
    },
  },
  courses: coursesEn,
  contact: {
    directorRole: 'Director',
    address: {
      title: 'Address',
      landmark: 'next to the Church of Guadalupe',
      action: 'Get directions',
    },
    phone: {
      title: 'Phone',
      mobileLabel: 'Mobile',
      landlineLabel: 'Landline',
      action: 'Call',
    },
    emailTitle: 'Email',
    instagram: { title: 'Instagram', action: 'View profile' },
    youtubeTitle: 'YouTube',
  },
  footer: { rights: 'All rights reserved.' },
} satisfies Dictionary;

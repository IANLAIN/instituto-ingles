/** Official data of the institute. Change institutional and contact details here only. */
export const INSTITUTE = {
  name: 'Instituto de Inglés',
  foundingYear: 1994,
  director: 'Sandra Baldión Franco',
  licenses: {
    operating: '0857',
    program: '699',
  },
  standards: {
    ntc: ['5555', '5580'],
  },
  phones: {
    mobile: {
      display: '316 536 5863',
      /** E.164 format; also used to build all WhatsApp links. */
      e164: '+573165365863',
    },
    landline: {
      display: '(602) 213 8596',
      e164: '+576022138596',
    },
  },
  email: 'instituto.aeiweb@gmail.com',
  address: {
    street: 'Calle 8 Bis # 3A - 52',
    city: 'Cartago',
    region: 'Valle del Cauca',
    country: 'Colombia',
    countryCode: 'CO',
  },
  instagram: 'https://www.instagram.com/institutoinglescartago/',
  youtube: 'https://youtube.com/@institutodeingles3131',
} as const;

/** Single source of truth for `<title>` and `og:title` across all pages. */
export function formatPageTitle(sectionLabel: string): string {
  return `${INSTITUTE.name} | ${sectionLabel}`;
}

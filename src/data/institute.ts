/** Official data of the institute. Change contact details here only. */
export const INSTITUTE = {
  name: 'Instituto de Inglés',
  director: 'Sandra Baldión Franco',
  phone: {
    display: '316 536 5863',
    /** E.164 format; also used to build the WhatsApp links. */
    e164: '+573165365863',
  },
  address: {
    street: 'Cra. 8 Bis #3 A - 52',
    city: 'Cartago',
    region: 'Valle del Cauca',
    country: 'Colombia',
    countryCode: 'CO',
  },
  youtube: 'https://youtube.com/@institutodeingles3131',
} as const;

import { isLocale } from '../i18n/config';
import { storeLocale } from './locale-storage';

// Any link marked with data-locale-link saves the chosen language when clicked.
document.querySelectorAll<HTMLAnchorElement>('a[data-locale-link]').forEach((link) => {
  link.addEventListener('click', () => {
    const locale = link.dataset['localeLink'];
    if (isLocale(locale)) storeLocale(locale);
  });
});

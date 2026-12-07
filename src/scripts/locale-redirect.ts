import { detectLocale } from '../i18n/detect';
import { pathFor } from '../i18n/routing';
import { readStoredLocale } from './locale-storage';

// Only loaded on `/`: send the visitor to their language's home page.
const languages = navigator.languages.length > 0 ? navigator.languages : [navigator.language];
window.location.replace(pathFor('home', detectLocale(languages, readStoredLocale())));

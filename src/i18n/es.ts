/**
 * Spanish dictionary. Its shape defines the `Dictionary` type, so every other
 * locale must provide exactly the same keys (checked by `astro check`).
 */
export const es = {
  meta: { ogLocale: 'es_CO' },
  language: {
    name: 'Español',
    switchTo: 'Cambiar idioma a',
    choose: 'Elige tu idioma',
    continue: 'Continuar en español',
  },
  a11y: {
    skipToContent: 'Saltar al contenido principal',
    newTab: '(se abre en una pestaña nueva)',
    mainNav: 'Navegación principal',
    footerNav: 'Secciones del sitio',
    menu: 'Menú',
    home: 'Ir al inicio',
  },
  images: {
    logo: 'Logotipo del Instituto de Inglés',
    banner:
      'Instituto de Inglés: Institución de Enseñanza del Idioma Extranjero Inglés. Licencia de Funcionamiento 0857 - Licencia de Programa 0858',
    director: 'Fotografía de Sandra Baldión Franco, directora del Instituto de Inglés',
  },
  pages: {
    home: {
      label: 'Inicio',
      title: 'Cursos de inglés en Cartago',
      description:
        'Institución educativa de inglés. Ofrecemos cursos personalizados para niños, jóvenes y adultos, desde principiante A1 hasta avanzado C1 con certificación.',
    },
    courses: {
      label: 'Cursos',
      title: 'Cursos de inglés del nivel A1 al C1',
      description:
        'Cursos personalizados de inglés para niños, jóvenes y adultos en Cartago, desde principiante A1 hasta avanzado C1 con certificación.',
    },
    contact: {
      label: 'Contacto',
      title: 'Contacto',
      description:
        'Visítanos al lado de la Iglesia de Guadalupe en Cartago, Valle del Cauca, llámanos o escríbenos por WhatsApp.',
    },
  },
  notFound: {
    title: 'Página no encontrada',
    text: 'La página que buscas no existe o cambió de dirección.',
    action: 'Ir al inicio en español',
  },
  whatsapp: {
    message: 'Hola, me gustaría aprender inglés',
    cta: 'Escríbenos por WhatsApp',
    floatLabel: '¡Escríbenos!',
    channel: 'por WhatsApp',
  },
  home: {
    hero: { secondaryCta: 'Ver cursos' },
    offer: {
      eyebrow: 'Nuestra oferta',
      title: 'Inglés para cada etapa',
      items: {
        audiences: { title: 'Niños, jóvenes y adultos', text: 'Cursos para todas las edades.' },
        levels: { title: 'Niveles A1 a C1', text: 'Desde principiante A1 hasta avanzado C1.' },
        personalized: { title: 'Cursos personalizados', text: 'Clases adaptadas a cada estudiante.' },
        certification: { title: 'Certificación', text: 'Cursos con certificación.' },
      },
    },
    director: { eyebrow: 'Dirección', title: 'Nuestra directora', role: 'Directora' },
  },
  courses: {
    eyebrow: 'Cursos personalizados',
    intro:
      'Cursos para niños, jóvenes y adultos, desde principiante A1 hasta avanzado C1 con certificación.',
    audiences: {
      title: 'Para todas las edades',
      items: { children: 'Niños', teens: 'Jóvenes', adults: 'Adultos' },
    },
    levels: {
      title: 'Niveles',
      intro: 'Los niveles siguen el Marco Común Europeo de Referencia para las lenguas (MCER).',
      items: {
        A1: {
          name: 'Principiante',
          description:
            'Comprendes y usas expresiones cotidianas y frases básicas para presentarte, hacer preguntas sencillas y relacionarte de forma simple.',
        },
        A2: {
          name: 'Básico',
          description:
            'Entiendes frases de uso frecuente sobre temas cercanos y te comunicas en tareas sencillas y habituales.',
        },
        B1: {
          name: 'Intermedio',
          description:
            'Comprendes las ideas principales de temas conocidos, te desenvuelves en viajes y describes experiencias, planes y opiniones.',
        },
        B2: {
          name: 'Intermedio alto',
          description:
            'Entiendes textos complejos y te comunicas con fluidez y naturalidad sobre una amplia variedad de temas.',
        },
        C1: {
          name: 'Avanzado',
          description:
            'Comprendes textos extensos y exigentes, y te expresas con fluidez y precisión en contextos sociales, académicos y profesionales.',
        },
      },
    },
    cta: 'Pedir información',
    ctaContext: 'sobre el nivel {level} por WhatsApp',
  },
  contact: {
    eyebrow: 'Estamos en Cartago',
    intro: 'Visítanos, llámanos o escríbenos.',
    address: {
      title: 'Dirección',
      landmark: 'Al lado de la Iglesia de Guadalupe',
      action: 'Cómo llegar',
    },
    phone: { title: 'Teléfono', action: 'Llamar' },
    whatsapp: { title: 'WhatsApp', action: 'Escribir' },
    youtube: { title: 'YouTube', action: 'Ver canal' },
  },
  footer: { navTitle: 'Secciones', contactTitle: 'Contacto', rights: 'Todos los derechos reservados.' },
};

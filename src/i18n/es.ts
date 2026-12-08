import { coursesEs } from './courses-es.ts';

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
  institute: {
    motto: 'Inglés personalizado para tu vida desde 1994',
    operatingLicenseLabel: 'Licencia de Funcionamiento',
    programLicenseLabel: 'Licencia de Programa',
    issuedByLabel: 'Expedidas por',
    issuingAuthority: 'Secretaría de Educación de Cartago, Valle del Cauca',
  },
  images: {
    logo: 'Logotipo del Instituto de Inglés',
    banner:
      'Emblema del Instituto de Inglés junto al texto: Institución de Enseñanza del Idioma Extranjero Inglés, Licencia de Funcionamiento 0857 - Licencia de Programa 699',
    director: 'Fotografía de Sandra Baldión Franco, directora del Instituto de Inglés',
  },
  carousel: {
    role: 'carrusel',
    slide: 'diapositiva',
    previous: 'Foto anterior',
    next: 'Foto siguiente',
    pause: 'Pausar el cambio automático',
    play: 'Reanudar el cambio automático',
    goTo: 'Ir a la foto {number}',
    zoom: 'Ampliar foto: {alt}',
    zoomDialog: 'Foto ampliada',
    closeZoom: 'Cerrar foto ampliada',
    labels: {
      home: 'Fotos del Instituto de Inglés',
      children: 'Fotos del programa para niños',
      'teens-adults': 'Fotos del programa para jóvenes y adultos',
    },
    alts: {
      home: 'Instituto de Inglés, foto {current} de {total}',
      children: 'Clase de niños, foto {current} de {total}',
      'teens-adults': 'Clase para jóvenes y adultos, foto {current} de {total}',
    },
  },
  pages: {
    home: {
      label: 'Inicio',
      description:
        'Inglés personalizado para tu vida desde 1994 en Cartago, Valle del Cauca. Cursos para niños, jóvenes y adultos desde A1 hasta C1, con Licencia de Funcionamiento 0857 y Licencia de Programa 699.',
    },
    courses: {
      label: 'Cursos',
      description:
        'Cursos de inglés desde el nivel básico (A1) hasta el avanzado (C1) para niños, jóvenes y adultos, basados en el Marco Común Europeo de Referencia (MCER).',
    },
    contact: {
      label: 'Contacto',
      description:
        'Visítanos en Calle 8 Bis # 3A - 52, al lado de la Iglesia de Guadalupe, Cartago, Valle del Cauca. Llámanos al 316 536 5863 o al (602) 213 8596, o escríbenos por correo o WhatsApp.',
    },
  },
  notFound: {
    title: 'Página no encontrada',
    text: 'La página que buscas no existe o cambió de dirección.',
    action: 'Ir al inicio en español',
  },
  whatsapp: {
    messages: {
      general: 'Hola, me gustaría aprender inglés',
      childrenProgram: 'Hola, quiero información del programa para niños',
      youthAdultsProgram: 'Hola, quiero información del programa para jóvenes y adultos',
      level: 'Hola, quiero información del nivel {nivel}',
      enrollment: 'Hola, quiero consultar valores, horarios y formas de pago',
    },
    cta: 'Escríbenos por WhatsApp',
    inquireScheduleFees: 'Consulta valores y horarios por WhatsApp',
    floatLabel: '¡Escríbenos!',
    channel: 'por WhatsApp',
  },
  home: {
    hero: { secondaryCta: 'Ver cursos' },
    intro: {
      title: '¡Tu futuro empieza ya!',
      subtitle: 'Estudia inglés con nosotros',
      text: 'Con más de 30 años de experiencia, formamos estudiantes con un método práctico y personalizado que se adapta a tu ritmo. Aprende inglés para viajar, estudiar o avanzar profesionalmente con clases dinámicas y profesores certificados.',
    },
    about: {
      title: '¿Quiénes somos?',
      text: 'Desde {year} enseñamos inglés de manera personalizada, con Licencia de Funcionamiento {operating} y Licencia de Programa {program}, basados en el Marco Común Europeo de Referencia para las Lenguas, niveles A1 hasta C1, y en las Normas Técnicas Colombianas {ntc1} y {ntc2}.',
    },
  },
  courses: coursesEs,
  contact: {
    directorRole: 'Directora',
    address: {
      title: 'Dirección',
      landmark: 'al lado de la Iglesia de Guadalupe',
      action: 'Cómo llegar',
    },
    phone: {
      title: 'Teléfono',
      mobileLabel: 'Celular',
      landlineLabel: 'Teléfono fijo',
      action: 'Llamar',
    },
    emailTitle: 'Correo electrónico',
    instagram: { title: 'Instagram', action: 'Ver perfil' },
    youtubeTitle: 'YouTube',
  },
  footer: { rights: 'Todos los derechos reservados.' },
};

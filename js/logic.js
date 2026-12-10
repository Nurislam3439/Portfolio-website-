// Pure routing, theme, and contact form validation logic (DOM-independent)

export const ROUTES = ['/', '/skills', '/experience', '/education', '/projects', '/contact'];

export const ROUTE_META = {
  '/': {
    title: 'Nur Islam | WordPress Developer in Dhaka, Bangladesh',
    description:
      'WordPress Frontend Developer in Dhaka with 4 years of experience building responsive, pixel-perfect websites from Figma designs using Elementor, WordPress, WooCommerce, HTML5, CSS3, JavaScript, and PHP.',
    navLabel: 'Home',
  },
  '/skills': {
    title: 'Skills — Nur Islam',
    description:
      'Technical skills across PHP, JavaScript, HTML5, CSS3, WordPress, Elementor, WooCommerce, REST APIs, speed optimization, and DevOps tooling.',
    navLabel: 'Skills',
  },
  '/experience': {
    title: 'Experience — Nur Islam',
    description:
      'Four years of hands-on experience developing WordPress and Elementor websites across Ruwaifi Studio Ltd and Bliz Information Technology.',
    navLabel: 'Experience',
  },
  '/education': {
    title: 'Education — Nur Islam',
    description:
      'Education and professional training across Aptouch Polytechnic Institute, Codeman BD, and Cheradangi High School.',
    navLabel: 'Education',
  },
  '/projects': {
    title: 'Projects — Nur Islam',
    description:
      'Selected WordPress and Elementor projects shipped across financial consultancy, corporate services, pest control, and healthcare.',
    navLabel: 'Projects',
  },
  '/contact': {
    title: 'Contact — Nur Islam',
    description:
      'Open to WordPress Developer and Frontend roles. Send a message or reach out directly.',
    navLabel: 'Contact',
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeRoute(rawPath) {
  if (!rawPath) return '/';
  const clean = String(rawPath).split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  return ROUTES.includes(clean) ? clean : '/';
}

export function getRouteMeta(route) {
  return ROUTE_META[route] || ROUTE_META['/'];
}

export function normalizeTheme(value) {
  return value === 'light' ? 'light' : 'dark';
}

export function isContactFormComplete(values) {
  return (
    values.name.trim().length > 0 &&
    values.email.trim().length > 0 &&
    values.subject.trim().length > 0 &&
    values.message.trim().length > 0
  );
}

export function validateContactForm(values) {
  const errors = {};
  const name = (values.name || '').trim();
  const email = (values.email || '').trim();
  const subject = (values.subject || '').trim();
  const message = (values.message || '').trim();
  const honeypotTriggered = Boolean(values.company && String(values.company).trim().length > 0);

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length > 50) {
    errors.name = 'Name must be 50 characters or fewer.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(email) || email.length > 50) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    errors.subject = 'Please enter a subject.';
  } else if (subject.length > 100) {
    errors.subject = 'Subject must be 100 characters or fewer.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length > 500) {
    errors.message = 'Message must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    isComplete: isContactFormComplete(values),
    errors,
    honeypotTriggered,
  };
}

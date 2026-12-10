// Theme management, mobile navigation drawer, and contact form validation interactions

import { renderUiIcon } from './icons.js';
import { isContactFormComplete, normalizeTheme, validateContactForm } from './logic.js';

export function getStoredTheme() {
  try {
    return normalizeTheme(window.localStorage.getItem('theme'));
  } catch {
    return 'dark';
  }
}

export function getCurrentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function syncThemeButtons(theme) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const shortLabel = isDark ? 'Light mode' : 'Dark mode';
  const iconSvg = renderUiIcon(isDark ? 'sun' : 'moon');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);

    const iconSlot = btn.querySelector('.theme-toggle-icon');
    if (iconSlot) {
      iconSlot.innerHTML = iconSvg;
    } else {
      btn.innerHTML = iconSvg;
    }

    const labelSlot = btn.querySelector('.theme-toggle-label');
    if (labelSlot) {
      labelSlot.textContent = shortLabel;
    }
  });
}

export function applyTheme(theme) {
  const normalized = normalizeTheme(theme);
  if (normalized === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  try {
    window.localStorage.setItem('theme', normalized);
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  syncThemeButtons(normalized);
}

export function toggleTheme() {
  const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

export function bindThemeToggles(root = document) {
  const buttons = Array.from(root.querySelectorAll('[data-theme-toggle]'));
  const cleanups = buttons.map((btn) => {
    const onClick = () => toggleTheme();
    btn.addEventListener('click', onClick);
    return () => btn.removeEventListener('click', onClick);
  });

  syncThemeButtons(getCurrentTheme());

  return () => cleanups.forEach((cleanup) => cleanup());
}

export function initMobileDrawer() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const openBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-drawer-close');
  const backdrop = drawer ? drawer.querySelector('[data-drawer-backdrop]') : null;

  if (!drawer || !openBtn) {
    return {
      close: () => {},
      destroy: () => {},
    };
  }

  const open = () => {
    drawer.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    if (closeBtn) {
      closeBtn.focus();
    }
  };

  const close = () => {
    if (drawer.hidden) return;
    drawer.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      close();
    }
  };

  openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);
  document.addEventListener('keydown', onKeyDown);

  return {
    close,
    destroy: () => {
      openBtn.removeEventListener('click', open);
      if (closeBtn) closeBtn.removeEventListener('click', close);
      if (backdrop) backdrop.removeEventListener('click', close);
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}

export function bindContactForm(form) {
  if (!form) {
    return () => {};
  }

  const nameInput = form.querySelector('#contact-name');
  const emailInput = form.querySelector('#contact-email');
  const subjectInput = form.querySelector('#contact-subject');
  const messageInput = form.querySelector('#contact-message');
  const honeypotInput = form.querySelector('#contact-company');
  const charCounter = form.querySelector('#contact-char-count');
  const submitBtn = form.querySelector('#contact-submit-btn');
  const statusBox = form.querySelector('#contact-form-status');
  const statusText = form.querySelector('#contact-form-status-text');

  const fields = [
    { key: 'name', el: nameInput },
    { key: 'email', el: emailInput },
    { key: 'subject', el: subjectInput },
    { key: 'message', el: messageInput },
  ];

  const getValues = () => ({
    name: nameInput ? nameInput.value : '',
    email: emailInput ? emailInput.value : '',
    subject: subjectInput ? subjectInput.value : '',
    message: messageInput ? messageInput.value : '',
    company: honeypotInput ? honeypotInput.value : '',
  });

  const syncCompleteAndCount = () => {
    if (charCounter && messageInput) {
      charCounter.textContent = `${messageInput.value.length} / 500`;
    }
    if (submitBtn) {
      submitBtn.disabled = !isContactFormComplete(getValues());
    }
  };

  const setFieldError = (key, message) => {
    const entry = fields.find((f) => f.key === key);
    const errorEl = form.querySelector(`[data-error-for="${key}"]`);
    if (entry && entry.el) {
      if (message) {
        entry.el.setAttribute('aria-invalid', 'true');
      } else {
        entry.el.removeAttribute('aria-invalid');
      }
    }
    if (errorEl) {
      errorEl.textContent = message || '';
      errorEl.hidden = !message;
    }
  };

  const clearStatus = () => {
    if (statusBox) {
      statusBox.hidden = true;
    }
  };

  const inputHandlers = fields.map(({ key, el }) => {
    if (!el) return () => {};
    const onInput = () => {
      setFieldError(key, '');
      clearStatus();
      syncCompleteAndCount();
    };
    el.addEventListener('input', onInput);
    return () => el.removeEventListener('input', onInput);
  });

  const onSubmit = (event) => {
    event.preventDefault();
    const values = getValues();
    const result = validateContactForm(values);

    if (result.honeypotTriggered) {
      form.reset();
      syncCompleteAndCount();
      return;
    }

    let firstInvalidEl = null;
    fields.forEach(({ key, el }) => {
      const msg = result.errors[key] || '';
      setFieldError(key, msg);
      if (msg && !firstInvalidEl && el) {
        firstInvalidEl = el;
      }
    });

    if (!result.valid) {
      clearStatus();
      if (firstInvalidEl) {
        firstInvalidEl.focus();
      }
      return;
    }

    const senderName = values.name.trim();
    if (statusBox && statusText) {
      statusText.textContent = `Thanks, ${senderName}. Your message has been received and I will get back to you soon.`;
      statusBox.hidden = false;
    }

    form.reset();
    fields.forEach(({ key }) => setFieldError(key, ''));
    syncCompleteAndCount();
  };

  form.addEventListener('submit', onSubmit);
  syncCompleteAndCount();

  return () => {
    form.removeEventListener('submit', onSubmit);
    inputHandlers.forEach((cleanup) => cleanup());
  };
}

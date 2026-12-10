// Application entry point, semantic view renderers, client router, and lifecycle wiring

import {
  ABOUT,
  EDUCATION,
  EXPERIENCE,
  NAV_ITEMS,
  PORTRAIT_SRC,
  PROFILE,
  PROJECTS,
  RESUME_URL,
  SKILLS,
  SPARKLES,
} from './data.js';
import { renderCategoryIcon, renderSocialIcon, renderTechIcon, renderUiIcon } from './icons.js';
import { getRouteMeta, normalizeRoute } from './logic.js';
import {
  initOrbitalCanvas,
  initScrollProgress,
  initScrollReveals,
  initSpotlights,
  startRoleRotator,
} from './animations.js';
import {
  applyTheme,
  bindContactForm,
  bindThemeToggles,
  getStoredTheme,
  initMobileDrawer,
} from './interactions.js';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBorderBeam({
  size,
  duration,
  delay = 0,
  colorFrom = '#2dd4bf',
  colorTo = '#6366f1',
}) {
  return `
    <div class="border-beam-wrap" aria-hidden="true">
      <div
        class="border-beam"
        style="width: ${size}px; height: ${size}px; offset-path: rect(0 auto auto 0 round ${size}px); --color-from: ${colorFrom}; --color-to: ${colorTo}; animation-duration: ${duration}s; animation-delay: -${delay}s;"
      ></div>
    </div>
  `;
}

function renderAmbientBg({ withOrbitalCanvas = false } = {}) {
  return `
    <div class="ambient-bg" aria-hidden="true">
      <div class="ambient-blob-left"></div>
      <div class="ambient-blob-right"></div>
      <div class="ambient-grid"></div>
      <div class="ambient-dots"></div>
      ${
        withOrbitalCanvas
          ? '<canvas class="hero-orbital-canvas" data-testid="hero-orbital-canvas"></canvas>'
          : ''
      }
    </div>
  `;
}

function renderHeader(currentRoute, theme) {
  const isDark = theme === 'dark';
  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const themeIcon = renderUiIcon(isDark ? 'sun' : 'moon');

  const desktopLinks = NAV_ITEMS.map((item) => {
    const isCurrent = currentRoute === item.route;
    return `
      <li>
        <a
          href="${item.route}"
          data-route-link
          class="desktop-nav-link"
          ${isCurrent ? 'aria-current="page"' : ''}
        >
          <span class="desktop-nav-link__bg" aria-hidden="true"></span>
          ${renderUiIcon(item.icon, 'desktop-nav-link__icon')}
          <span class="desktop-nav-link__label">${escapeHtml(item.label)}</span>
        </a>
      </li>
    `;
  }).join('');

  return `
    <div class="header-glow-frame animate-gradient-x">
      <nav class="header-nav" aria-label="Primary">
        <div class="mobile-bar">
          <a href="/" data-route-link class="brand-mark">
            ${escapeHtml(PROFILE.brandShort)}<span class="text-brand">.</span>
          </a>
          <div class="mobile-actions">
            <button
              type="button"
              class="icon-btn"
              data-theme-toggle
              aria-label="${themeLabel}"
              title="${themeLabel}"
            >
              <span class="theme-toggle-icon">${themeIcon}</span>
            </button>
            <button
              type="button"
              id="mobile-menu-btn"
              class="icon-btn icon-btn--menu"
              aria-label="Open menu"
              aria-expanded="false"
              aria-controls="mobile-nav-drawer"
            >
              ${renderUiIcon('menu')}
            </button>
          </div>
        </div>

        <ul class="desktop-nav-list">
          ${desktopLinks}
          <li aria-hidden="true" class="nav-divider"></li>
          <li>
            <button
              type="button"
              class="icon-btn"
              data-theme-toggle
              aria-label="${themeLabel}"
              title="${themeLabel}"
            >
              <span class="theme-toggle-icon">${themeIcon}</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  `;
}

function renderMobileDrawer(currentRoute, theme) {
  const isDark = theme === 'dark';
  const themeActionLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const themeShortLabel = isDark ? 'Light mode' : 'Dark mode';
  const themeIcon = renderUiIcon(isDark ? 'sun' : 'moon');

  const drawerLinks = NAV_ITEMS.map((item) => {
    const isCurrent = currentRoute === item.route;
    return `
      <li>
        <a
          href="${item.route}"
          data-route-link
          class="mobile-drawer__link"
          ${isCurrent ? 'aria-current="page"' : ''}
        >
          ${renderUiIcon(item.icon)}
          <span>${escapeHtml(item.label)}</span>
        </a>
      </li>
    `;
  }).join('');

  return `
    <div
      id="mobile-nav-drawer"
      class="mobile-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      hidden
    >
      <div class="mobile-drawer__backdrop" data-drawer-backdrop aria-hidden="true"></div>
      <nav class="mobile-drawer__panel" aria-label="Mobile navigation">
        <div class="mobile-drawer__head">
          <a href="/" data-route-link class="mobile-drawer__brand">
            ${escapeHtml(PROFILE.brandShort)}<span class="text-brand">.</span>
          </a>
          <button
            type="button"
            id="mobile-drawer-close"
            class="icon-btn icon-btn--menu icon-btn--drawer-close"
            aria-label="Close menu"
          >
            ${renderUiIcon('x')}
          </button>
        </div>

        <ul class="mobile-drawer__list">
          ${drawerLinks}
        </ul>

        <div class="mobile-drawer__foot">
          <button type="button" class="mobile-theme-btn" data-theme-toggle aria-label="${themeActionLabel}">
            <span class="theme-toggle-label">${themeShortLabel}</span>
            <span class="theme-toggle-icon">${themeIcon}</span>
          </button>
        </div>
      </nav>
    </div>
  `;
}

function renderFooter() {
  const footerNavLinks = NAV_ITEMS.map(
    (item) => `
      <li>
        <a href="${item.route}" data-route-link class="footer-nav-link">${escapeHtml(item.label)}</a>
      </li>
    `
  ).join('');

  const footerSocials = PROFILE.socials
    .map(
      (social) => `
      <a
        href="${social.href}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="${escapeHtml(social.label)}"
        class="social-circle social-circle--sm"
      >
        ${renderSocialIcon(social.icon)}
      </a>
    `
    )
    .join('');

  return `
    <div class="container-page footer-inner">
      <div class="footer-top">
        <div class="footer-brand-col">
          <a href="/" data-route-link class="footer-brand-link">${escapeHtml(PROFILE.displayName)}<span class="text-brand">.</span></a>
          <p class="footer-summary">${escapeHtml(PROFILE.footerSummary)}</p>
          <p class="footer-location">
            ${renderUiIcon('map-pin')}
            <span>${escapeHtml(PROFILE.location)}</span>
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 class="footer-heading">Explore</h2>
          <ul class="footer-nav-grid">
            ${footerNavLinks}
          </ul>
        </nav>

        <div>
          <h2 class="footer-heading">Get in touch</h2>
          <a href="mailto:${PROFILE.email}" class="footer-email-link">
            ${renderUiIcon('mail')}
            <span>${escapeHtml(PROFILE.email)}</span>
          </a>
          <div class="footer-socials">
            ${footerSocials}
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="footer-copy">© 2026 ${escapeHtml(PROFILE.displayName)}. All rights reserved.</p>
      </div>
    </div>
  `;
}

function renderPageHeader(eyebrow, title, subtitle) {
  return `
    <header class="page-header">
      <h1 class="page-title">
        <span class="page-title__eyebrow">${escapeHtml(eyebrow)}</span>
        <span class="page-title__main">${escapeHtml(title)}</span>
      </h1>
      <p class="page-subtitle">${escapeHtml(subtitle)}</p>
    </header>
  `;
}

function renderNextCard(eyebrow, label, href) {
  return `
    <div class="next-page-wrap">
      <a href="${href}" data-route-link class="next-page-card">
        <span class="next-page-card__eyebrow">${escapeHtml(eyebrow)}</span>
        <span class="next-page-card__title">
          <span>${escapeHtml(label)}</span>
          ${renderUiIcon('arrow-right')}
        </span>
      </a>
    </div>
  `;
}

function renderStackPills(stack) {
  return `
    <ul class="stack-list">
      ${stack
        .map(
          (tech) => `
        <li class="stack-pill">
          ${renderTechIcon(tech.id, tech.color)}
          <span>${escapeHtml(tech.label)}</span>
        </li>
      `
        )
        .join('')}
    </ul>
  `;
}

function renderHomePage() {
  const sparklesSvg = SPARKLES.map(
    (s) => `
      <svg
        class="sparkle"
        viewBox="0 0 21 21"
        width="16"
        height="16"
        aria-hidden="true"
        style="left: ${s.left}; top: ${s.top}; --sparkle-scale: ${s.scale}; animation-delay: ${s.delay}; animation-duration: ${s.duration};"
      >
        <path
          d="M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z"
          fill="${s.fill}"
        ></path>
      </svg>
    `
  ).join('');

  const roleItems = PROFILE.heroRoles
    .map(
      (role, index) => `
      <span
        class="hero-role-item ${index === 0 ? 'flip-word' : 'is-hidden'}"
        aria-hidden="${index === 0 ? 'false' : 'true'}"
      >${escapeHtml(role)}</span>
    `
    )
    .join('');

  const heroSocials = PROFILE.socials
    .map(
      (social) => `
      <li>
        <a
          href="${social.href}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="${escapeHtml(social.label)}"
          class="social-circle"
        >
          ${renderSocialIcon(social.icon)}
        </a>
      </li>
    `
    )
    .join('');

  const bioParagraphs = ABOUT.paragraphs
    .map(
      (p) => `
      <p
        class="about-para ${p.lead ? 'about-para--lead' : ''}"
        data-reveal
        ${p.delay !== '0s' ? `style="--reveal-delay: ${p.delay};"` : ''}
      >
        ${escapeHtml(p.text)}
      </p>
    `
    )
    .join('');

  const aboutLinks = ABOUT.links
    .map(
      (link) => `
      <a href="${link.href}" data-route-link class="inline-arrow-link">
        <span>${escapeHtml(link.label)}</span>
        ${renderUiIcon('arrow-right')}
      </a>
    `
    )
    .join('');

  const statCells = ABOUT.stats
    .map(
      (stat) => `
      <div
        class="stat-cell"
        data-reveal
        ${stat.delay !== '0s' ? `style="--reveal-delay: ${stat.delay};"` : ''}
      >
        <dt class="stat-label">${escapeHtml(stat.label)}</dt>
        <dd class="stat-value">${escapeHtml(stat.value)}</dd>
      </div>
    `
    )
    .join('');

  return `
    <section aria-label="Introduction" class="hero-section">
      ${renderAmbientBg({ withOrbitalCanvas: true })}

      <div class="container-page hero-grid">
        <div>
          <div class="hero-enter" style="--enter-delay: 0s;">
            <div class="hero-badge-wrap">
              <p class="hero-badge-text animate-shiny-text">
                <span>${escapeHtml(PROFILE.heroBadge)}</span>
                ${renderUiIcon('arrow-right', 'hero-badge-arrow')}
              </p>
            </div>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.08s;">
            <h1 class="hero-title">
              <span class="hero-hello-wrap">
                <div class="hero-sparkle-box">
                  ${sparklesSvg}
                  <strong>Hello</strong>
                </div>
              </span>
              <span class="hero-name-line">
                I'm <span class="text-brand">${escapeHtml(PROFILE.fullName)}</span>
              </span>
            </h1>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.16s;">
            <div class="hero-role-box">
              <div class="hero-role-inner" id="hero-role-rotator">
                <div class="hero-role-stack" aria-live="polite" aria-atomic="true">
                  ${roleItems}
                </div>
              </div>
            </div>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.24s;">
            <p class="hero-summary">${escapeHtml(PROFILE.heroSummary)}</p>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.28s;">
            <p class="hero-meta">
              ${renderUiIcon('map-pin', 'hero-meta__pin')}
              <span>${escapeHtml(PROFILE.location)}</span>
              <span class="hero-meta__sep" aria-hidden="true">•</span>
              <span class="hero-availability">
                <span class="hero-availability__dot" aria-hidden="true"></span>
                ${escapeHtml(PROFILE.availability)}
              </span>
            </p>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.32s;">
            <div class="hero-actions">
              <a href="/projects" data-route-link class="btn-moving-border">
                <span class="btn-moving-border__track" aria-hidden="true">
                  <span class="moving-border-glow"></span>
                </span>
                <span class="btn-moving-border__inner">View My Work</span>
              </a>

              <a
                href="${RESUME_URL}"
                target="_blank"
                rel="noopener noreferrer"
                download="Nur_Islam_WordPress_Developer_Resume.pdf"
                class="btn-primary-pill"
              >
                ${renderUiIcon('download')}
                <span>Get Resume</span>
              </a>
            </div>
          </div>

          <div class="hero-enter" style="--enter-delay: 0.4s;">
            <ul class="social-list">
              ${heroSocials}
            </ul>
          </div>
        </div>

        <div class="hero-enter hero-visual" style="--enter-delay: 0.16s;">
          <div class="portrait-card">
            <img
              src="${PORTRAIT_SRC}"
              alt="${escapeHtml(PROFILE.displayName)} — ${escapeHtml(PROFILE.role)}"
              width="720"
              height="900"
              class="portrait-card__img"
            />
            <div class="portrait-card__vignette" aria-hidden="true"></div>
            <div class="portrait-card__bottom-fade" aria-hidden="true"></div>
            <div class="portrait-card__tint" aria-hidden="true"></div>
            ${renderBorderBeam({ size: 130, duration: 7 })}
          </div>

          <div class="code-window" aria-hidden="true">
            <div class="code-window__bar">
              <span class="code-dot code-dot--red"></span>
              <span class="code-dot code-dot--yellow"></span>
              <span class="code-dot code-dot--green"></span>
              <span class="code-window__title">WordPress Developer</span>
            </div>
            <pre class="code-window__pre"><code><span class="tok-kw">const</span> <span class="tok-id">Developer</span> = {
  <span class="tok-key">years</span>: <span class="tok-num">4</span>,
  <span class="tok-key">cms</span>: [<span class="tok-str">'WordPress'</span>, <span class="tok-str">'Shopify'</span>],
  <span class="tok-key">shop</span>: [<span class="tok-str">'WooCommerce'</span>, <span class="tok-str">'Crocoblock'</span>, <span class="tok-str">'ACF'</span>],
  <span class="tok-key">ui</span>: [<span class="tok-str">'HTML5'</span>, <span class="tok-str">'CSS3'</span>, <span class="tok-str">'JS'</span>, <span class="tok-str">'React.js'</span>],
  <span class="tok-key">backend</span>: [<span class="tok-str">'PHP'</span>, <span class="tok-str">'MySQL'</span>, <span class="tok-str">'REST API'</span>],
  <span class="tok-key">ai</span>: [<span class="tok-str">'ChatGPT'</span>, <span class="tok-str">'Claude'</span>, <span class="tok-str">'Lovable'</span>],
  <span class="tok-key">openToWork</span>: <span class="tok-num">true</span>,
}</code></pre>
          </div>
        </div>
      </div>
    </section>

    <section aria-labelledby="about-heading" class="about-section">
      <div class="container-page">
        <div data-reveal>
          <p class="section-eyebrow">${escapeHtml(ABOUT.eyebrow)}</p>
          <h2 id="about-heading" class="about-heading">${escapeHtml(ABOUT.heading)}</h2>
        </div>

        <div class="about-grid">
          <div data-reveal style="--reveal-delay: 0.08s;">
            <div class="about-portrait-wrap">
              <div class="portrait-card portrait-card--about">
                <img
                  src="${PORTRAIT_SRC}"
                  alt="${escapeHtml(PROFILE.displayName)} portrait"
                  width="640"
                  height="960"
                  loading="lazy"
                  class="portrait-card__img"
                />
                <div class="portrait-card__vignette" aria-hidden="true"></div>
                <div class="portrait-card__bottom-fade" aria-hidden="true"></div>
                <div class="portrait-card__tint" aria-hidden="true"></div>
                ${renderBorderBeam({
                  size: 120,
                  duration: 9,
                  colorFrom: '#6366f1',
                  colorTo: '#2dd4bf',
                })}
              </div>
            </div>
          </div>

          <div class="about-copy">
            ${bioParagraphs}

            <div data-reveal style="--reveal-delay: 0.16s;">
              <blockquote class="about-quote">
                <p class="about-quote__text">“${escapeHtml(ABOUT.quote)}”</p>
                <cite class="about-quote__cite">
                  <span class="text-foreground">${escapeHtml(PROFILE.displayName)}</span>
                  <span class="about-quote__role">${escapeHtml(PROFILE.role)}</span>
                </cite>
              </blockquote>
            </div>

            <div data-reveal style="--reveal-delay: 0.24s;">
              <div class="about-links">
                ${aboutLinks}
              </div>
            </div>
          </div>
        </div>

        <dl class="stats-grid">
          ${statCells}
        </dl>
      </div>
    </section>
  `;
}

function renderSkillsPage() {
  const cards = SKILLS.map((cat, idx) => {
    const delay = `${Math.min(idx * 0.05, 0.25).toFixed(2)}s`;
    const chips = cat.items
      .map(
        (item) => `
        <span class="skill-chip-wrap">
          <button
            type="button"
            class="skill-chip ${item.core ? 'skill-chip--core' : ''}"
          >
            ${renderTechIcon(item.id, item.color)}
            <span>${escapeHtml(item.label)}</span>
          </button>
          <span role="tooltip" class="skill-tooltip">${escapeHtml(item.tooltip)}</span>
        </span>
      `
      )
      .join('');

    return `
      <div class="${cat.wide ? 'skill-card-item--wide' : ''}">
        <div data-reveal style="--reveal-delay: ${delay}; height: 100%;">
          <article class="skill-card" data-spotlight style="--accent: ${cat.accent};">
            <span class="skill-card__rule" aria-hidden="true"></span>
            <span class="skill-card__glow" aria-hidden="true"></span>
            <header class="skill-card__header">
              <div class="skill-card__icon" aria-hidden="true">
                ${renderCategoryIcon(cat.icon)}
              </div>
              <div>
                <h2 class="skill-card__title">${escapeHtml(cat.title)}</h2>
                <p class="skill-card__count">${cat.items.length} technologies</p>
              </div>
            </header>
            <div class="skill-chips">
              ${chips}
            </div>
          </article>
        </div>
      </div>
    `;
  }).join('');

  return `
    <section class="subpage-section">
      ${renderAmbientBg()}
      <div class="container-page" style="position: relative;">
        ${renderPageHeader(
          'Technical Skills',
          'The tools I build with',
          'Four years of WordPress, Elementor, WooCommerce, and frontend development: grouped by where each tool sits, from UI implementation to performance optimization and deployment.'
        )}
        <div class="skills-grid">
          ${cards}
        </div>
        ${renderNextCard('Next: Experience', "Where I've put them to work", '/experience')}
      </div>
    </section>
  `;
}

function renderExperiencePage() {
  const items = EXPERIENCE.map((exp, idx) => {
    const revealedAttr = idx === 0 ? 'data-revealed="true"' : '';
    return `
      <li class="timeline-item" data-reveal ${revealedAttr}>
        <div class="timeline-meta">
          <p class="timeline-period">${escapeHtml(exp.period)}</p>
          <p class="timeline-location">${escapeHtml(exp.location)}</p>
        </div>

        <div class="timeline-dot-outer" aria-hidden="true">
          <div class="timeline-dot-inner"></div>
        </div>

        <div class="timeline-card-col">
          <article class="timeline-card">
            <div class="exp-header">
              <h2 class="exp-role">${escapeHtml(exp.role)}</h2>
              ${exp.current ? '<span class="badge-current">Current</span>' : ''}
            </div>
            <p class="exp-company">${escapeHtml(exp.company)}</p>
            <ul class="bullet-list">
              ${exp.bullets
                .map(
                  (bullet) => `
                <li class="bullet-item">
                  <span class="bullet-dot" aria-hidden="true"></span>
                  <span>${escapeHtml(bullet)}</span>
                </li>
              `
                )
                .join('')}
            </ul>
            ${renderStackPills(exp.stack)}
          </article>
        </div>
      </li>
    `;
  }).join('');

  return `
    <section class="subpage-section">
      ${renderAmbientBg()}
      <div class="container-page" style="position: relative;">
        ${renderPageHeader(
          'Work Experience',
          "Where I've worked",
          'Four years of hands-on experience developing scalable web solutions, integrating third-party services, optimizing performance, and managing deployments and ongoing maintenance.'
        )}

        <div class="timeline-container">
          <div class="timeline-rail" aria-hidden="true">
            <span class="timeline-beam"></span>
          </div>
          <ol class="timeline-list">
            ${items}
          </ol>
        </div>

        ${renderNextCard('Next: Education', 'My academic background', '/education')}
      </div>
    </section>
  `;
}

function renderEducationPage() {
  const items = EDUCATION.map(
    (edu) => `
    <li class="timeline-item" data-reveal data-revealed="true">
      <div class="timeline-meta">
        <p class="timeline-period">${escapeHtml(edu.period)}</p>
        <p class="timeline-location">${escapeHtml(edu.location)}</p>
      </div>

      <div class="timeline-dot-outer" aria-hidden="true">
        <div class="timeline-dot-inner"></div>
      </div>

      <div class="timeline-card-col">
        <article class="timeline-card">
          <div class="edu-row">
            <div class="edu-logo-box">
              ${
                edu.logo
                  ? `<img
                      src="${edu.logo}"
                      alt="${escapeHtml(edu.institution)} logo"
                      width="64"
                      height="64"
                      class="edu-logo-img"
                    />`
                  : `<span class="edu-logo-monogram" aria-hidden="true">${escapeHtml(edu.monogram || 'ED')}</span>`
              }
            </div>
            <div class="edu-info">
              <h2 class="edu-title">
                ${
                  edu.href
                    ? `<a
                        href="${edu.href}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="edu-link"
                      >
                        ${escapeHtml(edu.institution)}
                      </a>`
                    : escapeHtml(edu.institution)
                }
              </h2>
              <p class="edu-degree">${escapeHtml(edu.degree)} — ${escapeHtml(edu.field)}</p>
              ${edu.grade ? `<span class="edu-grade">${escapeHtml(edu.grade)}</span>` : ''}
            </div>
          </div>
        </article>
      </div>
    </li>
  `
  ).join('');

  return `
    <section class="subpage-section">
      ${renderAmbientBg()}
      <div class="container-page" style="position: relative;">
        ${renderPageHeader(
          'Education & Training',
          'Academic background',
          'Computer science education alongside specialized WordPress, Elementor, and Shopify training.'
        )}

        <div class="timeline-container">
          <div class="timeline-rail" aria-hidden="true">
            <span class="timeline-beam"></span>
          </div>
          <ol class="timeline-list">
            ${items}
          </ol>
        </div>

        ${renderNextCard('Next: Projects', "Websites I've built", '/projects')}
      </div>
    </section>
  `;
}

function renderProjectsPage() {
  const cards = PROJECTS.map((project, idx) => {
    const figureInner = project.monogram
      ? `
        <div
          role="img"
          aria-label="${escapeHtml(project.imageAlt)}"
          class="project-monogram"
          ${project.monogramBg ? `style="--monogram-bg: ${project.monogramBg};"` : ''}
        >
          <div class="project-monogram__grid" aria-hidden="true"></div>
          <div class="project-monogram__overlay" aria-hidden="true"></div>
          <div class="project-monogram__content">
            <span class="project-monogram__letter">${escapeHtml(project.monogram)}</span>
            <span class="project-monogram__label">${escapeHtml(project.title)}</span>
          </div>
        </div>
      `
      : `
        <img
          src="${project.image}"
          alt="${escapeHtml(project.imageAlt)}"
          width="1200"
          height="1000"
          loading="${idx === 0 ? 'eager' : 'lazy'}"
          class="project-img"
        />
      `;

    const actionFooter = project.url
      ? `
        <a
          href="${project.url}"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit ${escapeHtml(project.title)} (opens in new tab)"
          class="project-visit-link"
        >
          <span>Visit ${escapeHtml(project.urlLabel)}</span>
          ${renderUiIcon('arrow-up-right')}
        </a>
      `
      : `<p class="project-private-note">${escapeHtml(project.privateNote)}</p>`;

    return `
      <div data-reveal>
        <article class="project-card ${project.reverseOnDesktop ? 'project-card--reverse' : ''}">
          ${project.hasBorderBeam ? renderBorderBeam({ size: 200, duration: 10 }) : ''}
          <figure class="project-figure">
            ${figureInner}
          </figure>
          <div class="project-body">
            <p class="project-category">${escapeHtml(project.category)}</p>
            <h2 class="project-title">${escapeHtml(project.title)}</h2>
            <ul class="bullet-list">
              ${project.bullets
                .map(
                  (bullet) => `
                <li class="bullet-item">
                  <span class="bullet-dot" aria-hidden="true"></span>
                  <span>${escapeHtml(bullet)}</span>
                </li>
              `
                )
                .join('')}
            </ul>
            ${renderStackPills(project.stack)}
            ${actionFooter}
          </div>
        </article>
      </div>
    `;
  }).join('');

  return `
    <section class="subpage-section">
      ${renderAmbientBg()}
      <div class="container-page" style="position: relative;">
        ${renderPageHeader(
          'Selected Projects',
          "Websites I've built",
          'Production WordPress and Elementor websites delivered from Figma designs with responsive layouts, cross-browser compatibility, and fast page speed.'
        )}

        <div class="projects-stack">
          ${cards}
        </div>

        ${renderNextCard('Next: Contact', "Let's build something", '/contact')}
      </div>
    </section>
  `;
}

function renderContactPage() {
  const elsewhereLinks = PROFILE.socials
    .map(
      (social) => `
      <a
        href="${social.href}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="${escapeHtml(social.label)}"
        class="social-circle"
      >
        ${renderSocialIcon(social.icon)}
      </a>
    `
    )
    .join('');

  return `
    <section class="subpage-section">
      ${renderAmbientBg()}
      <div class="container-page" style="position: relative;">
        ${renderPageHeader(
          'Contact',
          "Let's build something",
          'Open to WordPress development roles and interesting product work. Send me a message below, or reach me directly, whichever you prefer.'
        )}

        <div class="contact-grid">
          <div class="contact-info-list">
            <a href="mailto:${PROFILE.email}" class="contact-card contact-card--link">
              <span class="contact-card__icon" aria-hidden="true">${renderUiIcon('mail')}</span>
              <span class="contact-card__text">
                <span class="contact-card__label">Email</span>
                <span class="contact-card__value">${escapeHtml(PROFILE.email)}</span>
              </span>
            </a>

            <a href="${PROFILE.phoneHref}" class="contact-card contact-card--link">
              <span class="contact-card__icon" aria-hidden="true">${renderUiIcon('phone')}</span>
              <span class="contact-card__text">
                <span class="contact-card__label">Phone</span>
                <span class="contact-card__value">${escapeHtml(PROFILE.phone)}</span>
              </span>
            </a>

            <a
              href="${PROFILE.website}"
              target="_blank"
              rel="noopener noreferrer"
              class="contact-card contact-card--link"
            >
              <span class="contact-card__icon" aria-hidden="true">${renderUiIcon('globe')}</span>
              <span class="contact-card__text">
                <span class="contact-card__label">Website</span>
                <span class="contact-card__value">${escapeHtml(PROFILE.websiteLabel)}</span>
              </span>
            </a>

            <div class="contact-card">
              <span class="contact-card__icon" aria-hidden="true">${renderUiIcon('map-pin')}</span>
              <span class="contact-card__text">
                <span class="contact-card__label">Location</span>
                <span class="contact-card__value">${escapeHtml(PROFILE.location)}</span>
              </span>
            </div>

            <div class="contact-elsewhere">
              <p class="contact-elsewhere__title">Elsewhere</p>
              <div class="contact-elsewhere__list">
                ${elsewhereLinks}
              </div>
            </div>
          </div>

          <form class="contact-form" id="contact-form" novalidate>
            <div class="form-honeypot" aria-hidden="true">
              <label for="contact-company">Company</label>
              <input id="contact-company" name="company" tabindex="-1" autocomplete="off" />
            </div>

            <div class="form-row-2">
              <div>
                <label class="form-label" for="contact-name">
                  Name <span aria-hidden="true" class="form-required">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  maxlength="50"
                  required
                  autocomplete="name"
                  placeholder="Your name"
                  class="form-input"
                />
                <p class="form-error" data-error-for="name" role="alert" hidden></p>
              </div>

              <div>
                <label class="form-label" for="contact-email">
                  Email <span aria-hidden="true" class="form-required">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  maxlength="50"
                  required
                  autocomplete="email"
                  placeholder="you@company.com"
                  class="form-input"
                />
                <p class="form-error" data-error-for="email" role="alert" hidden></p>
              </div>
            </div>

            <div class="form-group--spaced">
              <label class="form-label" for="contact-subject">
                Subject <span aria-hidden="true" class="form-required">*</span>
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                maxlength="100"
                required
                placeholder="What's this about?"
                class="form-input"
              />
              <p class="form-error" data-error-for="subject" role="alert" hidden></p>
            </div>

            <div class="form-group--spaced">
              <label class="form-label" for="contact-message">
                Message <span aria-hidden="true" class="form-required">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows="6"
                maxlength="500"
                required
                placeholder="Tell me about the role or project..."
                class="form-textarea"
              ></textarea>
              <div class="form-message-meta">
                <p class="form-error" data-error-for="message" role="alert" hidden></p>
                <span id="contact-char-count" class="form-counter">0 / 500</span>
              </div>
            </div>

            <div id="contact-form-status" class="form-status" role="status" hidden>
              ${renderUiIcon('circle-check')}
              <span id="contact-form-status-text"></span>
            </div>

            <div class="form-actions">
              <button type="submit" id="contact-submit-btn" class="form-submit" disabled>
                ${renderUiIcon('send')}
                <span>Send message</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `;
}

const ROUTE_RENDERERS = {
  '/': renderHomePage,
  '/skills': renderSkillsPage,
  '/experience': renderExperiencePage,
  '/education': renderEducationPage,
  '/projects': renderProjectsPage,
  '/contact': renderContactPage,
};

function updateDocumentMeta(route) {
  const meta = getRouteMeta(route);
  document.title = meta.title;

  const descTag = document.querySelector('meta[name="description"]');
  if (descTag) descTag.setAttribute('content', meta.description);

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', meta.title);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', meta.description);
}

function syncActiveNavLinks(route) {
  document.querySelectorAll('[data-route-link]').forEach((link) => {
    const href = normalizeRoute(link.getAttribute('href'));
    const isNav =
      link.classList.contains('desktop-nav-link') ||
      link.classList.contains('mobile-drawer__link');

    if (!isNav) return;

    if (href === route) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function bootstrapApp() {
  const headerEl = document.getElementById('site-header');
  const drawerRootEl = document.getElementById('mobile-drawer-root');
  const mainEl = document.getElementById('main');
  const footerEl = document.getElementById('site-footer');

  if (!headerEl || !drawerRootEl || !mainEl || !footerEl) {
    return;
  }

  let currentRoute = normalizeRoute(window.location.pathname);
  const initialTheme = getStoredTheme();
  applyTheme(initialTheme);

  headerEl.innerHTML = renderHeader(currentRoute, initialTheme);
  drawerRootEl.innerHTML = renderMobileDrawer(currentRoute, initialTheme);
  footerEl.innerHTML = renderFooter();

  bindThemeToggles(document);
  const drawerController = initMobileDrawer();
  initScrollProgress();

  let pageCleanups = [];

  const cleanupPageEffects = () => {
    pageCleanups.forEach((fn) => fn());
    pageCleanups = [];
  };

  const renderPage = (targetRoute, { scroll = true } = {}) => {
    cleanupPageEffects();
    currentRoute = normalizeRoute(targetRoute);
    updateDocumentMeta(currentRoute);
    syncActiveNavLinks(currentRoute);

    const renderer = ROUTE_RENDERERS[currentRoute] || renderHomePage;
    mainEl.innerHTML = renderer();

    if (scroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    pageCleanups.push(initScrollReveals(mainEl));
    pageCleanups.push(initSpotlights(mainEl));

    if (currentRoute === '/') {
      const rotatorEl = document.getElementById('hero-role-rotator');
      const canvasEl = mainEl.querySelector('.hero-orbital-canvas');
      pageCleanups.push(startRoleRotator(rotatorEl));
      pageCleanups.push(initOrbitalCanvas(canvasEl));
    }

    if (currentRoute === '/contact') {
      const formEl = document.getElementById('contact-form');
      pageCleanups.push(bindContactForm(formEl));
    }
  };

  const navigate = (href, { push = true } = {}) => {
    const nextRoute = normalizeRoute(href);
    drawerController.close();

    if (push && nextRoute !== currentRoute) {
      window.history.pushState({ route: nextRoute }, '', nextRoute);
    }

    renderPage(nextRoute, { scroll: true });
  };

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target.closest('a[data-route-link]');
    if (!link) return;

    event.preventDefault();
    const href = link.getAttribute('href') || '/';
    navigate(href, { push: true });
  });

  window.addEventListener('popstate', () => {
    navigate(window.location.pathname, { push: false });
  });

  renderPage(currentRoute, { scroll: false });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}

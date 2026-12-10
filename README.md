# Nur Islam — Personal Portfolio

A modern, responsive personal portfolio website showcasing my experience, technical skills, selected projects, and professional background as a WordPress Developer.

**Live Website:** https://nurislam-dev.ai.studio/

**GitHub Repository:** https://github.com/Nurislam3439/Portfolio-website-

---

## Overview

This portfolio is designed to present my professional profile, development experience, technical expertise, and selected web projects in a clean and interactive interface.

It highlights my work in WordPress development, Elementor, WooCommerce, frontend development, website optimization, and custom website solutions.

The website features a modern design system, smooth animations, responsive layouts, and a user-friendly navigation experience.

## Features

- **Modern UI/UX:** Clean, minimal, and professional portfolio design.
- **Fully Responsive:** Optimized for desktop, tablet, and mobile devices.
- **Multi-Page Navigation:** Dedicated pages for Home, Skills, Experience, Education, Projects, and Contact.
- **Dark & Light Mode:** Theme switching with saved user preference.
- **Interactive Hero Section:** Animated role rotator and orbital background effects.
- **Smooth Animations:** Scroll reveals, spotlight effects, and visual transitions.
- **Project Showcase:** Selected projects with descriptions, technologies, and external links.
- **Skills Overview:** Organized technical skills with interactive tooltips.
- **Professional Experience:** Work history and technical responsibilities.
- **Education & Training:** Academic background and professional training.
- **Contact Section:** Contact information and a validated message form.
- **SEO Essentials:** Page titles, meta descriptions, canonical URL, and Open Graph metadata.
- **Accessibility:** Semantic HTML, keyboard-friendly navigation, and accessible labels.

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic website structure |
| CSS3 | Styling, layouts, animations, and responsiveness |
| JavaScript (ES Modules) | Interactive functionality and dynamic rendering |
| Vite | Development server and production build |
| TypeScript | Project configuration and type-checking tooling |
| Node.js & npm | Development environment and package management |
| Git & GitHub | Version control and source code management |

## Project Structure

```text
Portfolio-website/
│
├── assets/
│   ├── images/
│   ├── projects/
│   └── logos/
│
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── animations.css
│
├── js/
│   ├── main.js
│   ├── data.js
│   ├── animations.js
│   ├── interactions.js
│   ├── icons.js
│   └── logic.js
│
├── public/
│   └── assets/
│       └── aistudio/
│
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Portfolio Sections

### 1. Home
Introduction, professional overview, animated role presentation, and about section.

### 2. Skills
Technical expertise organized into categories:

- Programming Languages
- WordPress & CMS
- Styling & Frontend
- E-Commerce Development
- APIs & Integrations
- Performance & SEO
- DevOps & Tools
- Development Practices

### 3. Experience
Professional work experience, responsibilities, and technologies used.

### 4. Education
Academic qualifications, professional training, and certifications.

### 5. Projects
Selected projects demonstrating experience in:

- Financial consultancy websites
- Corporate business websites
- Local service websites
- Healthcare websites

### 6. Contact
Contact information, social profiles, and a validated contact form.

## Featured Projects

| Project | Category | Website |
|---|---|---|
| Foreign Exchange (FX) Consultancy | Financial Consultancy | [View Project](https://webmasterium.net/fxoc/) |
| Premier Call Solutions | Corporate Business | [View Project](https://premiercallsolutions.com/) |
| Synergy Pest Control | Local Services | [View Project](https://synergy-pest.com/) |
| Medical Health Diagnose & Treat | Healthcare | [View Project](https://etherisdigital.fr/) |

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Nurislam3439/Portfolio-website-.git
```

**2. Navigate to the project directory**

```bash
cd Portfolio-website-
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

Open the local URL displayed in your terminal. The development server is configured to use port `3000`.

### Production Build

To generate an optimized production build:

```bash
npm run build
```

The production files will be generated inside the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Type Checking

```bash
npm run lint
```

## Customization

Most portfolio content is centrally managed through:

```text
js/data.js
```

You can update:

- Personal information
- Professional introduction
- Technical skills
- Work experience
- Education
- Project details
- Social media links
- Resume file path

For visual customization, edit the CSS files inside the `css/` directory.

## Deployment

The project can be deployed using static hosting platforms such as:

- [Vercel](https://vercel.com/)
- [Netlify](https://www.netlify.com/)
- [GitHub Pages](https://pages.github.com/)

**Build Command:**
```bash
npm run build
```

**Output Directory:**
```text
dist
```

For hosting with client-side routes, configure the hosting platform to serve `index.html` as the fallback for supported application routes.

## Contact

**Nur Islam**  
WordPress Developer  
Dhaka, Bangladesh

- **Portfolio:** https://nurislam-dev.ai.studio/
- **GitHub:** https://github.com/Nurislam3439
- **LinkedIn:** https://www.linkedin.com/in/nurrislam/
- **Email:** nurislam57991@gmail.com

---

## License

This project is a personal portfolio website. All rights to personal content, branding, and original assets belong to their respective owners.

Please contact me before reusing any personal branding, photographs, or portfolio assets.

---

**Designed & Developed by Nur Islam**  
Building modern, responsive, and performance-focused web experiences.

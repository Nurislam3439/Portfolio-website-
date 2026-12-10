// Scroll progress, scroll-reveal observer, card spotlights, role rotator, and 3D orbital canvas

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function initScrollProgress() {
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 0);
    const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    doc.style.setProperty('--scroll-progress', ratio.toFixed(4));
  };

  const onScroll = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

export function initScrollReveals(root = document) {
  const targets = Array.from(root.querySelectorAll('[data-reveal]'));
  if (targets.length === 0) {
    return () => {};
  }

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => {
      el.setAttribute('data-revealed', 'true');
    });
    return () => {};
  }

  const revealInView = (el) => {
    el.setAttribute('data-revealed', 'true');
  };

  const viewportRevealThreshold = window.innerHeight * 0.96;
  let pending = [];

  targets.forEach((el) => {
    if (el.getAttribute('data-revealed') === 'true') {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top <= viewportRevealThreshold) {
      revealInView(el);
    } else {
      pending.push(el);
    }
  });

  if (pending.length === 0) {
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealInView(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.01,
      rootMargin: '80px 0px 80px 0px',
    }
  );

  pending.forEach((el) => observer.observe(el));

  // Fallback check on scroll ensures elements passed over by fast jumps also reveal
  const onScrollFallback = () => {
    const thresholdY = window.innerHeight * 0.98;
    pending = pending.filter((el) => {
      if (el.getAttribute('data-revealed') === 'true') return false;
      const rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        revealInView(el);
        observer.unobserve(el);
        return false;
      }
      return true;
    });
    if (pending.length === 0) {
      window.removeEventListener('scroll', onScrollFallback);
    }
  };
  window.addEventListener('scroll', onScrollFallback, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', onScrollFallback);
  };
}

export function initSpotlights(root = document) {
  const cards = Array.from(root.querySelectorAll('[data-spotlight]'));
  if (cards.length === 0) {
    return () => {};
  }

  const handlers = cards.map((card) => {
    const onPointerMove = (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    };
    card.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => card.removeEventListener('pointermove', onPointerMove);
  });

  return () => handlers.forEach((cleanup) => cleanup());
}

export function startRoleRotator(container) {
  if (!container) {
    return () => {};
  }

  const items = Array.from(container.querySelectorAll('.hero-role-item'));
  if (items.length <= 1) {
    return () => {};
  }

  let activeIndex = 0;

  const setActive = (nextIndex) => {
    items.forEach((item, index) => {
      const isActive = index === nextIndex;
      item.classList.toggle('is-hidden', !isActive);
      item.setAttribute('aria-hidden', isActive ? 'false' : 'true');
      if (isActive) {
        item.classList.remove('flip-word');
        void item.offsetWidth;
        item.classList.add('flip-word');
      } else {
        item.classList.remove('flip-word');
      }
    });
  };

  setActive(activeIndex);

  const timerId = window.setInterval(() => {
    activeIndex = (activeIndex + 1) % items.length;
    setActive(activeIndex);
  }, 2800);

  return () => window.clearInterval(timerId);
}

// Pure Canvas 2D projection recreating the subtle 3D rotating orbital sphere behind the hero
export function initOrbitalCanvas(canvas) {
  if (!canvas) {
    return () => {};
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {};
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let startTime = performance.now();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(rect.width, 320);
    height = Math.max(rect.height, 320);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }

  const onPointerMove = (event) => {
    pointerX = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    pointerY = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Precompute central icosahedral-style sphere vertices & edges + dual orbital rings
  const sphereLatSteps = 6;
  const sphereLonSteps = 10;
  const sphereRadius = 1.05;
  const spherePoints = [];
  for (let i = 0; i <= sphereLatSteps; i++) {
    const phi = (i / sphereLatSteps) * Math.PI;
    for (let j = 0; j < sphereLonSteps; j++) {
      const theta = (j / sphereLonSteps) * Math.PI * 2;
      spherePoints.push({
        x: sphereRadius * Math.sin(phi) * Math.cos(theta),
        y: sphereRadius * Math.cos(phi),
        z: sphereRadius * Math.sin(phi) * Math.sin(theta),
      });
    }
  }

  const ringPointCount = 48;
  const createRing = (radius, tiltX, tiltZ) => {
    const pts = [];
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const cosZ = Math.cos(tiltZ);
    const sinZ = Math.sin(tiltZ);
    for (let i = 0; i < ringPointCount; i++) {
      const a = (i / ringPointCount) * Math.PI * 2;
      const x0 = radius * Math.cos(a);
      const y0 = 0;
      const z0 = radius * Math.sin(a);
      const y1 = y0 * cosX - z0 * sinX;
      const z1 = y0 * sinX + z0 * cosX;
      const x2 = x0 * cosZ - y1 * sinZ;
      const y2 = x0 * sinZ + y1 * cosZ;
      pts.push({ x: x2, y: y2, z: z1 });
    }
    return pts;
  };

  const ringA = createRing(1.9, Math.PI / 3.2, -0.35);
  const ringB = createRing(2.35, -Math.PI / 4, 0.5);

  const nodesBase = [
    { radius: 1.9, speed: 0.45, phase: 0, tiltX: Math.PI / 3.2, tiltZ: -0.35, size: 11, color: '#2dd4bf' },
    { radius: 1.9, speed: 0.45, phase: Math.PI, tiltX: Math.PI / 3.2, tiltZ: -0.35, size: 9, color: '#6366f1' },
    { radius: 2.35, speed: -0.32, phase: Math.PI / 2, tiltX: -Math.PI / 4, tiltZ: 0.5, size: 10, color: '#38bdf8' },
    { radius: 2.35, speed: -0.32, phase: Math.PI * 1.5, tiltX: -Math.PI / 4, tiltZ: 0.5, size: 8, color: '#2dd4bf' },
  ];

  const projectPoint = (p, rotY, rotX, centerX, centerY, scale) => {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const fov = 5.4;
    const perspective = fov / (fov + z2 + 2.2);
    return {
      x: centerX + x1 * scale * perspective,
      y: centerY + y2 * scale * perspective,
      z: z2,
      p: perspective,
    };
  };

  const drawFrame = (now) => {
    const t = (now - startTime) * 0.001;
    smoothX += (pointerX - smoothX) * 0.05;
    smoothY += (pointerY - smoothY) * 0.05;

    ctx.clearRect(0, 0, width, height);

    const isDark = document.documentElement.classList.contains('dark');
    const centerX = width >= 960 ? width * 0.72 : width * 0.52;
    const centerY = height * 0.48;
    const scale = Math.min(width, height) * 0.23;

    const rotY = t * 0.18 + smoothX * 0.35;
    const rotX = 0.25 + smoothY * 0.22 + Math.sin(t * 0.14) * 0.08;

    const ringStroke = isDark ? 'rgba(45, 212, 191, 0.45)' : 'rgba(0, 121, 116, 0.38)';
    const ringSecondaryStroke = isDark ? 'rgba(99, 102, 241, 0.38)' : 'rgba(99, 102, 241, 0.3)';
    const meshStroke = isDark ? 'rgba(45, 212, 191, 0.35)' : 'rgba(0, 121, 116, 0.28)';

    // Draw orbital rings
    const drawRing = (ringPts, strokeColor, lineWidth) => {
      ctx.beginPath();
      ringPts.forEach((pt, idx) => {
        const proj = projectPoint(pt, rotY, rotX, centerX, centerY, scale);
        if (idx === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      });
      ctx.closePath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    };

    drawRing(ringA, ringStroke, 1.4);
    drawRing(ringB, ringSecondaryStroke, 1.2);

    // Draw central wireframe sphere rings (latitude & longitude lines)
    ctx.strokeStyle = meshStroke;
    ctx.lineWidth = 1;
    for (let i = 1; i < sphereLatSteps; i++) {
      ctx.beginPath();
      for (let j = 0; j <= sphereLonSteps; j++) {
        const pt = spherePoints[i * sphereLonSteps + (j % sphereLonSteps)];
        const proj = projectPoint(pt, rotY * 1.15, rotX, centerX, centerY, scale);
        if (j === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.stroke();
    }
    for (let j = 0; j < sphereLonSteps; j++) {
      ctx.beginPath();
      for (let i = 0; i <= sphereLatSteps; i++) {
        const pt = spherePoints[i * sphereLonSteps + j];
        const proj = projectPoint(pt, rotY * 1.15, rotX, centerX, centerY, scale);
        if (i === 0) ctx.moveTo(proj.x, proj.y);
        else ctx.lineTo(proj.x, proj.y);
      }
      ctx.stroke();
    }

    // Compute orbiting nodes & draw connecting rods
    const projectedNodes = nodesBase.map((n) => {
      const angle = t * n.speed + n.phase;
      const x0 = n.radius * Math.cos(angle);
      const y0 = 0;
      const z0 = n.radius * Math.sin(angle);
      const y1 = y0 * Math.cos(n.tiltX) - z0 * Math.sin(n.tiltX);
      const z1 = y0 * Math.sin(n.tiltX) + z0 * Math.cos(n.tiltX);
      const x2 = x0 * Math.cos(n.tiltZ) - y1 * Math.sin(n.tiltZ);
      const y2 = x0 * Math.sin(n.tiltZ) + y1 * Math.cos(n.tiltZ);
      const proj = projectPoint({ x: x2, y: y2, z: z1 }, rotY, rotX, centerX, centerY, scale);
      return { ...proj, size: n.size, color: n.color };
    });

    ctx.beginPath();
    ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(0, 121, 116, 0.24)';
    ctx.lineWidth = 1;
    for (let i = 0; i < projectedNodes.length - 1; i++) {
      ctx.moveTo(projectedNodes[i].x, projectedNodes[i].y);
      ctx.lineTo(projectedNodes[i + 1].x, projectedNodes[i + 1].y);
    }
    ctx.stroke();

    // Draw nodes sorted back-to-front
    projectedNodes
      .slice()
      .sort((a, b) => b.z - a.z)
      .forEach((node) => {
        const radius = Math.max(node.size * node.p, 3);
        const grad = ctx.createRadialGradient(
          node.x - radius * 0.25,
          node.y - radius * 0.25,
          radius * 0.1,
          node.x,
          node.y,
          radius * 2.2
        );
        grad.addColorStop(0, node.color);
        grad.addColorStop(0.55, node.color);
        grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
  };

  if (prefersReducedMotion()) {
    drawFrame(startTime);
  } else {
    const tick = (now) => {
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
  }

  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
    } else {
      window.removeEventListener('resize', resize);
    }
    window.removeEventListener('pointermove', onPointerMove);
  };
}

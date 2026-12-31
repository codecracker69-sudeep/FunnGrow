/* ==========================================================================
   Funngro — Shared Interactions, 3D Tilt Physics & Widgets
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Sticky Navbar glass state
  const navbar = document.querySelector('.navbar');
  const onScrollNav = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  // 2. Mobile drawer toggle
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const drawer = document.querySelector('.mobile-drawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Interactive 3D Hero Stage Tilt
  const heroStage = document.querySelector('.hero-3d-stage');
  const heroCard = document.querySelector('.hero-card-3d');
  if (heroStage && heroCard && !prefersReduced) {
    heroStage.addEventListener('pointermove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroCard.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`;
    });
    heroStage.addEventListener('pointerleave', () => {
      heroCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  // 4. 3D Tilt Cards with Specular Cursor Glare
  if (!prefersReduced) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 11;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      });
    });
  }

  // 5. Scroll Reveal Observer
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 6. Animated Stat Counters
  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = `${prefix}${val.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      })}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (counters.length && 'IntersectionObserver' in window) {
    const cObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach((c) => cObs.observe(c));
  }

  // 7. Category / Service Filter Tabs
  document.querySelectorAll('.filter-tabs').forEach((tabGroup) => {
    const targetSelector = tabGroup.dataset.target;
    const cards = targetSelector ? document.querySelectorAll(`${targetSelector} [data-category]`) : [];
    tabGroup.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabGroup.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        cards.forEach((card) => {
          const cats = (card.dataset.category || '').split(' ');
          const show = filter === 'all' || cats.includes(filter);
          card.classList.toggle('card-hidden', !show);
        });
      });
    });
  });

  // 8. FAQ Accordion
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close siblings
      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove('open');
          const a = openItem.querySelector('.faq-answer');
          const b = openItem.querySelector('.faq-question');
          if (a) a.style.maxHeight = null;
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? `${answer.scrollHeight}px` : null;
    });
  });

  // 9. Teen Earnings Calculator (index.html)
  const teenCalc = document.getElementById('teen-earnings-calc');
  if (teenCalc) {
    const skillEl = document.getElementById('calc-skill');
    const hoursEl = document.getElementById('calc-hours');
    const levelEl = document.getElementById('calc-level');
    const hoursOut = document.getElementById('calc-hours-out');
    const resultVal = document.getElementById('calc-result-value');
    const tierBadge = document.getElementById('calc-tier-badge');

    const rates = {
      web: [260, 460],
      video: [220, 410],
      social: [180, 340],
      design: [200, 370],
      writing: [160, 300],
      testing: [140, 260]
    };

    const updateTeenCalc = () => {
      const [minR, maxR] = rates[skillEl.value] || [180, 320];
      const hrs = parseInt(hoursEl.value, 10);
      const mult = parseFloat(levelEl.value);
      hoursOut.textContent = `${hrs} hrs/week`;
      const low = Math.round((minR * hrs * 4 * mult) / 100) * 100;
      const high = Math.round((maxR * hrs * 4 * mult) / 100) * 100;
      resultVal.textContent = `₹${low.toLocaleString('en-IN')} – ₹${high.toLocaleString('en-IN')}`;
      tierBadge.textContent =
        hrs >= 14 ? 'Clan Leader Track' : hrs >= 8 ? 'Builder Track' : 'Starter Track';
    };

    [skillEl, hoursEl, levelEl].forEach((el) => el && el.addEventListener('input', updateTeenCalc));
    updateTeenCalc();
  }

  // 10. Company Campaign Estimator (company.html)
  const companyCalc = document.getElementById('company-calc');
  if (companyCalc) {
    const typeEl = document.getElementById('cmp-type');
    const volumeEl = document.getElementById('cmp-volume');
    const volOut = document.getElementById('cmp-volume-out');
    const budgetVal = document.getElementById('cmp-result-value');
    const timeBadge = document.getElementById('cmp-time-badge');

    const unitCost = {
      social: { label: 'creators', min: 180, max: 320, days: '3–5 Days' },
      video: { label: 'videos', min: 450, max: 850, days: '4–7 Days' },
      web: { label: 'pages', min: 1800, max: 3200, days: '5–10 Days' },
      testing: { label: 'testers', min: 95, max: 170, days: '24–72 Hours' },
      research: { label: 'responses', min: 35, max: 75, days: '24–48 Hours' }
    };

    const updateCompanyCalc = () => {
      const cfg = unitCost[typeEl.value] || unitCost.social;
      const vol = parseInt(volumeEl.value, 10);
      volOut.textContent = `${vol} ${cfg.label}`;
      const low = Math.round((cfg.min * vol) / 100) * 100;
      const high = Math.round((cfg.max * vol) / 100) * 100;
      budgetVal.textContent = `₹${low.toLocaleString('en-IN')} – ₹${high.toLocaleString('en-IN')}`;
      timeBadge.textContent = `Est. Turnaround: ${cfg.days}`;
    };

    [typeEl, volumeEl].forEach((el) => el && el.addEventListener('input', updateCompanyCalc));
    updateCompanyCalc();
  }

  // 11. Company Project Brief Form
  const briefForm = document.getElementById('company-brief-form');
  const briefSuccess = document.getElementById('brief-success');
  if (briefForm && briefSuccess) {
    briefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!briefForm.checkValidity()) {
        briefForm.reportValidity();
        return;
      }
      briefForm.style.display = 'none';
      briefSuccess.classList.add('show');
    });
  }
});

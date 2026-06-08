document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const navList = document.getElementById('nav-list');
  const navLinks = document.querySelectorAll('#nav-list a');
  const hero = document.getElementById('hero');

  let headerHeight = 80;
  let sectionOffsets = [];

  function cacheLayoutValues() {
    headerHeight = header.offsetHeight;
    const sections = document.querySelectorAll('section[id]');
    sectionOffsets = Array.from(sections).map(section => ({
      id: section.getAttribute('id'),
      top: section.offsetTop,
      bottom: section.offsetTop + section.offsetHeight
    }));
  }

  cacheLayoutValues();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(cacheLayoutValues, 150);
  });

  // Single consolidated scroll handler with requestAnimationFrame
  let ticking = false;

  function handleScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        header.classList.toggle('scrolled', scrollY > 80);

        const scrollPos = scrollY + headerHeight + 100;
        let activeId = null;
        for (const s of sectionOffsets) {
          if (scrollPos >= s.top && scrollPos < s.bottom) {
            activeId = s.id;
            break;
          }
        }
        navLinks.forEach(link => {
          link.style.color = '';
          if (activeId && link.getAttribute('href') === `#${activeId}`) {
            link.style.color = '#D4A017';
          }
        });

        if (hero && window.innerWidth > 768) {
          hero.style.backgroundPositionY = `${scrollY * 0.4}px`;
        }

        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile menu
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navList.classList.toggle('open');
    document.body.style.overflow = navList.classList.contains('open') ? 'hidden' : '';
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      navList.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    });
  });

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(i => i.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });

  // Reveal animations - IntersectionObserver with auto-unobserve
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Counter animation
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length > 0) {
    const statsParent = statNumbers[0].closest('.hero-stats');
    if (statsParent) {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            statNumbers.forEach(c => { c.textContent = '0'; });
            const interval = setInterval(() => {
              let done = true;
              statNumbers.forEach(counter => {
                const target = parseInt(counter.getAttribute('data-target'));
                const current = parseInt(counter.textContent);
                if (current < target) {
                  const inc = Math.ceil(target / 60);
                  counter.textContent = Math.min(current + inc, target);
                  done = false;
                }
              });
              if (done) clearInterval(interval);
            }, 30);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counterObserver.observe(statsParent);
    }
  }
});

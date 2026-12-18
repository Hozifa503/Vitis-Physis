
document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');

  if (menuButton && nav) {
    const closeMenu = () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';

      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute(
        'aria-label',
        isOpen ? 'Open navigation' : 'Close navigation'
      );

      nav.classList.toggle('open', !isOpen);
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', event => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 700) closeMenu();
    });
  }

  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          navLinks.forEach(link => {
            const isActive = link.hash === `#${entry.target.id}`;

            link.classList.toggle('active', isActive);

            if (isActive) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      {
        rootMargin: '-30% 0px -60% 0px',
        threshold: 0
      }
    );

    sections.forEach(section => observer.observe(section));
  }

  function drawLineChart(canvasId, values, min, max, suffix = '') {
    const canvas = document.getElementById(canvasId);

    if (!canvas || !values.length) return;

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const w = rect.width;
    const h = rect.height;

    const padding = {
      left: 48,
      right: 18,
      top: 25,
      bottom: 38
    };

    const chartWidth = w - padding.left - padding.right;
    const chartHeight = h - padding.top - padding.bottom;

    if (chartWidth <= 0 || chartHeight <= 0) return;

    const x = index =>
      padding.left + (index / Math.max(values.length - 1, 1)) * chartWidth;

    const y = value =>
      padding.top + ((max - value) / (max - min)) * chartHeight;

    ctx.font = '10px DM Sans, Arial';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= 4; i++) {
      const value = min + ((max - min) * i) / 4;
      const positionY = y(value);

      ctx.beginPath();
      ctx.moveTo(padding.left, positionY);
      ctx.lineTo(w - padding.right, positionY);

      ctx.strokeStyle = '#e8ebe3';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#879286';
      ctx.textAlign = 'right';

      ctx.fillText(
        `${Number(value.toFixed(2))}${suffix}`,
        padding.left - 9,
        positionY
      );
    }

    values.forEach((value, index) => {
      ctx.fillStyle = '#879286';
      ctx.textAlign = 'center';

      ctx.fillText(
        `Day ${index}`,
        x(index),
        h - 14
      );
    });

    ctx.beginPath();

    values.forEach((value, index) => {
      if (index === 0) {
        ctx.moveTo(x(index), y(value));
      } else {
        ctx.lineTo(x(index), y(value));
      }
    });

    ctx.strokeStyle = '#58765d';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    values.forEach((value, index) => {
      const pointX = x(index);
      const pointY = y(value);

      ctx.beginPath();
      ctx.arc(pointX, pointY, 4, 0, Math.PI * 2);

      ctx.fillStyle = '#58765d';
      ctx.fill();

      ctx.strokeStyle = '#fffefa';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#425c48';
      ctx.font = '10px DM Sans, Arial';
      ctx.textAlign = 'center';

      ctx.fillText(
        String(value),
        pointX,
        pointY - 13
      );
    });
  }

  function renderCharts() {
    drawLineChart(
      'phChart',
      [3.37, 3.40, 3.47, 3.46, 3.68, 3.72],
      3.3,
      3.8
    );

    drawLineChart(
      'massChart',
      [0, 1.008, 2.05, 3.15, 4.16, 5.17],
      0,
      6
    );
  }

  let resizeFrame;

  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);

    resizeFrame = requestAnimationFrame(renderCharts);
  });

  renderCharts();

  if ('ResizeObserver' in window) {
    const chartObserver = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);

      resizeFrame = requestAnimationFrame(renderCharts);
    });

    document.querySelectorAll('.chart-wrap').forEach(chart => {
      chartObserver.observe(chart);
    });
  }

  const lightbox = document.querySelector('.lightbox');

  if (lightbox) {
    const lightboxImage = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('p');
    const closeButton = lightbox.querySelector('.lightbox-close');

    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        if (!lightboxImage || typeof lightbox.showModal !== 'function') {
          return;
        }

        const image = item.querySelector('img');

        if (!image) return;

        lightboxImage.src = item.dataset.full || image.src;
        lightboxImage.alt = image.alt || 'Gallery image';

        if (lightboxCaption) {
          lightboxCaption.textContent =
            item.dataset.caption || image.alt || '';
        }

        lightbox.showModal();
      });
    });

    if (closeButton) {
      closeButton.addEventListener('click', () => {
        lightbox.close();
      });
    }

    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }
});

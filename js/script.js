  document.getElementById('year').textContent = new Date().getFullYear();

  // Horario: 0=domingo ... 6=sábado (igual que Date.getDay()). close>24 = cierra de madrugada al día siguiente.
  const SCHEDULE = {
    0: null,
    1: null,
    2: null,
    3: null,
    4: { open: 18, close: 24, label: '18:00–24:00' },
    5: { open: 18, close: 27.5, label: '18:00–3:30' },
    6: { open: 18, close: 27.5, label: '18:00–3:30' },
  };

  // Hora real de Benicarló (Europe/Madrid), sin importar la zona horaria del visitante.
  function getMadridNow() {
    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date());
    let weekday, hour = 0, minute = 0;
    parts.forEach(p => {
      if (p.type === 'weekday') weekday = p.value;
      if (p.type === 'hour') hour = parseInt(p.value, 10);
      if (p.type === 'minute') minute = parseInt(p.value, 10);
    });
    if (hour === 24) hour = 0;
    return { day: weekdayMap[weekday], hour: hour + minute / 60 };
  }

  (function updateTodayHours() {
    const { day, hour } = getMadridNow();
    const yesterday = (day + 6) % 7;

    const todayCard = document.querySelector(`.day-card[data-day="${day}"]`);
    if (todayCard) todayCard.classList.add('today');

    const todaySchedule = SCHEDULE[day];
    const yesterdaySchedule = SCHEDULE[yesterday];

    let openNow = false;
    if (todaySchedule && hour >= todaySchedule.open && hour < Math.min(todaySchedule.close, 24)) {
      openNow = true;
    } else if (yesterdaySchedule && yesterdaySchedule.close > 24 && hour < yesterdaySchedule.close - 24) {
      openNow = true;
    }

    const todayHoursEl = document.getElementById('todayHours');
    if (todayHoursEl) {
      const label = todaySchedule ? todaySchedule.label : 'Cerrado';
      todayHoursEl.textContent = `${label} ${openNow ? '· Abierto ahora' : todaySchedule ? '· Aún cerrado' : ''}`.trim();
    }
  })();

  // Reseñas: datos reales (assets/reseñas.txt), repartidas en dos filas que
  // se desplazan en bucle infinito en direcciones opuestas.
  const REVIEWS_ROW_1 = [
    { name: 'Pitu Polar Garzón', meta: 'Local Guide · 124 reseñas · 196 fotos', time: 'Hace 2 años',
      text: 'Hemos estado esta noche cenando y es una pasada el sitio. Tranquilidad 😌 Buena comida (casera la mayoría y raciones abundantes) 😋 Buen ambiente 🥳 Muy bien de precio 👌 Terraza grande en pleno puerto. 🙃 Sin duda volveremos a repetir 😊' },
    { name: 'Ramón Arenós Arín', meta: 'Local Guide · 78 reseñas · 2 fotos', time: 'Hace 3 meses',
      text: 'Es un extraordinario lugar para, según la hora del día, poder tomar un buen bermut, unas tapitas, cenar o más hacia la noche un pub con muy buen ambiente de jovenes y gente de todas las edades.' },
    { name: 'Glou P.A.', meta: 'Local Guide · 28 reseñas · 33 fotos', time: 'Hace 11 meses',
      text: 'Buen sitio para hacer unas tapas, cenar o ir de copas! A pesar de ser un pub han sabido como ofrecer algo alternativo y que los clientes se queden a hacer unas copas después de la cena. ¡Comida muy buena y a buen precio!' },
    { name: 'Maria Jesus Romero', meta: 'Local Guide · 349 reseñas · 861 fotos', time: 'Hace 8 años',
      text: 'Siempre hay buen ambiente. Ideal para ver eventos deportivos a la vez que tomas unas tapas y unas cañitas. Por la noche muy agradable también para copas.' },
  ];
  const REVIEWS_ROW_2 = [
    { name: 'João Rocha', meta: 'Local Guide · 26 reseñas · 7 fotos', time: 'Hace 4 años',
      text: 'Ideal para cenar al finde. Perfecto para tomar algo, en fin de un día de trabajo. Precios adecuados. Buena música, buenas TVs y mucha simpatía.' },
    { name: 'Jose Luis Herrera', meta: 'Local Guide · 43 reseñas · 1 foto', time: 'Hace 8 años',
      text: 'De los mejores sitios para salir de fiesta en Benicarló. Terracita, buena música, atención impecable. Muy recomendado.' },
    { name: 'Susana Ruperez', meta: 'Local Guide · 57 reseñas · 88 fotos', time: 'Hace 6 años',
      text: 'Tanto para cenar, como para tomar una cerveza o copa. También puedes ver todos los partidos de fútbol.' },
    { name: 'Blanca Ayza Mascarell', meta: 'Local Guide · 234 reseñas · 736 fotos', time: 'Hace 3 años',
      text: 'Buenas tapas, bocadillos y pitas. Buen sitio para cenar, tomar unas copas y pasar un rato con buena música.' },
  ];

  function initials(name) {
    return name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  function reviewCardHTML(r) {
    const safe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `
      <div class="review-card">
        <div class="review-stars">★★★★★</div>
        <p class="review-text">${safe(r.text)}</p>
        <div class="review-author">
          <div class="review-avatar">${initials(r.name)}</div>
          <div>
            <div class="review-name">${safe(r.name)}</div>
            <div class="review-meta">${safe(r.meta)} · ${safe(r.time)}</div>
          </div>
        </div>
      </div>`;
  }

  // La velocidad se calcula a partir del ancho real de la fila (px/segundo fijo),
  // en vez de fijar una duración en segundos a ciegas: así la velocidad visual es
  // siempre la misma sin importar cuántas tarjetas haya o el ancho de pantalla.
  // El set se repite varias veces antes de duplicarlo para el bucle, de forma que
  // nunca se vea un hueco vacío incluso en monitores muy anchos.
  // Se anima siempre, incluso con "reducir movimiento" activado en el sistema
  // (decisión explícita); por eso el duration se fija con !important, para ganar
  // a la regla global de accesibilidad que fuerza 0.01ms en ese caso.
  const PX_PER_SECOND = 9;
  const REPEATS = 4;

  function fillReviewRow(id, reviews) {
    const row = document.getElementById(id);
    if (!row) return;

    const cardsHTML = reviews.map(reviewCardHTML).join('');
    row.innerHTML = cardsHTML.repeat(REPEATS);

    const halfWidth = row.scrollWidth;
    row.innerHTML += cardsHTML.repeat(REPEATS);
    const duration = Math.max(halfWidth / PX_PER_SECOND, 20) + 's';
    row.style.setProperty('animation-duration', duration, 'important');
  }

  fillReviewRow('reviewsRow1', REVIEWS_ROW_1);
  fillReviewRow('reviewsRow2', REVIEWS_ROW_2);

  // Nav scroll state + mobile toggle
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('navLinks');
  const navToggle = document.getElementById('navToggle');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));

  // Counters
  const counters = document.querySelectorAll('[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 900;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(progress * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterIO.observe(el));

  // Modal de la carta completa
  const cartaModalOverlay = document.getElementById('cartaModalOverlay');
  const cartaModalClose = document.getElementById('cartaModalClose');
  const cartaOpenBtns = document.querySelectorAll('.js-open-carta-modal');
  let cartaLastFocused = null;

  function openCartaModal() {
    cartaLastFocused = document.activeElement;
    cartaModalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    cartaModalClose.focus();
  }

  function closeCartaModal() {
    cartaModalOverlay.classList.remove('open');
    document.body.style.overflow = '';
    if (cartaLastFocused) cartaLastFocused.focus();
  }

  if (cartaModalOverlay && cartaModalClose) {
    cartaOpenBtns.forEach(btn => btn.addEventListener('click', openCartaModal));
    cartaModalClose.addEventListener('click', closeCartaModal);
    cartaModalOverlay.addEventListener('click', (e) => {
      if (e.target === cartaModalOverlay) closeCartaModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cartaModalOverlay.classList.contains('open')) closeCartaModal();
    });
  }

  // Subtle parallax on carta background
  const cartaParallax = document.getElementById('cartaParallax');
  const cartaSection = document.getElementById('carta');

  if (cartaParallax && cartaSection) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const rect = cartaSection.getBoundingClientRect();
          const offset = rect.top * 0.08;
          cartaParallax.style.transform = `translateY(${offset}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }


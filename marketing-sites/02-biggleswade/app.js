(() => {
  const data = window.CORRIDOR_SITE_DATA || {};
  const routes = Array.isArray(data.routes) ? data.routes : [];
  const multipliers = data.multipliers || { sedan: 1.0, estate: 1.15, executive: 1.25, mpv: 1.55 };

  const routeSelect = document.getElementById('quickRouteSelect');
  const pickupEl = document.getElementById('quotePickup');
  const dropoffEl = document.getElementById('quoteDropoff');
  const passengersEl = document.getElementById('quotePassengers');
  const vehicleEl = document.getElementById('quoteVehicle');
  const summaryEl = document.getElementById('fpRouteSummary');
  const priceEl = document.getElementById('fpEstimatedPrice');
  const form = document.getElementById('corridorQuoteForm');

  function updateEstimate() {
    if (!routeSelect || !vehicleEl || !summaryEl || !priceEl) return;
    const val = routeSelect.value;
    const mult = multipliers[vehicleEl.value] || 1.0;

    if (val === 'custom') {
      summaryEl.textContent = 'Live UK Route • £2.50 / mile out of area';
      priceEl.textContent = 'Live Map';
      return;
    }

    const r = routes[Number(val)];
    if (!r) return;
    const est = Math.round(r.fare * mult);
    summaryEl.textContent = `${r.miles} miles • ${r.duration}`;
    priceEl.textContent = `£${est}`;
  }

  if (routeSelect) {
    routeSelect.addEventListener('change', () => {
      const val = routeSelect.value;
      if (val !== 'custom') {
        const r = routes[Number(val)];
        if (r && pickupEl && dropoffEl) {
          pickupEl.value = r.from;
          dropoffEl.value = r.to;
        }
      }
      updateEstimate();
    });
  }

  if (vehicleEl) vehicleEl.addEventListener('change', updateEstimate);

  if (passengersEl && vehicleEl) {
    passengersEl.addEventListener('change', () => {
      if (passengersEl.value.includes('5-8')) {
        vehicleEl.value = 'mpv';
        updateEstimate();
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const base = (data.mainPrimaryUrl || 'https://www.josruralcars.co.uk').replace(/\/+$/, '');
      const params = new URLSearchParams();
      if (pickupEl && pickupEl.value.trim()) params.set('pickup', pickupEl.value.trim());
      if (dropoffEl && dropoffEl.value.trim()) params.set('dropoff', dropoffEl.value.trim());
      if (passengersEl && passengersEl.value) params.set('passengers', passengersEl.value);
      if (vehicleEl && vehicleEl.value) params.set('vehicle', vehicleEl.value);
      if (data.slug) params.set('utm_source', data.slug);
      params.set('utm_medium', 'uk-regional-site');
      const targetUrl = `${base}/?${params.toString()}#select-vehicle`;
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((el) => {
        el.classList.remove('open');
        const t = el.querySelector('.faq-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Mobile Menu Drawer
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  updateEstimate();
})();

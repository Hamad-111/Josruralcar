(() => {
  const data = window.CORRIDOR_SITE_DATA || {};
  const routes = Array.isArray(data.routes) ? data.routes : [];
  const multipliers = data.multipliers || { sedan: 1.0, estate: 1.15, executive: 1.25, mpv: 1.55 };

  const routeSelect = document.getElementById('quickRouteSelect');
  const pickupEl = document.getElementById('quotePickup');
  const dropoffEl = document.getElementById('quoteDropoff');
  const passengersEl = document.getElementById('quotePassengers');
  const vehicleHiddenEl = document.getElementById('quoteVehicle');
  const routeLineEl = document.getElementById('fpRouteLine');
  const summaryEl = document.getElementById('fpRouteSummary');
  const priceEl = document.getElementById('fpEstimatedPrice');
  const form = document.getElementById('corridorQuoteForm');
  const quickChips = document.querySelectorAll('.quick-chip');
  const vehPills = document.querySelectorAll('.veh-pill');

  let selectedVehicle = 'sedan';

  function updateVehicleButtonPrices(baseFare) {
    Object.keys(multipliers).forEach((vehKey) => {
      const el = document.querySelector(`[data-veh-fare="${vehKey}"]`);
      if (!el) return;
      el.textContent = baseFare ? `£${Math.round(baseFare * multipliers[vehKey])}` : 'Map';
    });
  }

  function setVehicle(vehKey) {
    selectedVehicle = vehKey;
    if (vehicleHiddenEl) vehicleHiddenEl.value = vehKey;
    vehPills.forEach((btn) => {
      const active = btn.getAttribute('data-vehicle') === vehKey;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateEstimate();
  }

  function highlightQuickChip(routeIdx) {
    quickChips.forEach((chip) => {
      const idx = Number(chip.getAttribute('data-route-index'));
      chip.classList.toggle('active', idx === Number(routeIdx));
    });
  }

  function selectRouteIndex(idx) {
    const r = routes[Number(idx)];
    if (!r) return;
    if (routeSelect) routeSelect.value = String(idx);
    if (pickupEl) pickupEl.value = r.from;
    if (dropoffEl) dropoffEl.value = r.to;
    highlightQuickChip(idx);
    updateEstimate();
  }

  function updateEstimate() {
    if (!routeSelect || !summaryEl || !priceEl) return;
    const val = routeSelect.value;
    const mult = multipliers[selectedVehicle] || 1.0;

    if (val === 'custom') {
      const p = (pickupEl && pickupEl.value.trim()) || 'Your Pickup';
      const d = (dropoffEl && dropoffEl.value.trim()) || 'Your Destination';
      if (routeLineEl) routeLineEl.textContent = `${p} → ${d}`;
      summaryEl.textContent = 'Exact mileage calculated on map • £2.50/mi out of area';
      priceEl.textContent = 'Live Map';
      updateVehicleButtonPrices(null);
      return;
    }

    const r = routes[Number(val)];
    if (!r) return;
    const est = Math.round(r.fare * mult);
    if (routeLineEl) routeLineEl.textContent = `${r.from} → ${r.to}`;
    summaryEl.textContent = `${r.miles} miles • ${r.duration} • Fixed Price`;
    priceEl.textContent = `£${est}`;
    updateVehicleButtonPrices(r.fare);
  }

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectRouteIndex(chip.getAttribute('data-route-index'));
    });
  });

  vehPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      setVehicle(btn.getAttribute('data-vehicle') || 'sedan');
    });
  });

  if (routeSelect) {
    routeSelect.addEventListener('change', () => {
      const val = routeSelect.value;
      if (val !== 'custom') {
        selectRouteIndex(val);
      } else {
        highlightQuickChip(-1);
        updateEstimate();
      }
    });
  }

  [pickupEl, dropoffEl].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      const pVal = pickupEl ? pickupEl.value.trim() : '';
      const dVal = dropoffEl ? dropoffEl.value.trim() : '';
      const currentIdx = routeSelect ? routeSelect.value : 'custom';
      const preset = currentIdx !== 'custom' ? routes[Number(currentIdx)] : null;
      if (preset && (pVal !== preset.from || dVal !== preset.to)) {
        if (routeSelect) routeSelect.value = 'custom';
        highlightQuickChip(-1);
        updateEstimate();
      } else if (routeLineEl) {
        routeLineEl.textContent = `${pVal || 'Pickup'} → ${dVal || 'Destination'}`;
      }
    });
  });

  if (passengersEl) {
    passengersEl.addEventListener('change', () => {
      if (passengersEl.value.includes('5-8')) {
        setVehicle('mpv');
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
      if (selectedVehicle) params.set('vehicle', selectedVehicle);
      if (data.slug) params.set('utm_source', data.slug);
      params.set('utm_medium', 'town-website');
      const targetUrl = `${base}/?${params.toString()}#select-vehicle`;
      const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = targetUrl;
      }
    });
  }

  // Local vs Airport Route Filter Tabs
  const filterTabs = document.querySelectorAll('.filter-tab');
  const routeRows = document.querySelectorAll('#faresTable tbody tr');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      routeRows.forEach((row) => {
        const type = row.getAttribute('data-route-type');
        const show = filter === 'all' || type === filter;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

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

  selectRouteIndex(0);

  // SEO-Safe Auto-Redirect to Main Website (https://www.josruralcars.co.uk)
  // Skips search-engine crawlers and automated browsers so Google indexes full town SEO pages.
  const redirectBanner = document.getElementById('mainSiteRedirectBanner');
  const redirectCountEl = document.getElementById('redirectCountdown');
  const redirectStayBtn = document.getElementById('redirectStayBtn');
  const ua = (navigator.userAgent || '').toLowerCase();
  const isCrawlerOrAutomation =
    navigator.webdriver === true ||
    /bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduckbot|baiduspider|facebookexternalhit|lighthouse|pagespeed|gtmetrix|headless/i.test(ua);
  const urlParams = new URLSearchParams(window.location.search);
  const stayRequested = urlParams.get('stay') === '1' || urlParams.get('noredirect') === '1';

  if (redirectBanner && !isCrawlerOrAutomation && !stayRequested) {
    const baseMain = (data.mainPrimaryUrl || 'https://www.josruralcars.co.uk').replace(/\/+$/, '');
    const redirectUrl = `${baseMain}/?utm_source=${encodeURIComponent(data.slug || 'town-site')}&utm_medium=auto-redirect`;
    let secondsLeft = 5;
    let redirectTimer = null;

    const cancelAutoRedirect = () => {
      if (redirectTimer) {
        clearInterval(redirectTimer);
        redirectTimer = null;
      }
      redirectBanner.hidden = true;
    };

    if (redirectStayBtn) {
      redirectStayBtn.addEventListener('click', cancelAutoRedirect);
    }

    // Pause redirect if visitor starts interacting with the quote form
    [pickupEl, dropoffEl, routeSelect, passengersEl].forEach((el) => {
      if (el) el.addEventListener('focus', cancelAutoRedirect, { once: true });
    });

    redirectBanner.hidden = false;
    if (redirectCountEl) redirectCountEl.textContent = String(secondsLeft);

    redirectTimer = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        clearInterval(redirectTimer);
        redirectTimer = null;
        window.location.href = redirectUrl;
      } else if (redirectCountEl) {
        redirectCountEl.textContent = String(secondsLeft);
      }
    }, 1000);
  }
})();

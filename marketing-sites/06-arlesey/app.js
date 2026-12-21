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
  const classToggleBtns = document.querySelectorAll('.class-toggle-btn');

  const FARE_MARKUP_MULTIPLIER = 1.025;
  const EXEC_SURCHARGES = { sedan: 20, estate: 20, executive: 20, mpv: 30 };
  const EXEC_VEHICLE_IDS = { sedan: 'exec_sedan', estate: 'exec_estate', executive: 'exec_6seater', mpv: 'exec_mpv' };

  let selectedVehicle = 'sedan';
  let serviceClass = 'standard';

  function applyFareMarkup(rawAmount) {
    const rawPence = Math.round(Number(rawAmount || 0) * 100);
    return Math.floor((rawPence * 1025 + 500) / 1000) / 100;
  }

  function formatGbp(amount) {
    return `£${Number(amount || 0).toFixed(2)}`;
  }

  function getRouteFare(routeObj, vehKey) {
    if (!routeObj) return null;
    let base;
    if (routeObj.fares && typeof routeObj.fares[vehKey] === 'number') {
      base = routeObj.fares[vehKey];
    } else {
      const mult = multipliers[vehKey] || 1.0;
      base = Math.round(routeObj.fare * mult);
    }
    const surcharge = serviceClass === 'executive' ? (EXEC_SURCHARGES[vehKey] || 20) : 0;
    return applyFareMarkup(base + surcharge);
  }

  function updateVehicleButtonPrices(routeObj) {
    Object.keys(multipliers).forEach((vehKey) => {
      const el = document.querySelector(`[data-veh-fare="${vehKey}"]`);
      if (!el) return;
      const fare = getRouteFare(routeObj, vehKey);
      el.textContent = fare !== null ? formatGbp(fare) : 'Map';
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
    const est = getRouteFare(r, selectedVehicle);
    if (routeLineEl) routeLineEl.textContent = `${r.from} → ${r.to}`;
    summaryEl.textContent = `${r.miles} miles • ${r.duration} • Fixed Price`;
    priceEl.textContent = formatGbp(est);
    updateVehicleButtonPrices(r);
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

  classToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      serviceClass = btn.getAttribute('data-service-class') === 'executive' ? 'executive' : 'standard';
      classToggleBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateEstimate();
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
      if (selectedVehicle) {
        const outboundVehicle = serviceClass === 'executive' ? (EXEC_VEHICLE_IDS[selectedVehicle] || selectedVehicle) : selectedVehicle;
        params.set('vehicle', outboundVehicle);
      }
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

  // Google-Safe Main Website Hub Banner (user-controlled, no forced auto-redirect)
  const mainHubBanner = document.getElementById('mainSiteRedirectBanner');
  const dismissBannerBtn = document.getElementById('redirectStayBtn');
  if (mainHubBanner && dismissBannerBtn) {
    dismissBannerBtn.addEventListener('click', () => {
      mainHubBanner.hidden = true;
    });
  }
})();

/**
 * JO'S RURAL CARS - MAIN APPLICATION LOGIC
 * High-performance, reactive single-page app with full booking workflow & customer dashboard
 */
import {
  supabase,
  checkSupabaseHealth,
  fetchBookings,
  insertBooking,
  updateBooking,
  deleteBooking,
  fetchDriversFromSupabase,
  insertDriverToSupabase,
  fetchVehiclesFromSupabase,
  insertVehicleToSupabase,
  fetchProfiles,
  fetchProfileByEmail,
  insertProfile,
  upsertProfileByEmail,
  updateProfile,
  deleteProfile,
  fetchFleet,
  insertFleetMember,
  updateFleetMember,
  deleteFleetMember,
  fetchVehicles,
  insertVehicle,
  updateVehicle,
  deleteVehicle,
  fetchSystemSettings,
  updateSystemSettings,
  fetchPayments,
  insertPayment,
  updatePayment,
  deletePayment,
  fetchNotifications,
  insertNotification,
  markNotificationRead,
  deleteNotification,
  subscribeToAdminRealtime,
  fetchUserBookings,
  isGoogleOAuthEnabledOnSupabase,
  signInWithGoogleOAuth,
  getSupabaseAuthSession,
  signOutSupabaseAuth,
  onSupabaseAuthStateChange
} from './supabase.js';

import {
  RIDE_STAGES,
  STAGE_CONFIG,
  getOngoingRide,
  saveOngoingRide,
  startOngoingRide,
  advanceRideStatus,
  completeRideDropoff,
  getRideHistory,
  formatElapsedTime
} from './tracking.js';

const App = (() => {
  // Restricted Admin Security Controls
  const ADMIN_ALLOWED_EMAILS = ['admin@josruralcars.co.uk', 'booking@josruralcar.com', 'info@josruralcar.com', 'accounts@josruralcar.com'];
  const ADMIN_AUTH_SALT = 'jos-rural-cars-sec-v1:';
  const ADMIN_PASSWORD_HASH = '1994e418c87ef6d78f0002069df797986900da2a48c158feb0792fa602e2b289';
  const ADMIN_PIN_HASH = 'b0c93435d60a8e3dee835226753788547d63bd485f810b4f9e2b93298651382c';
  const ADMIN_MAX_FAILED_ATTEMPTS = 5;
  const ADMIN_LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
  const ADMIN_PIN_SESSION_MS = 4 * 60 * 60 * 1000; // 4 hours

  function sha256HexSync(input) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let i, j;
    let result = '';
    const words = [];
    let hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    const bytes = new TextEncoder().encode(String(input || ''));
    const byteArr = Array.from(bytes);
    byteArr.push(0x80);
    while ((byteArr.length % 64) - 56) byteArr.push(0);
    const bitLen = bytes.length * 8;
    for (i = 0; i < byteArr.length; i++) {
      j = byteArr[i];
      if (j >> 8) return '';
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    for (j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  function isAllowedAdminEmail(email) {
    return ADMIN_ALLOWED_EMAILS.includes(String(email || '').trim().toLowerCase());
  }

  function getAdminLockoutState() {
    try {
      const raw = localStorage.getItem('jos_admin_lockout');
      if (!raw) return { attempts: 0, lockedUntil: 0 };
      const parsed = JSON.parse(raw);
      if (parsed.lockedUntil && Number(parsed.lockedUntil) <= Date.now()) {
        localStorage.removeItem('jos_admin_lockout');
        return { attempts: 0, lockedUntil: 0 };
      }
      return { attempts: Number(parsed.attempts) || 0, lockedUntil: Number(parsed.lockedUntil) || 0 };
    } catch (e) {
      return { attempts: 0, lockedUntil: 0 };
    }
  }

  function recordAdminFailedAttempt() {
    const cur = getAdminLockoutState();
    const nextAttempts = cur.attempts + 1;
    const lockedUntil = nextAttempts >= ADMIN_MAX_FAILED_ATTEMPTS ? Date.now() + ADMIN_LOCKOUT_MS : 0;
    try {
      localStorage.setItem('jos_admin_lockout', JSON.stringify({ attempts: nextAttempts, lockedUntil }));
    } catch (e) {}
    return { attempts: nextAttempts, remaining: Math.max(0, ADMIN_MAX_FAILED_ATTEMPTS - nextAttempts), lockedUntil };
  }

  function clearAdminFailedAttempts() {
    try {
      localStorage.removeItem('jos_admin_lockout');
    } catch (e) {}
  }

  async function verifyAdminPassword(email, password) {
    if (!isAllowedAdminEmail(email) || !password) return false;
    // Check live Supabase Auth if configured for this admin account
    try {
      if (supabase && supabase.auth && typeof supabase.auth.signInWithPassword === 'function') {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (!error && data && data.user && isAllowedAdminEmail(data.user.email)) {
          return true;
        }
      }
    } catch (e) {}
    return sha256HexSync(`${ADMIN_AUTH_SALT}pwd:${password}`) === ADMIN_PASSWORD_HASH;
  }

  function verifyAdminPinCode(pin) {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return false;
    return sha256HexSync(`${ADMIN_AUTH_SALT}pin:${cleanPin}`) === ADMIN_PIN_HASH;
  }

  function isAuthorizedAdminSession() {
    const u = state.currentUser;
    if (!u || u.isLoggedIn === false) return false;
    return isAllowedAdminEmail(u.email) && (u.role === 'admin' || u.isAdmin === true);
  }

  function isAdminPanelUnlocked() {
    if (!isAuthorizedAdminSession()) return false;
    try {
      const raw = sessionStorage.getItem('jos_admin_pin_unlock');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(
        parsed &&
        parsed.email === String(state.currentUser.email || '').trim().toLowerCase() &&
        Number(parsed.expiresAt) > Date.now()
      );
    } catch (e) {
      return false;
    }
  }

  function setAdminPanelUnlocked(email) {
    try {
      sessionStorage.setItem(
        'jos_admin_pin_unlock',
        JSON.stringify({
          email: String(email || '').trim().toLowerCase(),
          unlockedAt: Date.now(),
          expiresAt: Date.now() + ADMIN_PIN_SESSION_MS
        })
      );
    } catch (e) {}
  }

  function clearAdminPanelUnlock() {
    try {
      sessionStorage.removeItem('jos_admin_pin_unlock');
    } catch (e) {}
  }

  function requireAdminAccess() {
    if (isAdminPanelUnlocked()) return true;
    showToast('🔒 Restricted Action: Authorized Admin PIN verification required.');
    return false;
  }

  // Clear any legacy local mock seed caches once so only live Supabase data is displayed
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('jos_live_data_v2') !== '1') {
      ['jos_admin_bookings', 'jos_admin_users', 'jos_admin_cars', 'jos_admin_drivers', 'jos_ongoing_ride'].forEach(k => {
        try { localStorage.removeItem(k); } catch (_) {}
      });
      localStorage.setItem('jos_live_data_v2', '1');
    }
  } catch (_) {}

  // Application Data & State (100% Live Supabase — Zero Hardcoded Mock Data)
  const state = {
    currentView: 'home',
    paymentGateway: 'sumup',
    currentUser: (() => {
      try {
        const saved = localStorage.getItem('jos_current_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && !isAllowedAdminEmail(parsed.email)) {
            parsed.isAdmin = false;
            if (parsed.role === 'admin') parsed.role = 'customer';
          }
          return parsed;
        }
      } catch (e) {}
      return null;
    })(),
    tracking: {
      activeCustomerTracker: null,
      activeAdminTracker: null,
      currentTrackTripId: '',
      selectedDriverTripId: ''
    },
    booking: {
      bookingType: 'airport',
      confirmedRouteSignature: null,
      pickup: 'Biggleswade, Central Bedfordshire, SG18',
      dropoff: 'London Heathrow Terminal 5',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      time: '04:30',
      passengers: '2 Passengers',
      vehicleKey: 'sedan',
      nextStep: 'select-vehicle',
      passenger: {
        fullName: '',
        email: '',
        phone: '',
        flightNum: '',
        requests: ['meet_greet'],
        notes: ''
      },
      bookingRef: '',
      dispatchStatus: 'idle',
      assignedDriver: 'To Be Assigned by Booking Desk',
      driverDetails: null
    },
    vehicles: {
      sedan: {
        name: '4 Seater',
        model: '4 Seater Standard Car',
        plate: 'JosRuralCars',
        img: './assets/images/car_sedan.jpg',
        basePrice: 117,
        tax: 6,
        total: 123,
        mpg: 42,
        fuelCost: 23,
        applianceFee: 0,
        appliances: 'Up to 4 Passengers • 2–3 Suitcases',
        specs: '👤 Up to 4 Passengers • 🧳 2–3 Suitcases'
      },
      executive: {
        name: '6 Seater',
        model: '6 Seater MPV',
        plate: 'JosRuralCars',
        img: './assets/images/car_executive.jpg',
        basePrice: 142.63,
        tax: 6,
        total: 148.63,
        mpg: 34,
        fuelCost: 26,
        applianceFee: 10,
        appliances: 'Up to 6 Passengers • 4–5 Suitcases',
        specs: '👤 Up to 6 Passengers • 🧳 4–5 Suitcases'
      },
      estate: {
        name: 'Estate Car',
        model: 'Standard Estate Car',
        plate: 'JosRuralCars',
        img: './assets/images/car_estate.jpg',
        basePrice: 122.13,
        tax: 6,
        total: 128.13,
        mpg: 36,
        fuelCost: 27,
        applianceFee: 15,
        appliances: 'Up to 4 Passengers • 4 Suitcases',
        specs: '👤 Up to 4 Passengers • 🧳 4 Suitcases'
      },
      mpv: {
        name: '8 Seater',
        model: '8 Seater Minibus / MPV',
        plate: 'JosRuralCars',
        img: './assets/images/car_mpv.jpg',
        basePrice: 168.25,
        tax: 6,
        total: 174.25,
        mpg: 30,
        fuelCost: 32,
        applianceFee: 25,
        appliances: 'Up to 8 Passengers • 8 Suitcases',
        specs: '👤 Up to 8 Passengers • 🧳 8 Suitcases'
      },
      exec_sedan: {
        name: 'Executive 4 Seater',
        model: 'Executive Class 4 Seater',
        plate: 'JosRuralCars',
        img: './assets/images/car_exec_4seater.jpg',
        basePrice: 137.5,
        tax: 6,
        total: 143.5,
        mpg: 40,
        fuelCost: 23,
        applianceFee: 20,
        executiveSurcharge: 20,
        appliances: 'Executive Class • Up to 4 Passengers • 2–3 Suitcases',
        specs: '★ Executive Class • 👤 Up to 4 Passengers • 🧳 2–3 Suitcases'
      },
      exec_estate: {
        name: 'Executive Estate Car',
        model: 'Executive Class Estate Car',
        plate: 'JosRuralCars',
        img: './assets/images/car_exec_terrain.jpg',
        basePrice: 142.63,
        tax: 6,
        total: 148.63,
        mpg: 35,
        fuelCost: 27,
        applianceFee: 20,
        executiveSurcharge: 20,
        appliances: 'Executive Class • Up to 4 Passengers • 4 Suitcases',
        specs: '★ Executive Class • 👤 Up to 4 Passengers • 🧳 4 Suitcases'
      },
      exec_6seater: {
        name: 'Executive 6 Seater',
        model: 'Executive Class 6 Seater',
        plate: 'JosRuralCars',
        img: './assets/images/car_exec_6seater.jpg',
        basePrice: 163.13,
        tax: 6,
        total: 169.13,
        mpg: 33,
        fuelCost: 26,
        applianceFee: 20,
        executiveSurcharge: 20,
        appliances: 'Executive Class • Up to 6 Passengers • 4–5 Suitcases',
        specs: '★ Executive Class • 👤 Up to 6 Passengers • 🧳 4–5 Suitcases'
      },
      exec_mpv: {
        name: 'Executive 8 Seater',
        model: 'Executive Class 8 Seater',
        plate: 'JosRuralCars',
        img: './assets/images/car_exec_8seater.jpg',
        basePrice: 199,
        tax: 6,
        total: 205,
        mpg: 29,
        fuelCost: 32,
        applianceFee: 30,
        executiveSurcharge: 30,
        appliances: 'Executive Class • Up to 8 Passengers • 8 Suitcases',
        specs: '★ Executive Class • 👤 Up to 8 Passengers • 🧳 8 Suitcases'
      }
    },
    // Admin & Dispatch Management State
    admin: {
      activeTab: 'bookings',
      bookingsFilter: 'all',
      bookingsSearch: '',
      paymentsFilter: 'all',
      paymentsSearch: '',
      carsFilter: 'all',
      driversFilter: 'all',
      usersFilter: 'all',
      usersSearch: '',
      realtimeConnected: false,
      bookings: [],
      payments: [],
      users: [],
      cars: [],
      drivers: [],
      notifications: [],
      rates: (() => {
        const defaultRates = {
          rateVersion: 4,
          heathrow: 120,
          gatwick: 160,
          luton: 55,
          stansted: 110,
          birmingham: 150,
          manchester: 250,
          bristol: 300,
          petrolPrice: 1.45,
          perMileRate: 2.50
        };
        try {
          const saved = localStorage.getItem('jos_admin_rates');
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.rateVersion >= 4) {
              return { ...defaultRates, ...parsed };
            }
          }
        } catch (e) {}
        try {
          localStorage.setItem('jos_admin_rates', JSON.stringify(defaultRates));
        } catch (e) {}
        return defaultRates;
      })(),
      policies: (() => {
        try {
          const saved = localStorage.getItem('jos_admin_policies');
          if (saved) return JSON.parse(saved);
        } catch (e) {}
        return {
          meetGreet: true,
          freeWait: true,
          emergencyBanner: true
        };
      })()
    }
  };

  // Helper: Format Date for Display
  function formatDateDisplay(dateStr) {
    if (!dateStr) return 'Sat, 24 Oct 2026';
    const dateObj = new Date(dateStr);
    if (isNaN(dateObj.getTime())) return dateStr;
    const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
    return dateObj.toLocaleDateString('en-GB', options);
  }

  // Navigation & View Switching
  function navigateTo(viewId) {
    // Map aliases
    const targetMap = {
      'home': 'viewHome',
      'signin': 'viewSignIn',
      'login': 'viewSignIn',
      'airports': 'viewAirports',
      'select-vehicle': 'viewSelectVehicle',
      'fleet': 'viewSelectVehicle',
      'passenger-details': 'viewPassengerDetails',
      'payment': 'viewPayment',
      'pay-link': 'viewPayLink',
      'paylink': 'viewPayLink',
      'dashboard': 'viewDashboard',
      'contact': 'viewContact',
      'admin': 'viewAdmin',
      'track': 'viewTracking',
      'tracking': 'viewTracking',
      'driver': 'viewDriverPortal'
    };

    // Booking flow guarding: customer must sign in when finalizing booking details!
    const guardedSteps = ['passenger-details', 'payment'];
    if (guardedSteps.includes(viewId)) {
      if (!state.currentUser || !state.currentUser.isLoggedIn) {
        state.booking.nextStep = viewId;
        showToast('Please sign in to proceed with your booking.');
        return navigateTo('signin');
      }
    }

    const baseViewKey = viewId.split('/')[0].split('?')[0];

    // Strict Access Control Guard for Admin & Dispatch Center (#admin)
    if (baseViewKey === 'admin') {
      document.body.classList.remove('in-admin-portal');
      if (!isAuthorizedAdminSession()) {
        clearAdminPanelUnlock();
        const isLoggedInCustomer = state.currentUser && state.currentUser.isLoggedIn !== false;
        if (isLoggedInCustomer) {
          showToast('⛔ Access Denied: Dispatch Center is strictly limited to authorized administrators.');
          return navigateTo('dashboard');
        } else {
          showToast('🔒 Restricted Area: Sign in with authorized administrator credentials.');
          return navigateTo('signin');
        }
      }
      if (!isAdminPanelUnlocked()) {
        const hasVisibleView = Boolean(document.querySelector('.app-view.active'));
        if (!hasVisibleView || state.currentView === 'admin') {
          navigateTo('home');
        }
        openAdminPinModal('admin');
        return;
      }
    }

    const targetElementId = targetMap[baseViewKey] || targetMap[viewId] || 'viewHome';

    // Hide all views
    document.querySelectorAll('.app-view').forEach(view => {
      view.classList.remove('active');
    });

    // Show target view
    const targetView = document.getElementById(targetElementId);
    if (targetView) {
      targetView.classList.add('active');
      state.currentView = baseViewKey;
      window.location.hash = viewId;
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Trigger tracking view controllers
      if (baseViewKey === 'track' || baseViewKey === 'tracking') {
        const tripParam = viewId.includes('/') ? viewId.split('/')[1] : (state.tracking.currentTrackTripId || '');
        initCustomerTrackingView(tripParam);
      } else if (baseViewKey === 'driver') {
        const driverTrip = viewId.includes('/') ? viewId.split('/')[1] : (state.tracking.selectedDriverTripId || '');
        initDriverPortalView(driverTrip);
      } else if (baseViewKey === 'select-vehicle' || baseViewKey === 'fleet') {
        syncFleetRouteInputs();
      } else if (baseViewKey === 'passenger-details') {
        updateAllocatedChauffeurUI();
      } else if (baseViewKey === 'pay-link' || baseViewKey === 'paylink') {
        syncPayLinkView();
      }
    }

    // Update Header Active Nav Links
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.getAttribute('data-page') === viewId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Close mobile drawer if open
    const drawer = document.getElementById('mobileDrawer');
    if (drawer) drawer.classList.remove('open');

    // Update side dock active state on mobile
    const bookingSideDock = document.getElementById('bookingSideDock');
    if (bookingSideDock) {
      if (viewId === 'dashboard') {
        bookingSideDock.classList.add('active-on-dashboard');
      } else {
        bookingSideDock.classList.remove('active-on-dashboard');
      }
    }

    // Trigger Admin Data Loading if navigating to admin
    if (baseViewKey === 'admin') {
      document.body.classList.add('in-admin-portal');
      loadAdminDashboard();
    } else {
      document.body.classList.remove('in-admin-portal');
      if (viewId === 'dashboard') {
        updateDashboardUI();
        loadDashboardFromSupabase();
      } else if (viewId === 'signin') {
        updateSignInPageView();
      }
    }

    // Sync View Data
    syncUIWithState();
  }

  // Start booking flow from any trigger
  function startBookingFlow(targetStep = 'select-vehicle') {
    state.booking.nextStep = targetStep;
    if (targetStep === 'passenger-details' || targetStep === 'payment') {
      if (!state.currentUser || !state.currentUser.isLoggedIn) {
        showToast('Please sign in to continue with your booking.');
        return navigateTo('signin');
      }
    }
    navigateTo(targetStep);
  }

  // Focus Booking Widget on Homepage
  function focusBookingWidget() {
    navigateTo('home');
    const widget = document.getElementById('heroBookingCard');
    if (widget) {
      widget.scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('widgetPickup')?.focus();
    }
  }

  // Handle Home Search Form Submit (Start booking flow -> show Start-to-End Map Calculation first)
  function handleHeroSearch(e) {
    e.preventDefault();
    const pickup = document.getElementById('widgetPickup')?.value.trim();
    const dropoff = document.getElementById('widgetDropoff')?.value.trim();
    const date = document.getElementById('widgetDate')?.value;
    const time = document.getElementById('widgetTime')?.value;
    const passengers = document.getElementById('widgetPassengers')?.value;

    state.booking.pickup = pickup || state.booking.pickup;
    state.booking.dropoff = dropoff || state.booking.dropoff;
    state.booking.date = date || state.booking.date;
    state.booking.time = time || state.booking.time;
    state.booking.passengers = passengers || state.booking.passengers;
    state.booking.confirmedRouteSignature = null;

    const metrics = calculateRouteMetrics(state.booking.pickup, state.booking.dropoff);

    if (metrics.isLocalTaxi) {
      state.booking.bookingType = 'local';
    } else if (isOutOfAreaOrAirportLocation(state.booking.dropoff) || isOutOfAreaOrAirportLocation(state.booking.pickup)) {
      state.booking.bookingType = 'airport';
    }

    state.booking.nextStep = 'select-vehicle';
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    showToast(metrics.isLocalTaxi
      ? `Map calculation ready (${metrics.distance}). Confirm route or call dispatch to start ride.`
      : `Map calculation ready (${metrics.distance}). Confirm per-mile route to start ride.`);
    navigateTo('select-vehicle');
    setTimeout(() => scrollToRouteMap(), 140);
  }

  // Toggle Booking Mode between Airport/Out-of-Area and Local Taxi
  function setBookingMode(mode, source = 'hero') {
    const normalized = mode === 'local' ? 'local' : 'airport';
    state.booking.bookingType = normalized;
    state.booking.confirmedRouteSignature = null;

    const pEl = document.getElementById(source === 'fleet' ? 'fleetPickupInput' : 'widgetPickup');
    const dEl = document.getElementById(source === 'fleet' ? 'fleetDropoffInput' : 'widgetDropoff');

    if (normalized === 'local') {
      if (pEl && (!pEl.value.trim() || isOutOfAreaOrAirportLocation(pEl.value))) {
        pEl.value = 'Biggleswade, Central Bedfordshire, SG18';
      }
      if (dEl && (!dEl.value.trim() || isOutOfAreaOrAirportLocation(dEl.value))) {
        dEl.value = 'Sandy, Central Bedfordshire, SG19';
      }
    } else {
      if (dEl && (!dEl.value.trim() || !isOutOfAreaOrAirportLocation(dEl.value))) {
        dEl.value = 'London Heathrow Terminal 5';
      }
    }

    if (pEl && pEl.value.trim()) state.booking.pickup = pEl.value.trim();
    if (dEl && dEl.value.trim()) state.booking.dropoff = dEl.value.trim();

    updateBookingModeAndCallUI();
    if (source === 'fleet') {
      onFleetRouteInputChanged();
    } else {
      recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    }
  }

  function onHeroWidgetRouteChanged() {
    const pickup = document.getElementById('widgetPickup')?.value.trim() || '';
    const dropoff = document.getElementById('widgetDropoff')?.value.trim() || '';
    if (pickup) state.booking.pickup = pickup;
    if (dropoff) state.booking.dropoff = dropoff;
    state.booking.confirmedRouteSignature = null;

    if (isLocalTaxiJourney(pickup, dropoff, state.booking.bookingType)) {
      if (isCentralBedsCoreLocation(pickup) && isCentralBedsCoreLocation(dropoff) && !isOutOfAreaOrAirportLocation(dropoff)) {
        state.booking.bookingType = 'local';
      }
    } else if (isOutOfAreaOrAirportLocation(dropoff) || isOutOfAreaOrAirportLocation(pickup)) {
      state.booking.bookingType = 'airport';
    }
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    updateBookingModeAndCallUI();
  }

  function updateBookingModeAndCallUI() {
    const pickup = state.booking.pickup || '';
    const dropoff = state.booking.dropoff || '';
    const metrics = calculateRouteMetrics(pickup, dropoff);
    const isLocal = Boolean(metrics.isLocalTaxi || state.booking.bookingType === 'local');

    // Sync Hero & Fleet mode tab buttons
    const heroAirportBtn = document.getElementById('btnHeroModeAirport');
    const heroLocalBtn = document.getElementById('btnHeroModeLocal');
    if (heroAirportBtn) heroAirportBtn.classList.toggle('active', !isLocal);
    if (heroLocalBtn) heroLocalBtn.classList.toggle('active', isLocal);

    const fleetAirportBtn = document.getElementById('btnFleetModeAirport');
    const fleetLocalBtn = document.getElementById('btnFleetModeLocal');
    if (fleetAirportBtn) fleetAirportBtn.classList.toggle('active', !isLocal);
    if (fleetLocalBtn) fleetLocalBtn.classList.toggle('active', isLocal);

    // Update Hero Local Call Option banner
    const heroCallBanner = document.getElementById('heroLocalCallBanner');
    if (heroCallBanner) {
      heroCallBanner.style.display = isLocal ? 'block' : 'none';
    }

    const heroSearchText = document.getElementById('btnWidgetSearchText');
    if (heroSearchText) {
      heroSearchText.textContent = isLocal ? 'View Map Calculation & Call Options' : 'View Route Map & Fare Calculation';
    }

    // Build pre-filled WhatsApp local inquiry link
    const waText = encodeURIComponent(
      `Hello Jo's Rural Cars, I would like to book a local Central Bedfordshire taxi from ${pickup} to ${dropoff} on ${state.booking.date || 'upcoming date'} at ${state.booking.time || 'flexible time'} (${state.booking.passengers || '1-2 Passengers'}).`
    );
    const waUrl = `https://wa.me/447426885604?text=${waText}`;
    ['heroLocalWhatsAppLink', 'fleetLocalWhatsAppLink', 'sidebarLocalWhatsAppLink'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = waUrl;
    });

    // Update Local Taxi Call banners across Select Vehicle, Sidebar, Modal, Passenger Details & Payment
    const fleetCallBanner = document.getElementById('fleetLocalCallOption');
    if (fleetCallBanner) fleetCallBanner.style.display = isLocal ? 'block' : 'none';

    const sidebarCallBox = document.getElementById('sidebarLocalCallCard');
    if (sidebarCallBox) sidebarCallBox.style.display = isLocal ? 'block' : 'none';

    const fdaCallBtn = document.getElementById('btnFleetLocalCallDispatch');
    if (fdaCallBtn) fdaCallBtn.style.display = isLocal ? 'inline-flex' : 'none';

    const modalCallStrip = document.getElementById('modalLocalCallStrip');
    if (modalCallStrip) modalCallStrip.style.display = isLocal ? 'block' : 'none';

    const passCallStrip = document.getElementById('passLocalCallBanner');
    if (passCallStrip) passCallStrip.style.display = isLocal ? 'block' : 'none';

    const payCallStrip = document.getElementById('paymentLocalCallBanner');
    if (payCallStrip) payCallStrip.style.display = isLocal ? 'block' : 'none';

    // Update Fleet Route Pill Badge
    const fleetPulseText = document.getElementById('fleetPulseModeText');
    if (fleetPulseText) {
      fleetPulseText.textContent = isLocal
        ? 'Local Central Beds Taxi • Call 01767 601-601 or 01462 677-677'
        : 'Chauffeurs Ready in Central Bedfordshire • £2.50 / Mile Out of Area';
    }
  }

  // Quick Local Taxi Booking Helper from Homepage Coverage Section
  function bookLocalTaxi(pickup, dropoff) {
    state.booking.bookingType = 'local';
    state.booking.confirmedRouteSignature = null;
    if (pickup) state.booking.pickup = pickup;
    if (dropoff) state.booking.dropoff = dropoff;
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    showToast(`Local route ready on map: ${pickup.split(',')[0]} → ${dropoff.split(',')[0]}. Confirm map or call to start ride.`);
    navigateTo('select-vehicle');
    setTimeout(() => scrollToRouteMap(), 140);
  }

  // Quick Select Airport from Airport Cards
  function quickSelectAirport(airportName, basePrice) {
    state.booking.bookingType = 'airport';
    state.booking.confirmedRouteSignature = null;
    state.booking.dropoff = airportName;
    state.booking.nextStep = 'select-vehicle';
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    showToast(`Route map ready for ${airportName}. Review per-mile calculation & start ride.`);
    navigateTo('select-vehicle');
    setTimeout(() => scrollToRouteMap(), 140);
  }

  const VEHICLE_CARD_ID_MAP = {
    sedan: 'cardSedan',
    estate: 'cardEstate',
    executive: 'cardExecutive',
    mpv: 'cardMpv',
    exec_sedan: 'cardExecSedan',
    exec_estate: 'cardExecEstate',
    exec_6seater: 'cardExec6Seater',
    exec_mpv: 'cardExecMpv'
  };

  // Select Vehicle in Fleet or Vehicle Selection
  function selectVehicle(vehicleKey) {
    if (!state.vehicles[vehicleKey]) return;
    state.booking.vehicleKey = vehicleKey;

    // Highlight card
    document.querySelectorAll('.vehicle-card-row').forEach(row => {
      row.classList.remove('selected-vcard');
    });
    const cardId = VEHICLE_CARD_ID_MAP[vehicleKey]
      || (String(vehicleKey).startsWith('custom_veh_') ? `cardCustom_${vehicleKey}` : `card${capitalize(vehicleKey)}`);
    const selectedRow = document.getElementById(cardId);
    if (selectedRow) selectedRow.classList.add('selected-vcard');

    updateSummarySidebar();
    updateBookingModeAndCallUI();
  }

  // Synthesized Web Audio API sound generator for dispatch alerts
  function playNotificationAudio(type = 'driver_alert') {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      if (type === 'transmit') {
        // Soft radar transmission chirp
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'driver_alert') {
        // Two-tone luxury dispatch chime
        [587.33, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          const startTime = ctx.currentTime + idx * 0.15;
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.18, startTime);
          gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.35);
        });
      } else if (type === 'success') {
        // Celebratory major arpeggio
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          const startTime = ctx.currentTime + idx * 0.1;
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.18, startTime);
          gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.4);
        });
      }
    } catch (e) {
      // Audio playback gracefully optional
    }
  }

  // 1. Curated Popular Central Bedfordshire & Local Coverage Towns + UK Destinations
  const CENTRAL_BEDS_LOCAL_TOWNS = [
    { key: 'sandy', aliases: ['sandy', 'sg19 1', 'sg19 2', 'sg19 3'], name: 'Sandy, Central Bedfordshire, SG19', lat: 52.1306, lng: -0.2923 },
    { key: 'upper_caldecote', aliases: ['upper caldecote', 'lower caldecote', 'caldecote', 'northill', 'ickwell', 'old warden'], name: 'Upper Caldecote, Central Bedfordshire, SG18', lat: 52.1046, lng: -0.2899 },
    { key: 'biggleswade', aliases: ['biggleswade', 'sg18'], name: 'Biggleswade Market Square, SG18', lat: 52.0853, lng: -0.2647 },
    { key: 'henlow', aliases: ['henlow', 'henlow camp'], name: 'Henlow & Henlow Camp, SG16', lat: 52.0315, lng: -0.2818 },
    { key: 'campton', aliases: ['campton'], name: 'Campton, Central Bedfordshire, SG17', lat: 52.0258, lng: -0.3435 },
    { key: 'potton', aliases: ['potton'], name: 'Potton, Central Bedfordshire, SG19', lat: 52.1268, lng: -0.2146 },
    { key: 'shefford', aliases: ['shefford'], name: 'Shefford High Street, SG17', lat: 52.0375, lng: -0.3350 },
    { key: 'arlesey', aliases: ['arlesey', 'sg15'], name: 'Arlesey Railway Station, SG15', lat: 52.0124, lng: -0.2654 },
    { key: 'chicksands', aliases: ['chicksands'], name: 'Chicksands, Central Bedfordshire, SG17', lat: 52.0389, lng: -0.3652 },
    { key: 'lower_stondon', aliases: ['lower stondon', 'stondon', 'sg16'], name: 'Lower Stondon, Central Bedfordshire, SG16', lat: 52.0085, lng: -0.3125 },
    { key: 'langford', aliases: ['langford'], name: 'Langford, Central Bedfordshire, SG18', lat: 52.0558, lng: -0.2738 },
    { key: 'clifton', aliases: ['clifton'], name: 'Clifton, Central Bedfordshire, SG17', lat: 52.0431, lng: -0.3055 },
    { key: 'stotfold', aliases: ['stotfold', 'fairfield park', 'sg5'], name: 'Stotfold & Fairfield Park, SG5', lat: 52.0138, lng: -0.2266 },
    { key: 'ampthill', aliases: ['ampthill'], name: 'Ampthill Town Centre, MK45', lat: 52.0273, lng: -0.4910 },
    { key: 'flitwick', aliases: ['flitwick', 'mk45'], name: 'Flitwick Station (Thameslink), MK45', lat: 52.0033, lng: -0.4968 },
    { key: 'cranfield', aliases: ['cranfield', 'mk43'], name: 'Cranfield Technology Park, MK43', lat: 52.0695, lng: -0.6085 },
    { key: 'woburn', aliases: ['woburn', 'mk17'], name: 'Woburn Abbey & Estate, MK17', lat: 51.9889, lng: -0.6184 },
    { key: 'dunstable', aliases: ['dunstable', 'houghton regis', 'lu5', 'lu6'], name: 'Dunstable Downs & High Street, LU6', lat: 51.8861, lng: -0.5210 },
    { key: 'leighton_buzzard', aliases: ['leighton buzzard', 'lu7'], name: 'Leighton Buzzard Station, LU7', lat: 51.9167, lng: -0.6617 },
    { key: 'bedford', aliases: ['bedford', 'mk40', 'mk41', 'mk42'], name: 'Bedford Town & Midland Station, MK40', lat: 52.1356, lng: -0.4667 }
  ];

  const POPULAR_PICKUPS = [
    { name: 'Sandy Railway Station, SG19', short: 'Sandy', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Biggleswade Market Square, SG18', short: 'Biggleswade', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Henlow & Henlow Camp, SG16', short: 'Henlow', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Campton, Central Bedfordshire, SG17', short: 'Campton', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Potton, Central Bedfordshire, SG19', short: 'Potton', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Shefford High Street, SG17', short: 'Shefford', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Arlesey Railway Station, SG15', short: 'Arlesey', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Chicksands, Central Bedfordshire, SG17', short: 'Chicksands', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Lower Stondon, Central Bedfordshire, SG16', short: 'Lower Stondon', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Upper Caldecote, Central Bedfordshire, SG18', short: 'Upper Caldecote', tag: 'Local Coverage Hub', icon: '📍' },
    { name: 'Stotfold & Fairfield Park, SG5', short: 'Stotfold', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Ampthill Town Centre, MK45', short: 'Ampthill', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Flitwick Station (Thameslink), MK45', short: 'Flitwick', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Dunstable Downs & High Street, LU6', short: 'Dunstable', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Leighton Buzzard Station, LU7', short: 'Leighton Buzzard', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Woburn Abbey & Estate, MK17', short: 'Woburn', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Cranfield Technology Park, MK43', short: 'Cranfield', tag: 'Central Bedfordshire', icon: '📍' },
    { name: 'Bedford Town & Midland Station, MK40', short: 'Bedford', tag: 'Bedfordshire', icon: '📍' },
    { name: 'Cambridge Science Park, CB4', short: 'Cambridge', tag: 'Cambridgeshire', icon: '📍' },
    { name: 'Central London / Mayfair, W1', short: 'London Mayfair', tag: 'Greater London', icon: '🏛️' }
  ];

  const POPULAR_DROPOFFS = [
    { name: 'Sandy, Central Bedfordshire, SG19', short: 'Sandy', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Biggleswade, Central Bedfordshire, SG18', short: 'Biggleswade', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Henlow & Henlow Camp, SG16', short: 'Henlow', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Campton, Central Bedfordshire, SG17', short: 'Campton', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Potton, Central Bedfordshire, SG19', short: 'Potton', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Shefford High Street, SG17', short: 'Shefford', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Arlesey Railway Station, SG15', short: 'Arlesey', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Chicksands, Central Bedfordshire, SG17', short: 'Chicksands', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Lower Stondon, Central Bedfordshire, SG16', short: 'Lower Stondon', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'Upper Caldecote, Central Bedfordshire, SG18', short: 'Upper Caldecote', tag: 'Local Taxi • Call Option', icon: '🚕', isLocal: true },
    { name: 'London Luton Airport (LTN)', short: 'Luton', tag: 'Bedfordshire Hub (20 mi)', icon: '✈️' },
    { name: 'London Stansted Airport (STN)', short: 'Stansted', tag: 'Essex Hub (38 mi)', icon: '✈️' },
    { name: 'London Heathrow Terminal 5 (LHR)', short: 'Heathrow T5', tag: 'British Airways Hub (52 mi)', icon: '✈️' },
    { name: 'London Heathrow Terminal 2 & 3 (LHR)', short: 'Heathrow T2/3', tag: 'Star Alliance Hub (52 mi)', icon: '✈️' },
    { name: 'London Heathrow Terminal 4 (LHR)', short: 'Heathrow T4', tag: 'SkyTeam Hub (52 mi)', icon: '✈️' },
    { name: 'London Gatwick South Terminal (LGW)', short: 'Gatwick South', tag: 'West Sussex Hub (86 mi)', icon: '✈️' },
    { name: 'London Gatwick North Terminal (LGW)', short: 'Gatwick North', tag: 'West Sussex Hub (86 mi)', icon: '✈️' },
    { name: 'London City Airport (LCY)', short: 'London City', tag: 'East London Docklands • City Airport (56 mi)', icon: '✈️' },
    { name: 'Manchester City / Airport (MAN)', short: 'Manchester', tag: 'North West UK Hub (155 mi)', icon: '✈️' },
    { name: 'Birmingham International Airport (BHX)', short: 'Birmingham', tag: 'West Midlands Hub (74 mi)', icon: '✈️' },
    { name: 'Bristol Airport (BRS)', short: 'Bristol', tag: 'Southwest Hub (118 mi)', icon: '✈️' },
    { name: 'Central London / West End, W1', short: 'London West End', tag: 'Central London (48 mi)', icon: '🏛️' },
    { name: 'Cambridge City Centre & Science Park, CB1', short: 'Cambridge', tag: 'Innovation Corridor (24 mi)', icon: '🔬' },
    { name: 'Oxford City Centre, OX1', short: 'Oxford', tag: 'Varsity Corridor (54 mi)', icon: '🎓' },
    { name: 'Milton Keynes Central, MK9', short: 'Milton Keynes', tag: 'A421 Expressway (22 mi)', icon: '🏙️' },
    { name: 'Southampton Cruise Port, SO14', short: 'Southampton', tag: 'Hampshire Terminal (104 mi)', icon: '🚢' },
    { name: 'Edinburgh City / Airport (EDI)', short: 'Edinburgh', tag: 'Scotland Express (360 mi)', icon: '🏰' }
  ];

  const VEHICLE_APPLIANCE_PROFILES = {
    sedan: {
      mpg: 42,
      applianceFee: 0,
      classMultiplier: 1.0,
      fuelLabel: '4 Seater',
      appliances: 'Up to 4 Passengers • 2–3 Suitcases'
    },
    executive: {
      mpg: 34,
      applianceFee: 10,
      classMultiplier: 1.22,
      fuelLabel: '6 Seater',
      appliances: 'Up to 6 Passengers • 4–5 Suitcases'
    },
    estate: {
      mpg: 38,
      applianceFee: 5,
      classMultiplier: 1.06,
      fuelLabel: 'Estate Car',
      appliances: 'Up to 4 Passengers • 4 Suitcases'
    },
    mpv: {
      mpg: 30,
      applianceFee: 15,
      classMultiplier: 1.50,
      fuelLabel: '8 Seater',
      appliances: 'Up to 8 Passengers • 8 Suitcases'
    }
  };

  const CENTRAL_BEDS_ANCHOR_TOTALS = {
    luton: 55,
    stansted: 110,
    heathrow: 120,
    birmingham: 150,
    gatwick: 160,
    manchester: 250,
    bristol: 300
  };

  // Official State to State Travel Price List (GBP £)
  // sedan = 4 Seater Normal Car | estate = Estate Car | executive = 6 Seater | mpv = 8 Seater
  const OFFICIAL_AIRPORT_TARIFFS = {
    luton: {
      sandyPotton: { sedan: 65, estate: 70, executive: 85, mpv: 110 },
      biggleswade: { sedan: 60, estate: 65, executive: 85, mpv: 90 },
      southEast: { sedan: 55, estate: 60, executive: 75, mpv: 90 }
    },
    heathrow: { sedan: 120, estate: 125, executive: 145, mpv: 170 },
    gatwick: { sedan: 160, estate: 165, executive: 190, mpv: 230 },
    stansted: { sedan: 110, estate: 120, executive: 130, mpv: 160 },
    birmingham: { sedan: 150, estate: 160, executive: 180, mpv: 200 },
    manchester: { sedan: 250, estate: 265, executive: 285, mpv: 310 }
  };

  function getOfficialAirportFare(airportKey, pickup, dropoff, vehicleKey) {
    if (!airportKey || !OFFICIAL_AIRPORT_TARIFFS[airportKey]) return null;
    const vKey = ['sedan', 'estate', 'executive', 'mpv'].includes(vehicleKey) ? vehicleKey : 'sedan';
    if (airportKey === 'luton') {
      const corridor = `${pickup || ''} ${dropoff || ''}`.toLowerCase();
      if (['sandy', 'potton', 'sg19'].some(k => corridor.includes(k))) {
        return OFFICIAL_AIRPORT_TARIFFS.luton.sandyPotton[vKey];
      }
      if (['shefford', 'henlow', 'clifton', 'meppershall', 'lower stondon', 'stondon', 'arlesey', 'stotfold', 'clophill', 'chicksands', 'campton', 'fairfield', 'sg15', 'sg16', 'sg17', 'sg5'].some(k => corridor.includes(k))) {
        return OFFICIAL_AIRPORT_TARIFFS.luton.southEast[vKey];
      }
      return OFFICIAL_AIRPORT_TARIFFS.luton.biggleswade[vKey];
    }
    return OFFICIAL_AIRPORT_TARIFFS[airportKey][vKey];
  }

  // Backwards compatibility alias for any lingering reference
  const COTSWOLDS_ANCHOR_TOTALS = CENTRAL_BEDS_ANCHOR_TOTALS;

  function findLocalTownMatch(text) {
    const t = (text || '').toLowerCase();
    if (!t) return null;
    for (const town of CENTRAL_BEDS_LOCAL_TOWNS) {
      if (town.aliases.some(alias => t.includes(alias))) {
        return town;
      }
    }
    return null;
  }

  function isCentralBedsCoreLocation(text) {
    const t = (text || '').toLowerCase();
    if (findLocalTownMatch(t)) return true;
    return [
      'central bedfordshire', 'bedfordshire', 'bedford',
      'biggleswade', 'sandy', 'henlow', 'campton', 'potton',
      'shefford', 'arlesey', 'chicksands', 'lower stondon', 'stondon',
      'upper caldecote', 'lower caldecote', 'caldecote', 'northill', 'ickwell',
      'ampthill', 'flitwick', 'stotfold', 'dunstable', 'leighton buzzard',
      'houghton regis', 'cranfield', 'woburn', 'toddington', 'barton-le-clay',
      'clifton', 'langford', 'harlington', 'marston moretaine',
      'eaton bray', 'caddington', 'silsoe', 'westoning', 'meppershall',
      'sg15', 'sg16', 'sg17', 'sg18', 'sg19', 'sg5',
      'mk40', 'mk41', 'mk42', 'mk43', 'mk44', 'mk45', 'mk17',
      'lu5', 'lu6', 'lu7'
    ].some(k => t.includes(k));
  }

  function isOutOfAreaOrAirportLocation(text) {
    const t = (text || '').toLowerCase();
    if (!t) return false;
    const outKeys = [
      'luton', 'ltn', 'stansted', 'stn', 'heathrow', 'lhr',
      'gatwick', 'lgw', 'birmingham', 'bhx', 'bristol', 'brs',
      'city airport', 'london city', 'lcy', 'london', 'mayfair', 'west end',
      'cambridge', 'oxford', 'milton keynes', 'southampton',
      'manchester', 'edinburgh', 'w1', 'ec1', 'sw1', 'cb1', 'cb4', 'ox1', 'mk9'
    ];
    return outKeys.some(k => t.includes(k));
  }

  function isLocalTaxiJourney(pickup, dropoff, modeOverride = null) {
    if (isOutOfAreaOrAirportLocation(pickup) || isOutOfAreaOrAirportLocation(dropoff)) {
      return false;
    }
    if (modeOverride === 'local') return true;
    return isCentralBedsCoreLocation(pickup) && isCentralBedsCoreLocation(dropoff);
  }

  function estimateRoadMilesBetweenTowns(t1, t2) {
    if (!t1 || !t2) return 5;
    if (t1.key === t2.key) return 2;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 3958.8; // Earth radius in miles
    const dLat = toRad(t2.lat - t1.lat);
    const dLon = toRad(t2.lng - t1.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(t1.lat)) * Math.cos(toRad(t2.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const straightMiles = R * c;
    return Math.max(2, Math.round(straightMiles * 1.28));
  }

  // Backwards compatibility alias
  function isCotswoldsCoreLocation(text) {
    return isCentralBedsCoreLocation(text);
  }

  // Dynamic Route Metrics Calculator across Central Bedfordshire & Other UK Regions
  function calculateRouteMetrics(pickup, dropoff) {
    const p = (pickup || '').toLowerCase();
    const d = (dropoff || '').toLowerCase();
    const pair = `${p} ${d}`;
    const hasBoth = (a, b) => (p.includes(a) && d.includes(b)) || (p.includes(b) && d.includes(a));
    const hasAny = (keys) => keys.some(k => pair.includes(k));
    const hasCentralLondon = hasAny(['london west end', 'mayfair', 'west end', 'central london', 'w1', 'ec1', 'sw1', 'city of london']) ||
      ((p.includes('london') && !p.includes('heathrow') && !p.includes('gatwick') && !p.includes('luton') && !p.includes('stansted') && !p.includes('city airport') && !p.includes('london city')) ||
       (d.includes('london') && !d.includes('heathrow') && !d.includes('gatwick') && !d.includes('luton') && !d.includes('stansted') && !d.includes('city airport') && !d.includes('london city')));

    const wrap = (miles, time, route, regionLabel, terminalFee = 0, airportKey = null, isLocalTaxi = false) => ({
      miles,
      distance: `${miles} mi`,
      time,
      route,
      regionLabel,
      terminalFee,
      airportKey,
      isLocalTaxi
    });

    if (pair.includes('luton') || pair.includes('ltn')) {
      if (hasAny(['dunstable', 'houghton regis', 'lu5', 'lu6'])) return wrap(10, '~18 min', 'via A505', 'South West Beds', 5, 'luton');
      if (hasAny(['flitwick', 'ampthill', 'harlington', 'toddington', 'mk45'])) return wrap(16, '~22 min', 'via M1 / A6', 'Mid Central Beds', 5, 'luton');
      if (hasAny(['shefford', 'henlow', 'campton', 'chicksands', 'lower stondon', 'stondon', 'clifton', 'arlesey', 'sg17', 'sg16', 'sg15'])) return wrap(18, '~25 min', 'via A600 / A505', 'East Central Beds', 5, 'luton');
      if (hasAny(['biggleswade', 'sandy', 'potton', 'sg18', 'sg19'])) return wrap(22, '~30 min', 'via A1 & A505', 'East Beds A1 Corridor', 5, 'luton');
      if (hasAny(['cranfield', 'woburn', 'mk43', 'mk17'])) return wrap(24, '~28 min', 'via M1', 'West Beds Corridor', 5, 'luton');
      if (hasAny(['bedford', 'mk40', 'mk41', 'mk42'])) return wrap(28, '~35 min', 'via A6', 'North Beds', 5, 'luton');
      if (hasCentralLondon) return wrap(34, '~55 min', 'via M1', 'Greater London', 5 + 15, 'luton');
      return wrap(20, '~28 min', 'via A505 / M1', 'Central Bedfordshire Corridor', 5, 'luton');
    }

    if (pair.includes('stansted') || pair.includes('stn')) {
      if (hasAny(['biggleswade', 'sandy', 'potton', 'sg18', 'sg19'])) return wrap(36, '~44 min', 'via A1 & A120 / A505', 'East Central Beds', 7, 'stansted');
      if (hasAny(['shefford', 'henlow', 'campton', 'chicksands', 'lower stondon', 'stondon', 'arlesey', 'stotfold', 'sg15', 'sg16', 'sg17', 'sg5'])) return wrap(34, '~42 min', 'via A505 & A120', 'South East Beds', 7, 'stansted');
      if (hasAny(['cambridge'])) return wrap(30, '~35 min', 'via M11', 'Cambridgeshire', 7, 'stansted');
      if (hasAny(['ampthill', 'flitwick', 'mk45'])) return wrap(42, '~50 min', 'via A507 & A505', 'Mid Central Beds', 7, 'stansted');
      if (hasAny(['dunstable', 'leighton buzzard', 'lu6', 'lu7'])) return wrap(48, '~58 min', 'via M1 & A120', 'West Central Beds', 7, 'stansted');
      if (hasCentralLondon) return wrap(40, '~55 min', 'via M11', 'Greater London', 7 + 15, 'stansted');
      return wrap(38, '~46 min', 'via A1 / A505 & A120', 'Central Bedfordshire to Essex', 7, 'stansted');
    }

    if (pair.includes('heathrow') || pair.includes('lhr')) {
      const londonUlez = hasCentralLondon ? 15 : 0;
      if (hasAny(['dunstable', 'leighton buzzard', 'lu5', 'lu6', 'lu7'])) return wrap(44, '~50 min', 'via M1 & M25', 'West Central Beds', 6, 'heathrow');
      if (hasAny(['ampthill', 'flitwick', 'toddington', 'mk45'])) return wrap(50, '~55 min', 'via M1 & M25', 'Mid Central Beds', 6, 'heathrow');
      if (hasAny(['stotfold', 'arlesey', 'henlow', 'lower stondon', 'stondon', 'sg5', 'sg15', 'sg16'])) return wrap(48, '~52 min', 'via A1(M) & M25', 'South East Beds', 6, 'heathrow');
      if (hasAny(['biggleswade', 'sandy', 'potton', 'shefford', 'campton', 'chicksands', 'sg18', 'sg19', 'sg17'])) return wrap(52, '~58 min', 'via A1(M) & M25', 'Central Beds A1 Corridor', 6, 'heathrow');
      if (hasAny(['cranfield', 'woburn', 'mk43', 'mk17'])) return wrap(48, '~54 min', 'via M1 & M25', 'West Central Beds', 6, 'heathrow');
      if (hasCentralLondon) return wrap(18, '~42 min', 'via M4 / A4', 'Greater London', 6 + londonUlez, 'heathrow');
      return wrap(52, '~58 min', 'via A1(M) / M1 & M25', 'Central Bedfordshire Corridor', 6, 'heathrow');
    }

    if (pair.includes('gatwick') || pair.includes('lgw')) {
      if (hasAny(['dunstable', 'leighton buzzard', 'lu6', 'lu7'])) return wrap(80, '~1h 30m', 'via M1 & M25', 'West Central Beds', 6, 'gatwick');
      if (hasAny(['ampthill', 'flitwick', 'mk45'])) return wrap(82, '~1h 32m', 'via M1 & M25', 'Mid Central Beds', 6, 'gatwick');
      if (hasAny(['biggleswade', 'sandy', 'potton', 'shefford', 'henlow', 'campton', 'chicksands', 'lower stondon', 'arlesey', 'sg18', 'sg19', 'sg17', 'sg16', 'sg15'])) return wrap(86, '~1h 35m', 'via A1(M) & M25', 'Central Beds A1 Corridor', 6, 'gatwick');
      if (hasCentralLondon) return wrap(38, '~1h 10m', 'via A23 / M23', 'Greater London', 6 + 15, 'gatwick');
      return wrap(86, '~1h 35m', 'via A1(M) / M1 & M25', 'Central Beds to West Sussex', 6, 'gatwick');
    }

    if (pair.includes('birmingham') || pair.includes('bhx')) {
      if (hasAny(['cranfield', 'woburn', 'mk43', 'mk17'])) return wrap(62, '~1h 08m', 'via M1 & M6', 'West Beds & Bucks', 5, 'birmingham');
      if (hasAny(['dunstable', 'leighton buzzard', 'lu6', 'lu7'])) return wrap(68, '~1h 15m', 'via A5 / M1 & M6', 'West Central Beds', 5, 'birmingham');
      if (hasAny(['biggleswade', 'sandy', 'potton', 'ampthill', 'flitwick', 'shefford', 'henlow', 'campton', 'chicksands', 'lower stondon', 'arlesey'])) return wrap(74, '~1h 20m', 'via A421 & M1 / M6', 'Central Beds to Midlands', 5, 'birmingham');
      return wrap(74, '~1h 20m', 'via A421 & M1 / M6', 'Central Beds to West Midlands', 5, 'birmingham');
    }

    if (pair.includes('bristol') || pair.includes('brs')) {
      return wrap(118, '~2h 05m', 'via M1, M25 & M4', 'Central Beds to Southwest', 6, 'bristol');
    }

    if (pair.includes('city airport') || pair.includes('london city') || pair.includes('lcy')) return wrap(56, '~1h 20m', 'via A1(M) & A406', 'Central Beds to London City', 6, 'city');
    if (hasCentralLondon) return wrap(48, '~1h 20m', 'via A1(M) / A1 or M1', 'Central Beds to London (ULEZ / CCZ)', 15, null);
    if (pair.includes('cambridge')) return wrap(24, '~32 min', 'via A603 / A505', 'Central Beds to Cambridge Corridor', 0, null);
    if (pair.includes('oxford')) return wrap(54, '~1h 10m', 'via A421 & A34', 'Central Beds to Oxford Corridor', 0, null);
    if (pair.includes('milton keynes')) return wrap(22, '~28 min', 'via A421 Expressway', 'Central Beds to Milton Keynes', 0, null);
    if (pair.includes('manchester')) return wrap(155, '~2h 45m', 'via M1 & M6', 'Midlands to North West', 7, 'manchester');
    if (pair.includes('edinburgh')) return wrap(360, '~6h 10m', 'via A1(M)', 'Cross-Country UK Express', 8, null);
    if (pair.includes('southampton')) return wrap(104, '~1h 55m', 'via M25 & M3', 'Hampshire Cruise Port', 5, null);

    // Local Central Bedfordshire journeys (Sandy, Biggleswade, Henlow, Campton, Potton, Shefford, Arlesey, Chicksands, Lower Stondon, etc.)
    const pTown = findLocalTownMatch(pickup);
    const dTown = findLocalTownMatch(dropoff);
    if (pTown && dTown) {
      const localMiles = estimateRoadMilesBetweenTowns(pTown, dTown);
      const localMins = Math.max(7, Math.round(localMiles * 2.4 + 3));
      return wrap(localMiles, `~${localMins} min`, 'via Central Beds Local Roads', 'Local Central Beds Taxi', 0, null, true);
    }
    if (isCentralBedsCoreLocation(pickup) && isCentralBedsCoreLocation(dropoff)) {
      return wrap(5, '~15 min', 'via Central Beds Local Roads', 'Local Central Beds Taxi', 0, null, true);
    }

    return wrap(50, '~1h 05m', 'via Scenic UK Motorway', 'Central Bedfordshire Out-of-Area', 0, null);
  }

  // Website fare adjustment: +2.5% applied cleanly once to every quoted fare
  const FARE_MARKUP_MULTIPLIER = 1.025;

  function applyFareMarkup(rawAmount) {
    const rawPence = Math.round(Number(rawAmount || 0) * 100);
    return Math.floor((rawPence * 1025 + 500) / 1000) / 100;
  }

  function formatGbp(amount) {
    return `£${Number(amount || 0).toFixed(2)}`;
  }

  // Executive Class base surcharges (GBP £ before +2.5% fare adjustment):
  // 4 Seater = +£20 (+£20.50), Estate Car = +£20 (+£20.50), 6 Seater = +£20 (+£20.50), 8 Seater = +£30 (+£30.75)
  const EXECUTIVE_SURCHARGE_MAP = {
    exec_sedan: { baseKey: 'sedan', surcharge: 20 },
    exec_estate: { baseKey: 'estate', surcharge: 20 },
    exec_6seater: { baseKey: 'executive', surcharge: 20 },
    exec_mpv: { baseKey: 'mpv', surcharge: 30 }
  };

  function calculateRawVehicleQuote(vehicleKey, pickup, dropoff) {
    const customVeh = state.vehicles && state.vehicles[vehicleKey];
    if (customVeh && customVeh.isCustomAdminVehicle) {
      const baseClassKey = customVeh.baseClassKey || 'sedan';
      const baseQuote = calculateRawVehicleQuote(baseClassKey, pickup, dropoff);
      const classDefaultBase = baseClassKey === 'mpv' ? 170 : baseClassKey === 'executive' ? 145 : baseClassKey === 'estate' ? 125 : 120;
      const customBase = Number(customVeh.configuredBasePrice || classDefaultBase);
      const ratio = classDefaultBase > 0 ? Math.max(0.5, Math.min(3.5, customBase / classDefaultBase)) : 1;
      const execExtra = customVeh.isExecutive ? Number(customVeh.executiveSurcharge || (baseClassKey === 'mpv' ? 30 : 20)) : 0;
      const gross = Math.max(15, Math.round(((baseQuote.total * ratio) + execExtra) / 5) * 5);
      return {
        ...baseQuote,
        vehicleKey,
        basePrice: Math.max(15, gross - (baseQuote.tax || 0)),
        total: gross,
        executiveSurcharge: execExtra
      };
    }

    const execCfg = EXECUTIVE_SURCHARGE_MAP[vehicleKey];
    if (execCfg) {
      const baseQuote = calculateRawVehicleQuote(execCfg.baseKey, pickup, dropoff);
      const gross = baseQuote.total + execCfg.surcharge;
      return {
        ...baseQuote,
        vehicleKey,
        basePrice: baseQuote.basePrice + execCfg.surcharge,
        total: gross,
        executiveSurcharge: execCfg.surcharge
      };
    }

    const profile = VEHICLE_APPLIANCE_PROFILES[vehicleKey] || VEHICLE_APPLIANCE_PROFILES.sedan;
    const metrics = calculateRouteMetrics(pickup, dropoff);
    const rates = state.admin?.rates || {};
    const petrolPrice = Number(rates.petrolPrice) || 1.45;
    const perMileRate = Number(rates.perMileRate) || 2.50;

    // 1. Outbound + 60% positioning fuel allowance estimate
    const litresPerMile = 4.54609 / profile.mpg;
    const fuelCost = Math.max(3, Math.round(litresPerMile * petrolPrice * metrics.miles * 1.60));

    const terminalFee = metrics.terminalFee || 0;
    let preFeeFare;
    let minFare = 45;

    const officialFixedFare =
      metrics.airportKey && (metrics.airportKey === 'manchester' || isCentralBedsCoreLocation(pickup) || isCentralBedsCoreLocation(dropoff))
        ? getOfficialAirportFare(metrics.airportKey, pickup, dropoff, vehicleKey)
        : null;

    if (officialFixedFare !== null) {
      const gross = officialFixedFare;
      const basePrice = Math.max(35, gross - terminalFee);
      return {
        vehicleKey,
        metrics,
        basePrice,
        tax: terminalFee,
        total: gross,
        fuelCost,
        applianceFee: profile.applianceFee,
        mpg: profile.mpg,
        appliances: profile.appliances,
        fuelLabel: profile.fuelLabel
      };
    }

    if (metrics.isLocalTaxi) {
      // Local Central Bedfordshire taxi tariff (fair local minimum £15, scaled cleanly by vehicle class)
      minFare = 15;
      const effectiveMiles = Math.max(4, metrics.miles);
      const distanceTariff = effectiveMiles * perMileRate * profile.classMultiplier;
      preFeeFare = distanceTariff + profile.applianceFee;
    } else if (metrics.airportKey && isCentralBedsCoreLocation(pickup) && rates[metrics.airportKey]) {
      // Fixed airport base rate adjustments on core Central Bedfordshire corridors
      const airportTarget = Number(rates[metrics.airportKey]);
      const baseSedanPreFee = Math.max(30, airportTarget - terminalFee);
      preFeeFare = baseSedanPreFee * profile.classMultiplier + profile.applianceFee;
    } else {
      // Dynamic distance calculation for out-of-area journeys from Central Bedfordshire (@ £2.50/mi base)
      const distanceTariff = metrics.miles * perMileRate * profile.classMultiplier;
      preFeeFare = distanceTariff + profile.applianceFee;
    }

    const gross = Math.max(minFare, Math.round((preFeeFare + terminalFee) / 5) * 5);
    const basePrice = Math.max(minFare === 15 ? 15 : 35, gross - terminalFee);

    return {
      vehicleKey,
      metrics,
      basePrice,
      tax: terminalFee,
      total: gross,
      fuelCost,
      applianceFee: profile.applianceFee,
      mpg: profile.mpg,
      fuelLabel: profile.fuelLabel,
      appliances: profile.appliances
    };
  }

  function calculateVehicleQuote(vehicleKey, pickup, dropoff) {
    const raw = calculateRawVehicleQuote(vehicleKey, pickup, dropoff);
    const total = applyFareMarkup(raw.total);
    const basePrice = Math.max(0, Math.round((total - (raw.tax || 0)) * 100) / 100);
    return {
      ...raw,
      rawTotal: raw.total,
      basePrice,
      total
    };
  }

  // Geographic coordinates for UK Hubs & Airports (paired with CENTRAL_BEDS_LOCAL_TOWNS for Route Map View)
  const UK_OUT_HUBS_GEO = [
    { aliases: ['luton', 'ltn'], name: 'London Luton (LTN)', lat: 51.8763, lng: -0.3717 },
    { aliases: ['stansted', 'stn'], name: 'London Stansted (STN)', lat: 51.8860, lng: 0.2389 },
    { aliases: ['heathrow', 'lhr'], name: 'London Heathrow (LHR)', lat: 51.4700, lng: -0.4543 },
    { aliases: ['gatwick', 'lgw'], name: 'London Gatwick (LGW)', lat: 51.1537, lng: -0.1821 },
    { aliases: ['city airport', 'london city', 'lcy'], name: 'London City (LCY)', lat: 51.5048, lng: 0.0495 },
    { aliases: ['birmingham', 'bhx'], name: 'Birmingham Airport (BHX)', lat: 52.4539, lng: -1.7480 },
    { aliases: ['bristol', 'brs'], name: 'Bristol Airport (BRS)', lat: 51.3827, lng: -2.7191 },
    { aliases: ['london west end', 'mayfair', 'west end', 'central london', 'w1', 'ec1', 'sw1', 'city of london'], name: 'Central London', lat: 51.5074, lng: -0.1278 },
    { aliases: ['cambridge', 'cb1', 'cb4'], name: 'Cambridge', lat: 52.2053, lng: 0.1218 },
    { aliases: ['oxford', 'ox1'], name: 'Oxford', lat: 51.7520, lng: -1.2577 },
    { aliases: ['milton keynes', 'mk9'], name: 'Milton Keynes', lat: 52.0406, lng: -0.7594 },
    { aliases: ['southampton', 'so14'], name: 'Southampton Port', lat: 50.9097, lng: -1.4044 },
    { aliases: ['manchester', 'man'], name: 'Manchester', lat: 53.3588, lng: -2.2727 },
    { aliases: ['edinburgh', 'edi'], name: 'Edinburgh', lat: 55.9508, lng: -3.3615 }
  ];

  function resolveGeoPoint(addressText, isDropoff = false) {
    const t = String(addressText || '').toLowerCase();
    const local = findLocalTownMatch(t);
    if (local) {
      return { lat: local.lat, lng: local.lng, label: local.name.split(',')[0] };
    }
    for (const hub of UK_OUT_HUBS_GEO) {
      if (hub.aliases.some(a => t.includes(a))) {
        return { lat: hub.lat, lng: hub.lng, label: hub.name };
      }
    }
    if (t.includes('london')) {
      return { lat: 51.5074, lng: -0.1278, label: 'London' };
    }
    // Fallback geographic placement: Central Beds base for pickup, regional offset for custom dropoffs
    if (!isDropoff) {
      return { lat: 52.0853, lng: -0.2647, label: (addressText || 'Biggleswade').split(',')[0] };
    }
    return { lat: 51.7500, lng: -0.3500, label: (addressText || 'Destination').split(',')[0] };
  }

  function getRouteSignature(pickup = state.booking.pickup, dropoff = state.booking.dropoff) {
    return `${String(pickup || '').trim().toLowerCase()}|${String(dropoff || '').trim().toLowerCase()}`;
  }

  function isCurrentRouteConfirmed() {
    if (!state.booking.pickup || !state.booking.dropoff) return false;
    return Boolean(
      state.booking.confirmedRouteSignature &&
      state.booking.confirmedRouteSignature === getRouteSignature(state.booking.pickup, state.booking.dropoff)
    );
  }

  function scrollToRouteMap() {
    const mapSection = document.getElementById('fleetRouteMapSection');
    if (mapSection && typeof mapSection.scrollIntoView === 'function') {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function syncRouteConfirmationGateUI() {
    const confirmed = isCurrentRouteConfirmed();
    const listEl = document.getElementById('fleetVehicleSelectList');
    if (listEl && listEl.classList) {
      if (confirmed) listEl.classList.remove('awaiting-map-confirm');
      else listEl.classList.add('awaiting-map-confirm');
    }

    const gateBanner = document.getElementById('fleetStep2GateBanner');
    if (gateBanner) {
      gateBanner.style.display = confirmed ? 'none' : 'flex';
    }

    const statusBadge = document.getElementById('mapViewConfirmStatusBadge');
    if (statusBadge) {
      statusBadge.textContent = confirmed ? '✓ Map Calculation Confirmed' : '⏳ Review Map to Start Ride';
      if (statusBadge.classList) {
        if (confirmed) {
          statusBadge.classList.remove('badge-confirmed');
          statusBadge.classList.add('badge-completed');
        } else {
          statusBadge.classList.remove('badge-completed');
          statusBadge.classList.add('badge-confirmed');
        }
      }
    }

    const confirmBtn = document.getElementById('btnConfirmRouteStartRide');
    if (confirmBtn) {
      if (confirmBtn.classList) {
        if (confirmed) confirmBtn.classList.add('is-confirmed');
        else confirmBtn.classList.remove('is-confirmed');
      }
      confirmBtn.innerHTML = confirmed
        ? '✓ Route Confirmed &mdash; Choose Vehicle &amp; Start Ride &darr;'
        : '✓ Confirm Map &amp; Start Ride &rarr;';
    }

    const helperNote = document.getElementById('mapConfirmHelperNote');
    if (helperNote) {
      helperNote.textContent = confirmed
        ? 'Route confirmed! Select your vehicle below and click Start Ride to dispatch.'
        : 'First check your start-to-end mileage above, then click to choose your car and start the ride.';
    }
  }

  function confirmRouteAndUnlockRide() {
    const pickupIn = document.getElementById('fleetPickupInput');
    const dropoffIn = document.getElementById('fleetDropoffInput');
    const pickup = (pickupIn?.value || state.booking.pickup || '').trim();
    const dropoff = (dropoffIn?.value || state.booking.dropoff || '').trim();

    if (!pickup || !dropoff) {
      showToast('Please set both starting pickup and drop-off locations first.');
      return;
    }

    state.booking.pickup = pickup;
    state.booking.dropoff = dropoff;
    state.booking.confirmedRouteSignature = getRouteSignature(pickup, dropoff);
    syncRouteConfirmationGateUI();

    const metrics = calculateRouteMetrics(pickup, dropoff);
    playNotificationAudio('transmit');
    showToast(`✓ Route confirmed (${metrics.distance} • ${metrics.time}). Choose your vehicle to start the ride!`);

    const step2El = document.getElementById('fleetStep2Section');
    if (step2El && typeof step2El.scrollIntoView === 'function') {
      step2El.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderBookingRouteMapAndCalculation(pickup = state.booking.pickup, dropoff = state.booking.dropoff) {
    const metrics = calculateRouteMetrics(pickup, dropoff);
    const rates = state.admin?.rates || {};
    const perMileRate = Number(rates.perMileRate) || 2.50;

    const sedanQ = calculateVehicleQuote('sedan', pickup, dropoff);
    const execQ = calculateVehicleQuote('executive', pickup, dropoff);
    const estateQ = calculateVehicleQuote('estate', pickup, dropoff);
    const mpvQ = calculateVehicleQuote('mpv', pickup, dropoff);

    const pShort = (pickup || 'Starting Point').split(',')[0].trim();
    const dShort = (dropoff || 'Drop Location').split(',')[0].split('(')[0].trim();

    // Update Hero Preview Pill
    const hRoute = document.getElementById('heroPreviewRouteLabel');
    const hCalc = document.getElementById('heroPreviewCalcText');
    const hFare = document.getElementById('heroPreviewFareBadge');
    if (hRoute) hRoute.textContent = `${pShort} → ${dShort}`;
    if (hCalc) {
      hCalc.textContent = metrics.isLocalTaxi
        ? `${metrics.distance} • ${metrics.time} • Local Tariff (£${perMileRate.toFixed(2)}/mi, min £15.38)`
        : `${metrics.distance} × £${perMileRate.toFixed(2)}/mi • ${metrics.time} • View Map Before Start`;
    }
    if (hFare) hFare.textContent = `From ${formatGbp(sedanQ.total)}`;

    // Update Map Calculation Breakdown Panel
    const elPickup = document.getElementById('mapCalcPickup');
    const elDropoff = document.getElementById('mapCalcDropoff');
    const elMiles = document.getElementById('mapCalcMiles');
    const elRate = document.getElementById('mapCalcRate');
    const elFormula = document.getElementById('mapCalcFormula');
    const elFeesLabel = document.getElementById('mapCalcFeesLabel');
    const elFees = document.getElementById('mapCalcFees');
    const elTotal = document.getElementById('mapCalcTotal');
    const elSummary = document.getElementById('mapCalcClassSummary');
    const elCorridor = document.getElementById('mapViewCorridorPill');
    const elTaxLabel = document.getElementById('sidebarTaxLabel');

    const rawDistanceTotal = (metrics.miles * perMileRate).toFixed(2);
    if (elPickup) elPickup.textContent = pickup || 'Central Bedfordshire';
    if (elDropoff) elDropoff.textContent = dropoff || 'UK Destination';
    if (elMiles) elMiles.textContent = `${metrics.miles} miles (${metrics.time})`;
    if (elRate) elRate.textContent = `£${perMileRate.toFixed(2)} / mile`;
    if (elFormula) {
      if (metrics.isLocalTaxi && metrics.miles * perMileRate < 15) {
        elFormula.textContent = `${metrics.miles} mi × £${perMileRate.toFixed(2)}/mi = £${rawDistanceTotal} (Local min £15.38)`;
      } else if (metrics.airportKey && isCentralBedsCoreLocation(pickup) && rates[metrics.airportKey]) {
        elFormula.textContent = `${metrics.miles} mi @ £${perMileRate.toFixed(2)}/mi (Corridor Fixed Rate)`;
      } else {
        elFormula.textContent = `${metrics.miles} mi × £${perMileRate.toFixed(2)}/mi = £${rawDistanceTotal}`;
      }
    }
    if (elFeesLabel) {
      elFeesLabel.textContent = metrics.isLocalTaxi ? 'Local Surcharges' : 'Airport Drop-Off / Zone Tolls';
    }
    if (elFees) {
      elFees.textContent = metrics.terminalFee > 0 ? `£${metrics.terminalFee.toFixed(2)}` : '£0.00 (None)';
    }
    if (elTaxLabel) {
      elTaxLabel.textContent = metrics.isLocalTaxi ? 'Local Surcharges / Tolls' : 'Airport Drop-Off / Zone Tolls';
    }
    if (elTotal) elTotal.textContent = formatGbp(sedanQ.total);
    if (elSummary) {
      elSummary.textContent = `Estate ${formatGbp(estateQ.total)} • 6-Seater ${formatGbp(execQ.total)} • 8-Seater ${formatGbp(mpvQ.total)}`;
    }
    if (elCorridor) elCorridor.textContent = `${metrics.route} (${metrics.regionLabel})`;

    // Project Start & Drop Points geographically into 800x380 SVG Map
    const startGeo = resolveGeoPoint(pickup, false);
    const endGeo = resolveGeoPoint(dropoff, true);

    const cosLat = Math.cos(((startGeo.lat + endGeo.lat) / 2) * (Math.PI / 180));
    const minLatSpan = 0.08;
    const minLngSpan = 0.14;
    const rawLatSpan = Math.abs(startGeo.lat - endGeo.lat);
    const rawLngSpan = Math.abs(startGeo.lng - endGeo.lng) * cosLat;
    const baseSpan = Math.max(rawLatSpan, rawLngSpan, minLatSpan);
    const padSpan = baseSpan * 0.42;

    const midLat = (startGeo.lat + endGeo.lat) / 2;
    const midLng = (startGeo.lng + endGeo.lng) / 2;

    // SVG drawable area x: [95..705] (w=610), y: [65..315] (h=250)
    const spanY = Math.max(rawLatSpan, minLatSpan) + padSpan;
    const spanX = Math.max(rawLngSpan / cosLat, minLngSpan) + padSpan / cosLat;
    const scaleFactor = Math.min(580 / (spanX * cosLat), 235 / spanY);

    const project = (lat, lng) => ({
      x: Math.round(400 + (lng - midLng) * cosLat * scaleFactor),
      y: Math.round(190 - (lat - midLat) * scaleFactor)
    });

    const pStart = project(startGeo.lat, startGeo.lng);
    const pEnd = project(endGeo.lat, endGeo.lng);

    // Ensure non-overlapping pins when same town entered
    if (Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y) < 90) {
      pStart.x = 290; pStart.y = 215;
      pEnd.x = 510; pEnd.y = 165;
    }

    // Bezier midpoint arc offset perpendicular to segment
    const dx = pEnd.x - pStart.x;
    const dy = pEnd.y - pStart.y;
    const mx = (pStart.x + pEnd.x) / 2;
    const my = (pStart.y + pEnd.y) / 2;
    const ctrlX = Math.round(mx - dy * 0.18);
    const ctrlY = Math.round(my + dx * 0.14 - 22);
    const arcMidX = Math.round(0.25 * pStart.x + 0.5 * ctrlX + 0.25 * pEnd.x);
    const arcMidY = Math.round(0.25 * pStart.y + 0.5 * ctrlY + 0.25 * pEnd.y);

    // Collect context landmarks visible inside SVG frame
    const allRefs = [
      ...CENTRAL_BEDS_LOCAL_TOWNS.map(t => ({ name: t.name.split(',')[0], lat: t.lat, lng: t.lng, kind: 'town' })),
      ...UK_OUT_HUBS_GEO.map(h => ({ name: h.name, lat: h.lat, lng: h.lng, kind: 'hub' }))
    ];
    const visibleLandmarks = allRefs
      .map(item => ({ ...item, ...project(item.lat, item.lng) }))
      .filter(pt =>
        pt.x > 45 && pt.x < 755 && pt.y > 40 && pt.y < 345 &&
        Math.hypot(pt.x - pStart.x, pt.y - pStart.y) > 42 &&
        Math.hypot(pt.x - pEnd.x, pt.y - pEnd.y) > 42
      )
      .slice(0, 10);

    const landmarksMarkup = visibleLandmarks.map(pt => `
      <g transform="translate(${pt.x}, ${pt.y})" opacity="0.72">
        <circle r="${pt.kind === 'hub' ? 4.5 : 3.2}" fill="${pt.kind === 'hub' ? '#475569' : '#64748b'}" stroke="#ffffff" stroke-width="1.5" />
        <text x="0" y="14" font-size="9.5" font-weight="600" fill="#475569" text-anchor="middle">${escapeHtml(pt.name)}</text>
      </g>
    `).join('');

    const midBadgeText = `${metrics.miles} mi • £${perMileRate.toFixed(2)}/mi • ${metrics.time}`;
    const midBadgeW = Math.max(150, midBadgeText.length * 6.8);
    const startLabelSafe = escapeHtml(pShort.length > 22 ? `${pShort.slice(0, 22)}...` : pShort);
    const endLabelSafe = escapeHtml(dShort.length > 22 ? `${dShort.slice(0, 22)}...` : dShort);

    const mapLayer = document.getElementById('bookingRouteMapDynamicLayer');
    if (mapLayer) {
      mapLayer.innerHTML = `
        <!-- Geographic Grid & Highways -->
        <g stroke="#e2e8f0" stroke-width="1" opacity="0.85">
          <line x1="0" y1="95" x2="800" y2="95" />
          <line x1="0" y1="190" x2="800" y2="190" />
          <line x1="0" y1="285" x2="800" y2="285" />
          <line x1="200" y1="0" x2="200" y2="380" />
          <line x1="400" y1="0" x2="400" y2="380" />
          <line x1="600" y1="0" x2="600" y2="380" />
        </g>
        <!-- Stylized Regional Road Network -->
        <path d="M -20,${Math.max(40, Math.min(340, pStart.y + 40))} Q 380,${Math.max(50, my)} 820,${Math.max(40, Math.min(340, pEnd.y - 30))}" fill="none" stroke="#fde68a" stroke-width="7" opacity="0.55" stroke-linecap="round" />
        <path d="M ${Math.max(60, pStart.x - 140)},-10 Q ${mx},${my} ${Math.min(740, pEnd.x + 140)},390" fill="none" stroke="#dbeafe" stroke-width="6" opacity="0.7" stroke-linecap="round" />

        ${landmarksMarkup}

        <!-- Base Route Shadow Track -->
        <path d="M ${pStart.x},${pStart.y} Q ${ctrlX},${ctrlY} ${pEnd.x},${pEnd.y}" fill="none" stroke="#cbd5e1" stroke-width="9" stroke-linecap="round" />
        <!-- Animated Primary Gradient Route -->
        <path d="M ${pStart.x},${pStart.y} Q ${ctrlX},${ctrlY} ${pEnd.x},${pEnd.y}" fill="none" stroke="url(#bookingRouteGrad)" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 5" class="anim-route-dash" />

        <!-- Midpoint Distance & Per-Mile Pill -->
        <g transform="translate(${arcMidX}, ${arcMidY})" filter="url(#mapPinShadow)">
          <rect x="${-midBadgeW / 2}" y="-14" width="${midBadgeW}" height="28" rx="14" fill="#0b132b" stroke="#deb13b" stroke-width="1.6" />
          <text x="0" y="1" fill="#fde68a" font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="central">${escapeHtml(midBadgeText)}</text>
        </g>

        <!-- Starting Point Beacon (Pickup) -->
        <g transform="translate(${pStart.x}, ${pStart.y})" filter="url(#mapPinShadow)">
          <circle r="22" fill="#10b981" opacity="0.22" class="passenger-radar-wave" />
          <circle r="11" fill="#10b981" stroke="#ffffff" stroke-width="3" />
          <text x="0" y="-20" fill="#065f46" font-size="11.5" font-weight="800" text-anchor="middle">📍 ${startLabelSafe}</text>
        </g>

        <!-- Drop Location Pin (Ending Point) -->
        <g transform="translate(${pEnd.x}, ${pEnd.y})" filter="url(#mapPinShadow)">
          <circle r="22" fill="#ef4444" opacity="0.22" class="passenger-radar-wave" />
          <circle r="11" fill="#ef4444" stroke="#ffffff" stroke-width="3" />
          <text x="0" y="-20" fill="#991b1b" font-size="11.5" font-weight="800" text-anchor="middle">🏁 ${endLabelSafe}</text>
        </g>
      `;
    }

    // Update scale pill
    const scaleLabel = document.getElementById('mapViewScaleLabel');
    if (scaleLabel) {
      scaleLabel.textContent = metrics.miles <= 15
        ? `📏 Local Central Beds View (${metrics.miles} mi)`
        : metrics.miles <= 90
        ? `📏 Regional Home Counties View (${metrics.miles} mi)`
        : `📏 UK Long-Distance View (${metrics.miles} mi)`;
    }

    // Render Mini Sidebar Route SVG
    const miniSvg = document.getElementById('sidebarMiniRouteSvg');
    if (miniSvg) {
      miniSvg.innerHTML = `
        <path d="M 32,48 Q 160,12 288,48" fill="none" stroke="#93c5fd" stroke-width="3.5" stroke-dasharray="6 4" stroke-linecap="round" />
        <circle cx="32" cy="48" r="6" fill="#10b981" stroke="#ffffff" stroke-width="2" />
        <circle cx="288" cy="48" r="6" fill="#ef4444" stroke="#ffffff" stroke-width="2" />
      `;
    }

    syncRouteConfirmationGateUI();
  }

  function recalculateDynamicFares(pickup = state.booking.pickup, dropoff = state.booking.dropoff) {
    const cardIds = {
      sedan: { price: 'cardSedanPrice', meta: 'cardSedanFuelMeta' },
      executive: { price: 'cardExecutivePrice', meta: 'cardExecutiveFuelMeta' },
      estate: { price: 'cardEstatePrice', meta: 'cardEstateFuelMeta' },
      mpv: { price: 'cardMpvPrice', meta: 'cardMpvFuelMeta' },
      exec_sedan: { price: 'cardExecSedanPrice', meta: null },
      exec_estate: { price: 'cardExecEstatePrice', meta: null },
      exec_6seater: { price: 'cardExec6SeaterPrice', meta: null },
      exec_mpv: { price: 'cardExecMpvPrice', meta: null }
    };

    Object.keys(state.vehicles).forEach(key => {
      const quote = calculateVehicleQuote(key, pickup, dropoff);
      const target = state.vehicles[key];
      target.basePrice = quote.basePrice;
      target.tax = quote.tax;
      target.total = quote.total;
      target.fuelCost = quote.fuelCost;
      target.applianceFee = quote.applianceFee;
      target.mpg = quote.mpg;
      target.fuelLabel = quote.fuelLabel;
      target.appliances = quote.appliances;
      target.miles = quote.metrics.miles;
      target.regionLabel = quote.metrics.regionLabel;

      const dom = cardIds[key];
      if (dom) {
        const priceEl = document.getElementById(dom.price);
        if (priceEl) priceEl.textContent = formatGbp(quote.total);
        const metaEl = document.getElementById(dom.meta);
        if (metaEl) {
          const feeTxt = quote.tax > 0 ? ` • £${quote.tax} Terminal/Zone` : '';
          metaEl.textContent = `⛽ ${quote.mpg} MPG (~£${quote.fuelCost} petrol)${quote.applianceFee > 0 ? ` • £${quote.applianceFee} Equip.` : ''}${feeTxt}`;
        }
      } else if (String(key).startsWith('custom_veh_')) {
        const customPriceEl = document.getElementById(`cardCustomPrice_${key}`);
        if (customPriceEl) customPriceEl.textContent = formatGbp(quote.total);
      }
    });

    updateSummarySidebar();
    updateBookingModeAndCallUI();
    renderBookingRouteMapAndCalculation(pickup, dropoff);
  }

  // 2. Sync Fleet Route Inputs with Application State
  function syncFleetRouteInputs() {
    const pickupIn = document.getElementById('fleetPickupInput');
    const dropoffIn = document.getElementById('fleetDropoffInput');
    const dateIn = document.getElementById('fleetDateInput');
    const timeIn = document.getElementById('fleetTimeInput');
    const passIn = document.getElementById('fleetPassengersInput');

    if (pickupIn) pickupIn.value = state.booking.pickup || 'Biggleswade, Central Bedfordshire, SG18';
    if (dropoffIn) dropoffIn.value = state.booking.dropoff || 'London Heathrow Terminal 5';
    if (dateIn) dateIn.value = state.booking.date || new Date().toISOString().split('T')[0];
    if (timeIn) timeIn.value = state.booking.time || '04:30';
    if (passIn) passIn.value = state.booking.passengers || '2 Passengers';

    onFleetRouteInputChanged();
  }

  // 3. Location Helper Shortcuts & Clear Buttons
  function setFleetPickupLocation(location) {
    const input = document.getElementById('fleetPickupInput');
    if (input) {
      input.value = location;
      input.classList.remove('field-error-glow');
      closeAllRouteSuggestions();
      onFleetRouteInputChanged();
      showToast(`Pickup set to ${location.split(',')[0]}`);
    }
  }

  function setFleetDropoffAirport(airportName) {
    const input = document.getElementById('fleetDropoffInput');
    if (input) {
      input.value = airportName;
      input.classList.remove('field-error-glow');
      closeAllRouteSuggestions();
      onFleetRouteInputChanged();
      showToast(`Destination set to ${airportName.split('(')[0].trim()}`);
    }
  }

  function swapFleetRouteLocations() {
    const p = document.getElementById('fleetPickupInput');
    const d = document.getElementById('fleetDropoffInput');
    if (!p || !d) return;
    const temp = p.value;
    p.value = d.value;
    d.value = temp;
    p.classList.remove('field-error-glow');
    d.classList.remove('field-error-glow');
    closeAllRouteSuggestions();
    onFleetRouteInputChanged();
    showToast('Swapped pickup & drop-off locations.');
  }

  function clearFleetInput(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
      input.value = '';
      input.focus();
      onFleetRouteInputChanged();
      if (inputId === 'fleetPickupInput') openRouteSuggestions('pickup');
      if (inputId === 'fleetDropoffInput') openRouteSuggestions('dropoff');
    }
  }

  // 4. Interactive Route Suggestions Dropdowns
  function openRouteSuggestions(type) {
    const pickupDrop = document.getElementById('fleetPickupSuggestions');
    const dropoffDrop = document.getElementById('fleetDropoffSuggestions');

    if (type === 'pickup') {
      if (dropoffDrop) dropoffDrop.style.display = 'none';
      if (!pickupDrop) return;
      const currentVal = (document.getElementById('fleetPickupInput')?.value || '').toLowerCase();
      const listEl = document.getElementById('fleetPickupSuggestionsList');
      if (listEl) {
        const matches = POPULAR_PICKUPS.filter(item => !currentVal || item.name.toLowerCase().includes(currentVal) || item.tag.toLowerCase().includes(currentVal));
        const itemsToRender = matches.length ? matches : POPULAR_PICKUPS;
        listEl.innerHTML = itemsToRender.map(item => `
          <div class="suggestion-item" onclick="App.selectRouteSuggestion('pickup', '${item.name.replace(/'/g, "\\'")}')">
            <div class="item-main">
              <span>${item.icon}</span>
              <div>
                <div>${item.name}</div>
                <div class="item-sub">Central Bedfordshire &amp; Surrounds</div>
              </div>
            </div>
            <span class="item-tag">${item.tag}</span>
          </div>
        `).join('');
      }
      pickupDrop.style.display = 'block';
    } else if (type === 'dropoff') {
      if (pickupDrop) pickupDrop.style.display = 'none';
      if (!dropoffDrop) return;
      const currentVal = (document.getElementById('fleetDropoffInput')?.value || '').toLowerCase();
      const listEl = document.getElementById('fleetDropoffSuggestionsList');
      if (listEl) {
        const matches = POPULAR_DROPOFFS.filter(item => !currentVal || item.name.toLowerCase().includes(currentVal) || item.tag.toLowerCase().includes(currentVal));
        const itemsToRender = matches.length ? matches : POPULAR_DROPOFFS;
        listEl.innerHTML = itemsToRender.map(item => `
          <div class="suggestion-item" onclick="App.selectRouteSuggestion('dropoff', '${item.name.replace(/'/g, "\\'")}')">
            <div class="item-main">
              <span>${item.icon}</span>
              <div>
                <div>${item.name}</div>
                <div class="item-sub">${item.isLocal ? 'Local Central Beds Taxi • Call Option Available' : 'Fixed Airport / UK Chauffeur Rate'}</div>
              </div>
            </div>
            <span class="item-tag">${item.tag}</span>
          </div>
        `).join('');
      }
      dropoffDrop.style.display = 'block';
    }
  }

  function selectRouteSuggestion(type, value) {
    if (type === 'pickup') {
      setFleetPickupLocation(value);
    } else {
      setFleetDropoffAirport(value);
    }
    closeAllRouteSuggestions();
  }

  function closeAllRouteSuggestions() {
    const pickupDrop = document.getElementById('fleetPickupSuggestions');
    const dropoffDrop = document.getElementById('fleetDropoffSuggestions');
    if (pickupDrop) pickupDrop.style.display = 'none';
    if (dropoffDrop) dropoffDrop.style.display = 'none';
  }

  // Document Click Listener to Close Suggestions
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#pickupInputGroup') && !e.target.closest('#dropoffInputGroup')) {
        closeAllRouteSuggestions();
      }
    });
  }

  function onFleetRouteInputChanged() {
    const pickupIn = document.getElementById('fleetPickupInput');
    const dropoffIn = document.getElementById('fleetDropoffInput');
    const pickup = pickupIn?.value.trim() || '';
    const dropoff = dropoffIn?.value.trim() || '';
    const date = document.getElementById('fleetDateInput')?.value;
    const time = document.getElementById('fleetTimeInput')?.value;
    const passengers = document.getElementById('fleetPassengersInput')?.value;

    if (pickup) {
      state.booking.pickup = pickup;
      pickupIn?.classList.remove('field-error-glow');
    }
    if (dropoff) {
      state.booking.dropoff = dropoff;
      dropoffIn?.classList.remove('field-error-glow');
    }
    if (date) state.booking.date = date;
    if (time) state.booking.time = time;
    if (passengers) state.booking.passengers = passengers;

    // Calculate dynamic route metrics
    const metrics = calculateRouteMetrics(state.booking.pickup, state.booking.dropoff);

    if (metrics.isLocalTaxi) {
      state.booking.bookingType = 'local';
    } else if (isOutOfAreaOrAirportLocation(state.booking.dropoff) || isOutOfAreaOrAirportLocation(state.booking.pickup)) {
      state.booking.bookingType = 'airport';
    }

    const pShort = (state.booking.pickup || 'Pickup').split(',')[0];
    const dShort = (state.booking.dropoff || 'Drop-off').split(',')[0].split('(')[0].trim();

    // Update estimated route text in route card
    const estBox = document.getElementById('fleetRouteEstText');
    const subBox = document.getElementById('fleetRouteSubText');
    const fdaRoute = document.getElementById('fdaRouteSummary');

    if (estBox) {
      estBox.textContent = `Route: ${pShort} → ${dShort} (${metrics.distance} • ${metrics.time})`;
    }
    if (subBox) {
      subBox.textContent = metrics.isLocalTaxi
        ? `${metrics.regionLabel} ${metrics.route} • Direct phone call option (01767 601-601 / 01462 677-677) or book online`
        : `${metrics.regionLabel} ${metrics.route} • Fixed fuel & appliance adjusted quote`;
    }
    if (fdaRoute) {
      fdaRoute.textContent = `${state.booking.pickup} → ${state.booking.dropoff}`;
    }

    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
  }

  // 5. Passenger requests Chauffeur -> Dispatches Notification to Drivers!
  function requestFleetChauffeur(vehicleKey, e) {
    if (e) e.stopPropagation();

    const pickupIn = document.getElementById('fleetPickupInput');
    const dropoffIn = document.getElementById('fleetDropoffInput');
    const pickup = pickupIn?.value.trim() || state.booking.pickup;
    const dropoff = dropoffIn?.value.trim() || state.booking.dropoff;
    const date = document.getElementById('fleetDateInput')?.value || state.booking.date;
    const time = document.getElementById('fleetTimeInput')?.value || state.booking.time;
    const passengers = document.getElementById('fleetPassengersInput')?.value || state.booking.passengers;

    if (!pickup) {
      showToast('Please enter your pickup location first.');
      if (pickupIn) {
        pickupIn.classList.add('field-error-glow');
        pickupIn.focus();
      }
      return;
    }
    if (!dropoff) {
      showToast('Please enter your drop-off destination first.');
      if (dropoffIn) {
        dropoffIn.classList.add('field-error-glow');
        dropoffIn.focus();
      }
      return;
    }

    if (vehicleKey) {
      selectVehicle(vehicleKey);
    }

    state.booking.pickup = pickup;
    state.booking.dropoff = dropoff;
    state.booking.date = date;
    state.booking.time = time;
    state.booking.passengers = passengers;

    if (!isCurrentRouteConfirmed()) {
      syncRouteConfirmationGateUI();
      scrollToRouteMap();
      showToast('🗺️ Please review the start-to-end per-mile map calculation above and click "Confirm Map & Start Ride" first.');
      return;
    }

    state.booking.dispatchStatus = 'confirmed_vehicle';
    state.booking.assignedDriver = 'To Be Assigned by Booking Desk';

    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.sedan;
    updateSummarySidebar();
    state.booking.nextStep = 'passenger-details';

    // Proceed directly to Passenger Details (or Sign In first if logged out) — no finding-driver delay;
    // once payment completes, the booking confirmation email is sent directly to booking@josruralcar.com.
    if (!state.currentUser || !state.currentUser.isLoggedIn) {
      showToast(`${v.name} selected (${formatGbp(v.total)}). Sign in or continue as guest to complete your booking.`);
      navigateTo('signin');
    } else {
      showToast(`${v.name} selected (${formatGbp(v.total)}). Complete passenger details & payment to confirm.`);
      navigateTo('passenger-details');
    }
  }

  function confirmVehicleSelection(vehicleKey, e) {
    requestFleetChauffeur(vehicleKey, e);
  }

  function selectVehicleAndProceed(vehicleKey) {
    selectVehicle(vehicleKey);
    navigateTo('select-vehicle');
  }

  // Legacy compatibility helpers (finding-driver modal replaced by direct post-payment booking email)
  function acceptDriverDispatch(driverName = 'Booking Desk') {
    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.sedan;
    state.booking.dispatchStatus = 'confirmed_vehicle';
    state.booking.assignedDriver = `${driverName} (${v.name || '4 Seater'})`;
    const didBox = document.getElementById('driverIncomingDispatchBox');
    if (didBox) didBox.style.display = 'none';
    updateSummarySidebar();
    proceedAfterDriverAcceptance();
  }

  function proceedAfterDriverAcceptance() {
    state.booking.nextStep = 'passenger-details';
    if (!state.currentUser || !state.currentUser.isLoggedIn) {
      navigateTo('signin');
    } else {
      navigateTo('passenger-details');
    }
  }

  function cancelFleetDriverDispatch() {
    state.booking.dispatchStatus = 'cancelled';
  }

  function dismissDriverNotification() {}

  function updateAllocatedChauffeurUI() {
    const driver = state.booking.driverDetails || {
      name: 'Assigned Driver',
      rating: '4.98 ★ (520+ Transfers)',
      vehicle: '4 Seater',
      reg: 'JosRuralCars'
    };

    const passDriverName = document.getElementById('passAllocatedDriverName');
    const passDriverVeh = document.getElementById('passAllocatedVehicle');
    const passDriverReg = document.getElementById('passAllocatedReg');
    const passRating = document.getElementById('passAllocatedRating');
    const sDriverName = document.getElementById('sidebarDriverName');

    if (passDriverName) passDriverName.textContent = driver.name;
    if (passDriverVeh) passDriverVeh.textContent = driver.vehicle;
    if (passDriverReg) passDriverReg.textContent = driver.reg;
    if (passRating) passRating.textContent = driver.rating;
    if (sDriverName) sDriverName.textContent = driver.name;
  }

  // Update Summary Sidebars across all views
  function updateSummarySidebar() {
    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.executive;
    const metrics = calculateRouteMetrics(state.booking.pickup, state.booking.dropoff);
    const dateDisplay = formatDateDisplay(state.booking.date);
    const timeDisplay = state.booking.time || '04:30 AM';

    // Vehicle Select View Sidebar
    const sPickup = document.getElementById('sidebarPickup');
    const sDropoff = document.getElementById('sidebarDropoff');
    const sDate = document.getElementById('sidebarDate');
    const sTime = document.getElementById('sidebarTime');
    const sRouteBadge = document.getElementById('sidebarRouteBadgeText');
    const sTotal = document.getElementById('sidebarTotal');

    if (sPickup) sPickup.textContent = state.booking.pickup;
    if (sDropoff) sDropoff.textContent = state.booking.dropoff;
    if (sDate) sDate.textContent = dateDisplay;
    if (sTime) sTime.textContent = timeDisplay;
    if (sRouteBadge) sRouteBadge.textContent = `🚗 Est. ${metrics.time} (${metrics.miles} mi • ${metrics.regionLabel})`;
    if (sTotal) sTotal.textContent = `£${v.total.toFixed(2)}`;

    // Passenger Details View Sidebar
    const pPickup = document.getElementById('passSidebarPickup');
    const pDropoff = document.getElementById('passSidebarDropoff');
    const pDateTime = document.getElementById('passSidebarDateTime');
    const pTotal = document.getElementById('passTotalPrice');
    const pVehImg = document.getElementById('passVehicleImg');
    const pVehName = document.getElementById('passVehicleName');

    if (pPickup) pPickup.textContent = state.booking.pickup;
    if (pDropoff) pDropoff.textContent = state.booking.dropoff;
    if (pDateTime) pDateTime.textContent = `${dateDisplay}, ${timeDisplay}`;
    if (pTotal) pTotal.textContent = `£${v.total.toFixed(2)}`;
    if (pVehImg) pVehImg.src = v.img;
    if (pVehName) pVehName.textContent = v.name;

    // Payment Review View
    const revPickup = document.getElementById('revPickup');
    const revDropoff = document.getElementById('revDropoff');
    const revDateTime = document.getElementById('revDateTime');
    const revPassengers = document.getElementById('revPassengers');
    const revCarImg = document.getElementById('revCarImg');
    const revCarName = document.getElementById('revCarName');
    const finalFare = document.getElementById('finalVehicleFare');
    const finalTotal = document.getElementById('finalTotalFare');
    const btnPayText = document.getElementById('btnPayText');

    if (revPickup) revPickup.textContent = state.booking.pickup;
    if (revDropoff) revDropoff.textContent = state.booking.dropoff;
    if (revDateTime) revDateTime.textContent = `${dateDisplay}, ${timeDisplay}`;
    if (revPassengers) revPassengers.textContent = state.booking.passengers;
    if (revCarImg) revCarImg.src = v.img;
    if (revCarName) revCarName.textContent = v.name;
    if (finalFare) finalFare.textContent = `£${v.total.toFixed(2)}`;
    if (finalTotal) finalTotal.textContent = `£${v.total.toFixed(2)}`;
    const activeGwLabel = state.paymentGateway === 'stripe' ? 'Stripe' : 'SumUp';
    if (btnPayText) btnPayText.textContent = `Pay £${v.total.toFixed(2)} Securely with ${activeGwLabel}`;

    const passNameEl = document.getElementById('stripePaySummaryName');
    const passEmailEl = document.getElementById('stripePaySummaryEmail');
    const routeEl = document.getElementById('stripePaySummaryRoute');
    const vehEl = document.getElementById('stripePaySummaryVehicle');
    const resolvedName = state.booking.passenger.fullName || (state.currentUser && state.currentUser.name) || 'Passenger';
    const resolvedEmail = state.booking.passenger.email || (state.currentUser && state.currentUser.email) || 'guest@josruralcars.co.uk';
    if (passNameEl) passNameEl.textContent = resolvedName;
    if (passEmailEl) passEmailEl.textContent = resolvedEmail;
    if (routeEl) routeEl.textContent = `${state.booking.pickup} → ${state.booking.dropoff}`;
    if (vehEl) vehEl.textContent = `${v.name} (${v.model})`;
  }

  // Toggle Special Request Chips
  function toggleRequestChip(btn) {
    btn.classList.toggle('active');
    const req = btn.getAttribute('data-req');
    const idx = state.booking.passenger.requests.indexOf(req);
    if (idx > -1) {
      state.booking.passenger.requests.splice(idx, 1);
    } else {
      state.booking.passenger.requests.push(req);
    }
  }

  // Handle Passenger Details Submit
  function handlePassengerSubmit(e) {
    e.preventDefault();
    const fullName = document.getElementById('passFullName').value.trim();
    const email = document.getElementById('passEmail').value.trim();
    const phone = document.getElementById('passPhone').value.trim();
    const flightNum = document.getElementById('passFlightNum').value.trim();
    const notes = document.getElementById('passNotes').value.trim();

    state.booking.passenger.fullName = fullName;
    state.booking.passenger.email = email;
    state.booking.passenger.phone = phone;
    state.booking.passenger.flightNum = flightNum;
    state.booking.passenger.notes = notes;

    // Update review view values
    const revPassName = document.getElementById('revPassName');
    const revPassEmail = document.getElementById('revPassEmail');
    const revPassPhone = document.getElementById('revPassPhone');

    if (revPassName) revPassName.textContent = fullName;
    if (revPassEmail) revPassEmail.textContent = email;
    if (revPassPhone) revPassPhone.textContent = `+44 ${phone}`;

    showToast('Passenger details saved. Review & complete payment.');
    navigateTo('payment');
  }

  // Supabase Connection Status Badge Helper
  function updateSupabaseStatusBadge(isConnected, message) {
    const badge = document.getElementById('supabaseStatus');
    if (!badge) return;
    if (isConnected) {
      badge.classList.remove('error');
      badge.classList.add('connected');
      badge.title = 'Database Connected (Live Data Sync Active)';
      badge.innerHTML = `<span class="db-dot"></span><span class="db-text">Connected</span>`;
    } else {
      badge.classList.remove('connected');
      badge.classList.add('error');
      badge.title = `Database Offline: ${message || 'Check connection'}`;
      badge.innerHTML = `<span class="db-dot"></span><span class="db-text">Offline</span>`;
    }
  }

  // Update Dashboard Auth Gate Visibility
  function updateDashboardUI() {
    const authGate = document.getElementById('dashAuthGate');
    const authContent = document.getElementById('dashAuthContent');
    const u = state.currentUser;
    const isLoggedIn = u && u.isLoggedIn !== false;

    if (!isLoggedIn) {
      if (authGate) authGate.classList.remove('d-none');
      if (authContent) authContent.classList.add('d-none');
    } else {
      if (authGate) authGate.classList.add('d-none');
      if (authContent) authContent.classList.remove('d-none');
    }
  }

  // Load Bookings into Customer Dashboard
  async function loadDashboardFromSupabase() {
    updateDashboardUI();
    const tableBody = document.getElementById('dashTableBody');
    if (!tableBody) return;

    const u = state.currentUser;
    const isLoggedIn = u && u.isLoggedIn !== false;
    if (!isLoggedIn) return;

    try {
      let bookings = isAuthorizedAdminSession()
        ? await fetchBookings()
        : await fetchUserBookings(u.email, u.phone);
      if (!Array.isArray(bookings)) bookings = [];

      // Add ongoing recorded ride if present
      const ongoing = getOngoingRide();
      const rawOngoingRef = ongoing ? String(ongoing.ref || ongoing.tripRef || ongoing.bookingRef || '').trim() : '';
      if (ongoing && rawOngoingRef && !bookings.some(b => b.ref === rawOngoingRef || b.ref === '#' + rawOngoingRef)) {
        bookings.unshift({
          ref: rawOngoingRef.startsWith('#') ? rawOngoingRef : '#' + rawOngoingRef,
          pickup: ongoing.pickup || ongoing.pickupAddress,
          dropoff: ongoing.dropoff || ongoing.dropoffAddress,
          date: ongoing.date || new Date().toISOString().split('T')[0],
          time: ongoing.time || '04:30',
          passengers: ongoing.passengers || 2,
          vehicle: ongoing.vehicle || ongoing.vehicleName || '4 Seater',
          amount: Number(ongoing.amount || ongoing.fare) || 0,
          status: ongoing.status === 'dropped_off' ? 'Completed' : 'Confirmed',
          payment_status: 'Paid',
          assigned_driver: ongoing.driverName || 'To Be Assigned by Booking Desk',
          flight_number: ongoing.flight_number || ongoing.flightNumber || ''
        });
      }

      state.bookingsCache = bookings;

      if (bookings.length === 0) {
        tableBody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center" style="padding: 36px 16px;">
              <div style="display: flex; flex-direction: column; align-items: center; gap: 10px; color: var(--color-text-muted);">
                <span style="font-size: 1.8rem;">🚕</span>
                <strong>No journeys booked yet</strong>
                <p style="font-size: 0.86rem; margin: 0;">Your confirmed airport transfers and local rides will appear here live.</p>
                <button type="button" class="btn btn-navy btn-sm" onclick="App.navigateTo('select-vehicle')">Book Your First Journey</button>
              </div>
            </td>
          </tr>
        `;
      } else {
        tableBody.innerHTML = bookings.map(b => {
          const vName = b.vehicle || '4 Seater';
          const ref = b.ref && b.ref.startsWith('#') ? b.ref : `#${b.ref || 'JR-BOOK'}`;
          const rawRef = ref.replace('#', '');
          const statusClass = (b.status || 'confirmed').toLowerCase();
          const pickupEscaped = (b.pickup || '').replace(/'/g, "\\'");
          const dropoffEscaped = (b.dropoff || '').replace(/'/g, "\\'");
          const vehicleEscaped = vName.replace(/'/g, "\\'");
          const dateDisplay = formatDateDisplay(b.date);
          const timeDisplay = (b.time || '').replace(/'/g, "\\'");
          const fare = Number(b.amount) || 0;

          return `
            <tr data-status="${statusClass}">
              <td><strong>${ref}</strong></td>
              <td>${vName}</td>
              <td>${b.pickup || ''}</td>
              <td>${b.dropoff || ''}</td>
              <td>${dateDisplay}, ${timeDisplay}</td>
              <td><span class="badge-status badge-${statusClass}">${b.status || 'Confirmed'}</span></td>
              <td class="text-right">
                <div class="table-action-btns">
                  <button type="button" class="btn btn-outline btn-xs" style="color: #b45309; border-color: #fde68a; background: #fffbeb;" title="Live Journey Tracking" onclick="App.trackTripLive('${rawRef}')">
                    <span>🛰️ Track</span>
                  </button>
                  <button type="button" class="btn btn-outline btn-xs" title="Manage Trip Amendments" onclick="App.showManageTripModal('${rawRef}')">
                    <span>Manage</span>
                  </button>
                  <button type="button" class="btn btn-outline btn-xs" title="View & Print Official Receipt" onclick="App.viewReceipt('${ref}', '${pickupEscaped}', '${dropoffEscaped}', ${fare}, '${dateDisplay}', '${timeDisplay}', '${vehicleEscaped}')">
                    <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                    <span>Receipt</span>
                  </button>
                  <button type="button" class="btn btn-navy btn-xs" onclick="App.rebookTrip('${pickupEscaped}', '${dropoffEscaped}', ${fare})">Rebook</button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
      }

      // Render Recent/Favorite Routes dynamically from live bookings (zero mock routes)
      const favListEl = document.getElementById('dashFavoriteRoutesList');
      if (favListEl) {
        const uniqueRoutes = [];
        const seenRouteKeys = new Set();
        bookings.forEach(b => {
          const rk = `${(b.pickup || '').toLowerCase()}|${(b.dropoff || '').toLowerCase()}`;
          if (b.pickup && b.dropoff && !seenRouteKeys.has(rk)) {
            seenRouteKeys.add(rk);
            uniqueRoutes.push(b);
          }
        });
        const topRoutes = uniqueRoutes.slice(0, 3);
        const elRoutesStat = document.getElementById('dashStatRoutes');
        if (elRoutesStat) elRoutesStat.textContent = uniqueRoutes.length;

        if (topRoutes.length === 0) {
          favListEl.innerHTML = `<div style="text-align:center; padding: 24px 12px; color: var(--color-text-muted); font-size: 0.88rem;">Your booked routes will appear here automatically for 1-click rebooking.</div>`;
        } else {
          favListEl.innerHTML = topRoutes.map(r => {
            const pEsc = (r.pickup || '').replace(/'/g, "\\'");
            const dEsc = (r.dropoff || '').replace(/'/g, "\\'");
            const amt = Number(r.amount) || 0;
            return `
              <div class="fav-route-item">
                <div class="fav-route-info">
                  <span class="fav-route-icon">✈️</span>
                  <div>
                    <strong>${escapeHtml(r.pickup.split(',')[0])} &rarr; ${escapeHtml(r.dropoff.split(',')[0])}</strong>
                    <span class="text-muted text-xs">${escapeHtml(formatDateDisplay(r.date))}</span>
                  </div>
                </div>
                <div class="fav-route-right">
                  <span class="fav-price">${formatGbp(amt)}</span>
                  <button class="btn btn-navy btn-xs" onclick="App.rebookTrip('${pEsc}', '${dEsc}', ${amt})">Rebook</button>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      // Update Dashboard Metrics dynamically
      const now = new Date();
      const upcomingBookings = bookings.filter(b => b.status !== 'Completed' && b.status !== 'Cancelled');
      const completedCount = bookings.filter(b => b.status === 'Completed').length;
      const totalAmount = bookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

      const elUpcoming = document.getElementById('dashStatUpcoming');
      const elCompleted = document.getElementById('dashStatCompleted');
      const elTotal = document.getElementById('dashStatTotal');

      if (elUpcoming) elUpcoming.textContent = upcomingBookings.length;
      if (elCompleted) elCompleted.textContent = completedCount;
      if (elTotal) {
        elTotal.textContent = totalAmount >= 1000 
          ? `£${(totalAmount / 1000).toFixed(1)}k` 
          : `£${totalAmount.toFixed(0)}`;
      }

      // Update Side-dock Booking count badge
      const sideDockBadge = document.getElementById('sideDockBookingCount');
      if (sideDockBadge) {
        const count = upcomingBookings.length || bookings.length;
        sideDockBadge.textContent = count > 0 ? `${count} RIDE${count > 1 ? 'S' : ''}` : 'RIDES';
      }

      // Update Next Journey card with first upcoming trip (or clean empty state)
      if (upcomingBookings.length === 0) {
        const routeTitle = document.getElementById('liveRouteTitle');
        const countdown = document.getElementById('liveCountdown');
        const meta = document.getElementById('liveMeta');
        if (routeTitle) routeTitle.textContent = 'No upcoming journeys scheduled';
        if (countdown) countdown.textContent = 'Ready to Book';
        if (meta) {
          meta.innerHTML = `<span>📞 01767 601-601 / 01462 677-677</span><span>🚘 Book online anytime 24/7</span>`;
        }
      } else if (upcomingBookings.length > 0) {
        const nextBooking = upcomingBookings[0];
        const routeTitle = document.getElementById('liveRouteTitle');
        const countdown = document.getElementById('liveCountdown');
        const meta = document.getElementById('liveMeta');

        if (routeTitle) {
          routeTitle.textContent = `${nextBooking.pickup} → ${nextBooking.dropoff}`;
        }

        if (countdown && nextBooking.date) {
          const tripDate = new Date(nextBooking.date);
          const diffMs = tripDate.getTime() - now.getTime();
          const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          if (diffDays > 0) {
            countdown.textContent = `${diffDays} Day${diffDays > 1 ? 's' : ''} Remaining`;
          } else if (diffDays === 0) {
            countdown.textContent = `Today (${nextBooking.time || 'Scheduled'})`;
          } else {
            countdown.textContent = `Scheduled`;
          }
        }

        if (meta) {
          meta.innerHTML = `
            <span>📅 ${formatDateDisplay(nextBooking.date)}, ${nextBooking.time || '04:30 AM'}</span>
            <span>🚘 ${nextBooking.vehicle || '4 Seater'}</span>
            <span>👤 ${nextBooking.passengers || 2} Passengers • Ref ${nextBooking.ref}</span>
          `;
        }

        // 4-step dynamic journey tracker progress
        const trkStep1 = document.getElementById('trkStep1');
        const trkStep2 = document.getElementById('trkStep2');
        const trkStep2Wrap = document.getElementById('trkStep2Wrap');
        const trkBar2 = document.getElementById('trkBar2');
        const trkStep3 = document.getElementById('trkStep3');
        const trkStep3Wrap = document.getElementById('trkStep3Wrap');
        const trkBar3 = document.getElementById('trkBar3');
        const trkStep4 = document.getElementById('trkStep4');
        const trkStep4Wrap = document.getElementById('trkStep4Wrap');

        if (trkStep1) {
          trkStep1.textContent = `${formatDateDisplay(nextBooking.date)}, ${nextBooking.time || 'Confirmed'}`;
        }

        const isDriverAssigned = Boolean(nextBooking.assigned_driver);
        const statusLower = (nextBooking.status || '').toLowerCase();

        if (trkStep2Wrap) {
          if (isDriverAssigned) {
            trkStep2Wrap.className = 'track-step done';
            if (trkStep2) trkStep2.textContent = nextBooking.assigned_driver;
            if (trkBar2) trkBar2.className = 'track-bar done';
          } else {
            trkStep2Wrap.className = 'track-step active';
            if (trkStep2) trkStep2.textContent = 'Standby Dispatch';
            if (trkBar2) trkBar2.className = 'track-bar';
          }
        }

        if (trkStep3Wrap) {
          if (statusLower.includes('route') || statusLower.includes('progress')) {
            trkStep3Wrap.className = 'track-step active';
            if (trkStep3) trkStep3.textContent = 'En Route';
            if (trkBar3) trkBar3.className = 'track-bar done';
          } else if (statusLower === 'completed') {
            trkStep3Wrap.className = 'track-step done';
            if (trkStep3) trkStep3.textContent = 'Completed';
            if (trkBar3) trkBar3.className = 'track-bar done';
          } else {
            trkStep3Wrap.className = 'track-step';
            if (trkStep3) trkStep3.textContent = 'Standby';
            if (trkBar3) trkBar3.className = 'track-bar';
          }
        }

        if (trkStep4Wrap) {
          if (statusLower === 'completed') {
            trkStep4Wrap.className = 'track-step done';
            if (trkStep4) trkStep4.textContent = 'Arrived';
          } else {
            trkStep4Wrap.className = 'track-step';
            if (trkStep4) trkStep4.textContent = 'Terminal Drop';
          }
        }

        const btnManageActive = document.getElementById('btnManageActiveTrip');
        if (btnManageActive) {
          const rawRef = String(nextBooking.ref || '').replace('#', '');
          btnManageActive.onclick = () => App.showManageTripModal(rawRef);
        }

        const btnTrackLiveActive = document.getElementById('btnTrackLiveActiveTrip');
        if (btnTrackLiveActive) {
          const rawRef = String(nextBooking.ref || '').replace('#', '');
          btnTrackLiveActive.onclick = () => App.trackTripLive(rawRef);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard from Supabase:', err);
    }
  }

  const STRIPE_PENDING_KEY = 'jos_pending_stripe_booking';
  const SUMUP_PENDING_KEY = 'jos_pending_sumup_booking';
  const stripeRuntime = {
    mode: 'checking',
    configured: false,
    pendingSandbox: null
  };
  const sumupRuntime = {
    mode: 'checking',
    configured: false,
    hasStaticLink: false,
    staticPaymentLinkUrl: null
  };

  function syncPaymentGatewayUI() {
    const gw = state.paymentGateway === 'stripe' ? 'stripe' : 'sumup';
    const isSumUp = gw === 'sumup';
    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.sedan;
    const fareVal = Number(v?.total || 123).toFixed(2);

    const card = document.getElementById('paymentGatewayCard');
    if (card) {
      card.classList.toggle('sumup-active', isSumUp);
      card.classList.toggle('stripe-active', !isSumUp);
    }

    const tabPairs = [
      ['btnGatewaySumUp', 'btnGatewayStripe'],
      ['btnPlGatewaySumUp', 'btnPlGatewayStripe']
    ];
    tabPairs.forEach(([sumupId, stripeId]) => {
      const sBtn = document.getElementById(sumupId);
      const stBtn = document.getElementById(stripeId);
      if (sBtn) {
        sBtn.classList?.toggle?.('active', isSumUp);
        sBtn.setAttribute?.('aria-selected', isSumUp ? 'true' : 'false');
      }
      if (stBtn) {
        stBtn.classList?.toggle?.('active', !isSumUp);
        stBtn.setAttribute?.('aria-selected', !isSumUp ? 'true' : 'false');
      }
    });

    const titleEl = document.getElementById('paymentGatewayTitle');
    if (titleEl) titleEl.textContent = isSumUp ? 'SumUp Checkout' : 'Stripe Checkout';

    const hostedBadge = document.getElementById('gatewayHostedBadge');
    if (hostedBadge) hostedBadge.textContent = isSumUp ? '🛡️ SumUp Hosted Checkout' : '🛡️ Stripe Hosted Page';

    const methodLabel = document.getElementById('gatewayMethodLabel');
    if (methodLabel) {
      methodLabel.textContent = isSumUp ? 'SUMUP HOSTED CHECKOUT OPTIONS' : 'STRIPE HOSTED CHECKOUT OPTIONS';
    }

    const methodSel = document.getElementById('stripePreferredMethod');
    if (methodSel && methodSel.options && methodSel.options.length > 0) {
      methodSel.options[0].textContent = isSumUp
        ? 'All SumUp Methods (Card, Apple Pay, Google Pay)'
        : 'All Stripe Methods (Card, Apple Pay, Google Pay)';
    }

    const badge = document.getElementById('stripeModeBadge');
    const hint = document.getElementById('stripeModeHint');
    const plHint = document.getElementById('payLinkGatewayHint');

    if (badge) {
      badge.className = 'stripe-mode-pill';
      if (isSumUp) {
        if (sumupRuntime.configured && sumupRuntime.mode === 'live') {
          badge.classList.add('live');
          badge.textContent = 'SumUp Live Checkout Active';
        } else if (sumupRuntime.configured) {
          badge.classList.add('test');
          badge.textContent = 'SumUp Sandbox Checkout Active';
        } else if (sumupRuntime.hasStaticLink) {
          badge.classList.add('live');
          badge.textContent = 'SumUp Payment Link Active';
        } else {
          badge.classList.add('sandbox');
          badge.textContent = 'SumUp Test Mode Ready';
        }
      } else {
        if (stripeRuntime.configured && stripeRuntime.mode === 'live') {
          badge.classList.add('live');
          badge.textContent = 'Stripe Live Checkout';
        } else if (stripeRuntime.configured) {
          badge.classList.add('test');
          badge.textContent = 'Stripe Test Mode Active';
        } else {
          badge.classList.add('sandbox');
          badge.textContent = 'Stripe Test Simulator Ready';
        }
      }
    }

    if (hint) {
      if (isSumUp) {
        hint.textContent = sumupRuntime.configured
          ? 'Redirects to checkout.sumup.com (Visa, Mastercard, AMEX, Apple Pay & Google Pay)'
          : sumupRuntime.hasStaticLink
            ? 'Pay directly using your official SumUp Payment Link'
            : 'Interactive SumUp Test Checkout (add SUMUP_API_KEY + SUMUP_MERCHANT_CODE in Vercel for live SumUp)';
      } else {
        hint.textContent = stripeRuntime.configured
          ? 'Redirects to checkout.stripe.com (Card, Apple Pay, Google Pay)'
          : 'Interactive Test Checkout (add STRIPE_SECRET_KEY in Vercel for checkout.stripe.com)';
      }
    }

    if (plHint) {
      plHint.textContent = isSumUp
        ? (sumupRuntime.configured
          ? 'Live SumUp Hosted Payment Links active — automatic webhook emails booking@josruralcar.com & admin@josruralcars.com.'
          : 'Processing via SumUp UK Hosted Checkout (Card, Apple Pay & Google Pay).')
        : (stripeRuntime.configured
          ? 'Live Stripe Payment Links active — automatic webhook emails booking@josruralcar.com & admin@josruralcars.com.'
          : 'Processing via Stripe Checkout (Card, Apple Pay & Google Pay).');
    }

    const payBtn = document.getElementById('btnCompletePayment');
    if (payBtn) {
      payBtn.classList.toggle('btn-sumup', isSumUp);
      payBtn.classList.toggle('btn-stripe', !isSumUp);
    }

    const btnPayText = document.getElementById('btnPayText');
    if (btnPayText) {
      btnPayText.textContent = `Pay £${fareVal} Securely with ${isSumUp ? 'SumUp' : 'Stripe'}`;
    }

    const discEl = document.getElementById('paymentGatewayDisclaimer');
    if (discEl) {
      discEl.textContent = isSumUp
        ? 'No card details touch or are stored on our servers. Processed securely by SumUp UK.'
        : 'No card details touch or are stored on our servers. Processed securely by Stripe.';
    }

    const genBtn = document.getElementById('btnGeneratePaymentLink');
    if (genBtn && !genBtn.disabled) {
      genBtn.textContent = `🔗 Generate Shareable ${isSumUp ? 'SumUp' : 'Stripe'} Payment Link`;
    }

    const calloutTitle = document.getElementById('gatewayCalloutTitle');
    if (calloutTitle) {
      calloutTitle.textContent = `Secure ${isSumUp ? 'SumUp' : 'Stripe'} Payment & Instant Booking + Admin Email`;
    }

    const linkEyebrow = document.getElementById('paymentLinkEyebrow');
    if (linkEyebrow) {
      linkEyebrow.textContent = `🔗 PAY VIA ${isSumUp ? 'SUMUP' : 'STRIPE'} PAYMENT LINK`;
    }

    const plSubmitBtn = document.getElementById('btnPayLinkSubmit');
    if (plSubmitBtn) {
      plSubmitBtn.classList.toggle('btn-sumup', isSumUp);
      plSubmitBtn.classList.toggle('btn-stripe', !isSumUp);
    }
    const plGwLabel = document.getElementById('plGatewayLabel');
    if (plGwLabel) plGwLabel.textContent = isSumUp ? 'SumUp' : 'Stripe';

    const plCreateBtn = document.getElementById('btnCreateStandalonePayLink');
    if (plCreateBtn && !plCreateBtn.disabled) {
      plCreateBtn.textContent = `🔗 Generate Shareable ${isSumUp ? 'SumUp' : 'Stripe'} Payment Link to Send`;
    }
  }

  function setPaymentGateway(gateway) {
    state.paymentGateway = String(gateway || '').toLowerCase() === 'stripe' ? 'stripe' : 'sumup';
    syncPaymentGatewayUI();
    return state.paymentGateway;
  }

  // Query backend SumUp mode (live / sandbox / static_link / local_test_sandbox)
  async function refreshSumUpStatusBanner() {
    let configData = { ok: true, mode: 'local_test_sandbox', configured: false, hasStaticLink: false, staticPaymentLinkUrl: null };
    try {
      const resp = await fetch('/api/sumup-config', { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const parsed = await resp.json();
        if (parsed && parsed.ok) configData = parsed;
      }
    } catch (err) {}

    sumupRuntime.mode = configData.mode || 'local_test_sandbox';
    sumupRuntime.configured = Boolean(configData.configured);
    sumupRuntime.hasStaticLink = Boolean(configData.hasStaticLink);
    sumupRuntime.staticPaymentLinkUrl = configData.staticPaymentLinkUrl || null;

    const adminSumUpBadge = document.getElementById('adminSumUpStatusBadge');
    if (adminSumUpBadge) {
      adminSumUpBadge.textContent = sumupRuntime.configured
        ? (sumupRuntime.mode === 'live' ? 'SumUp Live Active' : 'SumUp Sandbox Active')
        : sumupRuntime.hasStaticLink
          ? 'SumUp Link Active'
          : 'SumUp Test Mode';
    }

    syncPaymentGatewayUI();
    return sumupRuntime;
  }

  // Query backend Stripe mode (live / test / local test simulator)
  async function refreshStripeStatusBanner() {
    let configData = { ok: true, mode: 'local_test_sandbox', configured: false };
    try {
      const resp = await fetch('/api/stripe-config', { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const parsed = await resp.json();
        if (parsed && parsed.ok) configData = parsed;
      }
    } catch (err) {
      // Static preview fallback uses local Stripe Test Simulator
    }

    stripeRuntime.mode = configData.mode || 'local_test_sandbox';
    stripeRuntime.configured = Boolean(configData.configured);

    const adminBadge = document.getElementById('adminStripeStatusBadge');
    if (adminBadge) {
      adminBadge.textContent = stripeRuntime.configured
        ? (stripeRuntime.mode === 'live' ? 'Stripe Live Active' : 'Stripe Test Mode Active')
        : 'Stripe Test Simulator';
    }

    syncPaymentGatewayUI();
    return stripeRuntime;
  }

  // Build normalized booking payload ready for Stripe & Supabase
  function buildCurrentBookingRecord(bookingRef) {
    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.executive;
    const pass = state.booking.passenger || {};
    return {
      ref: bookingRef,
      customer_name: pass.fullName || (state.currentUser && state.currentUser.name) || 'Online Passenger',
      customer_email: pass.email || (state.currentUser && state.currentUser.email) || '',
      customer_phone: pass.phone ? (pass.phone.startsWith('+44') ? pass.phone : `+44 ${pass.phone}`) : ((state.currentUser && state.currentUser.phone) || ''),
      pickup: state.booking.pickup,
      dropoff: state.booking.dropoff,
      date: state.booking.date,
      time: state.booking.time || '04:30',
      passengers: parseInt(state.booking.passengers, 10) || 2,
      luggage: 2,
      vehicle: `${v.name} (${v.model})`,
      amount: v.total,
      status: 'Confirmed',
      payment_status: 'Paid',
      payment_method: state.paymentGateway === 'stripe' ? 'Stripe Checkout' : 'SumUp Checkout',
      assigned_driver: state.booking.assignedDriver || 'To Be Assigned by Booking Desk',
      flight_number: pass.flightNum || null,
      special_requests: pass.requests || [],
      admin_notes: pass.notes || null,
      active: true
    };
  }

  // Send booking confirmation email to booking@josruralcar.com immediately after payment
  async function notifyAdminBookingEmail(bookingRecord, sourceLabel = 'Website Booking') {
    if (!bookingRecord || bookingRecord._adminEmailSent) return null;
    bookingRecord._adminEmailSent = true;
    try {
      const resp = await fetch('/api/send-booking-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking: {
            ...bookingRecord,
            source: sourceLabel
          }
        })
      });
      if (resp && resp.ok) {
        return await resp.json().catch(() => null);
      }
    } catch (err) {
      console.warn('Booking confirmation email request skipped/failed:', err?.message || err);
    }
    return null;
  }

  // Shared confirmation pipeline executed after Stripe payment verification
  async function finalizeConfirmedBooking(bookingRecord, paymentMethodLabel = 'Stripe Checkout') {
    if (!bookingRecord || !bookingRecord.ref) return null;

    bookingRecord.payment_status = 'Paid';
    bookingRecord.payment_method = paymentMethodLabel;
    state.booking.bookingRef = bookingRecord.ref;

    const alreadyRecorded = (state.admin.bookings || []).some(b => b.ref === bookingRecord.ref);
    const insertResult = await insertBooking(bookingRecord);
    const emailResult = await notifyAdminBookingEmail(bookingRecord, `Online Paid Booking (${paymentMethodLabel})`);

    try {
      const payRes = await insertPayment({
        booking_ref: bookingRecord.ref,
        customer_name: bookingRecord.customer_name,
        customer_email: bookingRecord.customer_email,
        amount: Number(bookingRecord.amount) || 0,
        status: 'Paid',
        method: paymentMethodLabel,
        route: `${bookingRecord.pickup || ''} → ${bookingRecord.dropoff || ''}`.trim()
      });
      if (payRes?.success && payRes.data) {
        if (!Array.isArray(state.admin.payments)) state.admin.payments = [];
        const pIdx = state.admin.payments.findIndex(p => String(p.id) === String(payRes.data.id) || (p.booking_ref && p.booking_ref === payRes.data.booking_ref));
        if (pIdx >= 0) {
          state.admin.payments[pIdx] = payRes.data;
        } else {
          state.admin.payments.unshift(payRes.data);
        }
      }
    } catch (err) {
      console.warn('Payment record sync warning:', err?.message || err);
    }

    // Record customer in Supabase profiles & increment trip/spend totals so Admin Client Directory updates live
    try {
      if (bookingRecord.customer_email && bookingRecord.customer_email.includes('@')) {
        await upsertProfileByEmail(
          {
            name: bookingRecord.customer_name,
            email: bookingRecord.customer_email,
            phone: bookingRecord.customer_phone,
            address: bookingRecord.pickup || 'Central Bedfordshire, UK',
            tier: 'Standard',
            status: 'Active',
            notes: `Latest booking ${bookingRecord.ref}: ${bookingRecord.pickup} → ${bookingRecord.dropoff}`
          },
          { incrementTrips: alreadyRecorded ? 0 : 1, addSpent: alreadyRecorded ? 0 : (Number(bookingRecord.amount) || 0) }
        );
      }
    } catch (err) {}

    // Record real-time activity alert in Supabase notifications for Admin Panel
    try {
      await insertNotification({
        ntf_id: `BK-${Date.now().toString().slice(-6)}`,
        title: `🚕 New Paid Booking ${bookingRecord.ref}`,
        message: `${bookingRecord.customer_name} (${bookingRecord.customer_phone || bookingRecord.customer_email || 'Online'}) — ${bookingRecord.pickup} → ${bookingRecord.dropoff} • ${bookingRecord.vehicle} • £${Number(bookingRecord.amount || 0).toFixed(2)} via ${paymentMethodLabel}`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        type: 'booking',
        read: false
      });
    } catch (err) {}

    if (state.currentUser && !alreadyRecorded) {
      state.currentUser.rides = (state.currentUser.rides || 0) + 1;
      state.currentUser.spent = (state.currentUser.spent || 0) + (Number(bookingRecord.amount) || 0);
      try {
        localStorage.setItem('jos_current_user', JSON.stringify(state.currentUser));
      } catch (err) {}
    }

    if (!state.admin.bookings) state.admin.bookings = [];
    const existingIdx = state.admin.bookings.findIndex(b => b.ref === bookingRecord.ref);
    if (existingIdx >= 0) {
      state.admin.bookings[existingIdx] = bookingRecord;
    } else {
      state.admin.bookings.unshift(bookingRecord);
    }
    saveAdminBookings();
    updateAdminKpis();
    renderAdminBookings();
    renderAdminPayments();

    const activeOngoingRide = startOngoingRide(bookingRecord);
    state.ongoingRide = activeOngoingRide;
    startOngoingRideTimer();
    renderAdminOngoingRides();

    const elRef = document.getElementById('modalBookingRef');
    const elName = document.getElementById('modalPassengerName');
    const elPick = document.getElementById('modalPickupLoc');
    const elDrop = document.getElementById('modalDropoffLoc');
    const elDT = document.getElementById('modalDateTime');
    const elVeh = document.getElementById('modalVehicle');
    const elTot = document.getElementById('modalTotalPrice');
    if (elRef) elRef.textContent = bookingRecord.ref;
    if (elName) elName.textContent = bookingRecord.customer_name;
    if (elPick) elPick.textContent = bookingRecord.pickup;
    if (elDrop) elDrop.textContent = bookingRecord.dropoff;
    if (elDT) elDT.textContent = `${formatDateDisplay(bookingRecord.date)} at ${bookingRecord.time || '04:30'}`;
    if (elVeh) elVeh.textContent = bookingRecord.vehicle;
    if (elTot) elTot.textContent = `£${Number(bookingRecord.amount).toFixed(2)}`;

    const elEmailBanner = document.getElementById('modalEmailStatusBanner');
    if (elEmailBanner) {
      const targetEmail = (emailResult && emailResult.recipient) || 'booking@josruralcar.com, admin@josruralcars.com';
      if (emailResult && emailResult.sent) {
        elEmailBanner.innerHTML = `✅ Payment &amp; booking confirmation emailed to <strong>${escapeHtml(targetEmail)}</strong>`;
      } else {
        elEmailBanner.innerHTML = `✉️ Booking confirmed &amp; queued for <strong>${escapeHtml(targetEmail)}</strong> &bull; Ref <strong>${escapeHtml(bookingRecord.ref)}</strong>`;
      }
    }

    const modal = document.getElementById('modalBookingSuccess');
    if (modal) modal.classList.add('show');

    if (emailResult && emailResult.sent) {
      showToast(`Payment confirmed & emailed to ${emailResult.recipient || 'booking@josruralcar.com & admin@josruralcars.com'}!`);
      if (insertResult && insertResult.success) loadDashboardFromSupabase();
    } else if (insertResult && insertResult.success) {
      showToast('Payment verified! Confirmation queued for booking@josruralcar.com & admin@josruralcars.com.');
      loadDashboardFromSupabase();
    } else {
      showToast('Payment verified! Confirmation queued for booking@josruralcar.com & admin@josruralcars.com.');
    }

    return bookingRecord;
  }

  // Configure and display the interactive Test Mode Checkout Modal for SumUp or Stripe
  function openSandboxCheckoutModal({ gateway = 'sumup', bookingRecord, sessionId = null, checkoutId = null, paymentVia = 'checkout', staticPaymentLinkUrl = null }) {
    const isSumUp = gateway !== 'stripe';
    stripeRuntime.pendingSandbox = {
      gateway: isSumUp ? 'sumup' : 'stripe',
      bookingRecord,
      sessionId,
      checkoutId,
      paymentVia
    };

    const headerEl = document.getElementById('sandboxModalHeader');
    const wordmarkEl = document.getElementById('sandboxBrandWordmark');
    const envTagEl = document.getElementById('sandboxEnvTag');
    const noteEl = document.getElementById('sandboxTestNote');
    const approveBtn = document.getElementById('btnApproveStripeSandbox');
    const methodSel = document.getElementById('stripeTestMethodSelect');
    const staticWrap = document.getElementById('sumupStaticLinkWrap');
    const staticAnchor = document.getElementById('btnOpenStaticSumUpPay');

    if (headerEl) headerEl.classList.toggle('sumup-header', isSumUp);
    if (wordmarkEl) wordmarkEl.textContent = isSumUp ? 'SumUp' : 'stripe';
    if (envTagEl) envTagEl.textContent = staticPaymentLinkUrl ? 'PAY LINK' : 'TEST MODE';

    if (staticWrap && staticAnchor) {
      if (isSumUp && staticPaymentLinkUrl) {
        staticAnchor.href = staticPaymentLinkUrl;
        staticWrap.style.display = 'block';
      } else {
        staticWrap.style.display = 'none';
      }
    }

    if (methodSel) {
      methodSel.innerHTML = isSumUp
        ? `<option value="SumUp Visa •••• 4242 (${staticPaymentLinkUrl ? 'Pay Link' : 'Test'})">💳 SumUp Visa Card (4242 •••• 4242)</option>
           <option value="SumUp Apple Pay (${staticPaymentLinkUrl ? 'Pay Link' : 'Test'})"> SumUp Apple Pay</option>
           <option value="SumUp Google Pay (${staticPaymentLinkUrl ? 'Pay Link' : 'Test'})">🇬 SumUp Google Pay</option>`
        : `<option value="Visa •••• 4242 (Stripe Test)">💳 Visa Test Card (4242 •••• 4242)</option>
           <option value="Apple Pay (Stripe Test)"> Apple Pay (Test Wallet)</option>
           <option value="Google Pay (Stripe Test)">🇬 Google Pay (Test Wallet)</option>`;
    }

    if (noteEl) {
      noteEl.innerHTML = isSumUp
        ? (staticPaymentLinkUrl
          ? `<strong>Official SumUp Link Ready:</strong> Click the SumUp button above to pay <strong>£${Number(bookingRecord.amount).toFixed(2)}</strong>, then click Confirm below to send booking emails to <strong>booking@josruralcar.com</strong> &amp; <strong>admin@josruralcars.com</strong>.`
          : `<strong>SumUp Test Mode Active:</strong> Live SumUp Hosted Checkout redirects automatically once <code>SUMUP_API_KEY</code> and <code>SUMUP_MERCHANT_CODE</code> (or <code>SUMUP_PAYMENT_LINK_URL</code>) are added in Vercel Environment Variables.`)
        : `<strong>Local Test Simulator Active:</strong> Real Stripe API sessions redirect automatically once <code>STRIPE_SECRET_KEY</code> is added in Vercel Environment Variables.`;
    }

    if (approveBtn) {
      approveBtn.classList.toggle('btn-sumup', isSumUp);
      approveBtn.classList.toggle('btn-stripe', !isSumUp);
      approveBtn.textContent = isSumUp
        ? (staticPaymentLinkUrl ? '✓ I Have Completed SumUp Payment (Send Confirmation)' : '✓ Pay Now with SumUp (Approve Test Payment)')
        : '✓ Pay Now with Stripe (Approve Test Payment)';
    }

    const amtEl = document.getElementById('stripeTestAmount');
    const refEl = document.getElementById('stripeTestRef');
    const routeEl = document.getElementById('stripeTestRoute');
    const custEl = document.getElementById('stripeTestCustomer');
    if (amtEl) amtEl.textContent = `£${Number(bookingRecord.amount).toFixed(2)}`;
    if (refEl) refEl.textContent = `${paymentVia === 'payment_link' ? 'Payment Link' : 'Booking'} Ref: ${bookingRecord.ref}`;
    if (routeEl) routeEl.textContent = `${bookingRecord.pickup} → ${bookingRecord.dropoff}`;
    if (custEl) custEl.textContent = `${bookingRecord.customer_name} (${bookingRecord.customer_email || 'No email'})`;

    const sandboxModal = document.getElementById('modalStripeTestCheckout');
    if (sandboxModal) sandboxModal.classList.add('show');
  }

  // Launch SumUp (primary) or Stripe Hosted Checkout Session
  async function handlePaymentSubmit(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const isSumUp = state.paymentGateway !== 'stripe';
    const payBtn = document.getElementById('btnCompletePayment');
    const originalHtml = payBtn ? payBtn.innerHTML : '';

    if (payBtn) {
      payBtn.disabled = true;
      payBtn.innerHTML = `<span>⏳ Opening Secure ${isSumUp ? 'SumUp' : 'Stripe'} Checkout...</span>`;
    }

    const randomRef = '#JR-' + Math.floor(1000 + Math.random() * 9000);
    const bookingRecord = buildCurrentBookingRecord(randomRef);
    const preferredMethod = document.getElementById('stripePreferredMethod')?.value || 'card_wallets';
    const originBase = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null')
      ? window.location.origin
      : 'http://localhost:5173';

    if (isSumUp) {
      let sumupData = null;
      try {
        const resp = await fetch('/api/sumup-create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingRef: randomRef,
            amountGbp: bookingRecord.amount,
            vehicleName: bookingRecord.vehicle,
            pickup: bookingRecord.pickup,
            dropoff: bookingRecord.dropoff,
            date: bookingRecord.date,
            time: bookingRecord.time,
            customerEmail: bookingRecord.customer_email,
            customerName: bookingRecord.customer_name,
            customerPhone: bookingRecord.customer_phone,
            passengers: bookingRecord.passengers,
            paymentVia: 'sumup_checkout',
            origin: originBase
          })
        });
        if (resp.ok) {
          sumupData = await resp.json();
        } else {
          const errPayload = await resp.json().catch(() => ({}));
          throw new Error(errPayload.error || `SumUp checkout error (${resp.status})`);
        }
      } catch (err) {
        if (typeof window !== 'undefined' && (!window.location || window.location.protocol === 'file:' || err.message.includes('Failed to fetch'))) {
          sumupData = {
            ok: true,
            provider: 'sumup',
            mode: 'local_test_sandbox',
            configured: false,
            checkoutId: `sumup_local_${randomRef.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
            bookingRef: randomRef
          };
        } else {
          if (payBtn) {
            payBtn.disabled = false;
            payBtn.innerHTML = originalHtml;
          }
          showToast(err.message || 'Could not start SumUp Checkout session.');
          return;
        }
      }

      try {
        sessionStorage.setItem(SUMUP_PENDING_KEY, JSON.stringify({
          bookingRecord,
          checkoutId: sumupData?.checkoutId || null,
          paymentVia: 'sumup_checkout',
          gateway: 'sumup',
          createdAt: Date.now()
        }));
      } catch (err) {}

      if (payBtn) {
        payBtn.disabled = false;
        payBtn.innerHTML = originalHtml;
      }

      if (sumupData && sumupData.configured && sumupData.hostedCheckoutUrl) {
        window.location.href = sumupData.hostedCheckoutUrl;
        return;
      }

      if (sumupData && sumupData.staticPaymentLinkUrl) {
        try { window.open(sumupData.staticPaymentLinkUrl, '_blank', 'noopener,noreferrer'); } catch (_) {}
      }

      openSandboxCheckoutModal({
        gateway: 'sumup',
        bookingRecord,
        checkoutId: (sumupData && sumupData.checkoutId) || `sumup_local_${randomRef.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
        paymentVia: 'sumup_checkout',
        staticPaymentLinkUrl: sumupData?.staticPaymentLinkUrl || null
      });
      return;
    }

    try {
      sessionStorage.setItem(STRIPE_PENDING_KEY, JSON.stringify({
        bookingRecord,
        createdAt: Date.now()
      }));
    } catch (err) {}

    let sessionData = null;
    try {
      const resp = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: randomRef,
          amountGbp: bookingRecord.amount,
          vehicleName: bookingRecord.vehicle,
          pickup: bookingRecord.pickup,
          dropoff: bookingRecord.dropoff,
          date: bookingRecord.date,
          time: bookingRecord.time,
          customerEmail: bookingRecord.customer_email,
          customerName: bookingRecord.customer_name,
          customerPhone: bookingRecord.customer_phone,
          passengers: bookingRecord.passengers,
          preferredMethod,
          origin: originBase
        })
      });

      if (resp.ok) {
        sessionData = await resp.json();
      } else {
        const errPayload = await resp.json().catch(() => ({}));
        throw new Error(errPayload.error || `Stripe checkout error (${resp.status})`);
      }
    } catch (err) {
      if (typeof window !== 'undefined' && (!window.location || window.location.protocol === 'file:' || err.message.includes('Failed to fetch'))) {
        sessionData = {
          ok: true,
          mode: 'local_test_sandbox',
          configured: false,
          sessionId: `cs_test_local_${randomRef.replace('#', '')}_${Date.now()}`,
          bookingRef: randomRef
        };
      } else {
        if (payBtn) {
          payBtn.disabled = false;
          payBtn.innerHTML = originalHtml;
        }
        showToast(err.message || 'Could not start Stripe Checkout session.');
        return;
      }
    }

    if (payBtn) {
      payBtn.disabled = false;
      payBtn.innerHTML = originalHtml;
    }

    if (sessionData && sessionData.configured && sessionData.url) {
      window.location.href = sessionData.url;
      return;
    }

    openSandboxCheckoutModal({
      gateway: 'stripe',
      bookingRecord,
      sessionId: (sessionData && sessionData.sessionId) || `cs_test_local_${randomRef.replace('#', '')}_${Date.now()}`,
      paymentVia: 'stripe_checkout'
    });
  }

  // Complete or cancel local SumUp / Stripe Test Simulator checkout
  async function completeLocalStripeSandbox(action) {
    const sandboxModal = document.getElementById('modalStripeTestCheckout');
    if (sandboxModal) sandboxModal.classList.remove('show');

    const activeGateway = stripeRuntime.pendingSandbox?.gateway || state.paymentGateway || 'sumup';
    const isSumUp = activeGateway !== 'stripe';

    if (action !== 'paid') {
      stripeRuntime.pendingSandbox = null;
      try {
        sessionStorage.removeItem(STRIPE_PENDING_KEY);
        sessionStorage.removeItem(SUMUP_PENDING_KEY);
      } catch (err) {}
      showToast(`${isSumUp ? 'SumUp' : 'Stripe'} Checkout cancelled. No charge made.`);
      return { status: 'cancelled' };
    }

    let pending = stripeRuntime.pendingSandbox;
    if (!pending) {
      try {
        const stored = JSON.parse(
          sessionStorage.getItem(isSumUp ? SUMUP_PENDING_KEY : STRIPE_PENDING_KEY) ||
          sessionStorage.getItem(STRIPE_PENDING_KEY) ||
          'null'
        );
        if (stored && stored.bookingRecord) {
          pending = {
            gateway: stored.gateway || activeGateway,
            bookingRecord: stored.bookingRecord,
            paymentVia: stored.paymentVia || 'checkout',
            checkoutId: stored.checkoutId || `sumup_local_${stored.bookingRecord.ref.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
            sessionId: `cs_test_local_${stored.bookingRecord.ref.replace('#', '')}_${Date.now()}`
          };
        }
      } catch (err) {}
    }

    if (!pending || !pending.bookingRecord) {
      showToast('No active test booking found.');
      return { status: 'missing' };
    }

    const pendingIsSumUp = pending.gateway !== 'stripe';
    const methodSelect = document.getElementById('stripeTestMethodSelect');
    const rawMethod = (methodSelect && methodSelect.value) || (pendingIsSumUp ? 'SumUp Visa •••• 4242 (Test)' : 'Visa •••• 4242 (Stripe Test)');
    const selectedLabel = (pending.paymentVia === 'payment_link')
      ? `${pendingIsSumUp ? 'SumUp' : 'Stripe'} Payment Link (${rawMethod})`
      : rawMethod;

    let verified = { ok: true, paid: true };
    try {
      const verifyUrl = pendingIsSumUp
        ? `/api/sumup-verify-checkout?checkout_id=${encodeURIComponent(pending.checkoutId || 'sumup_local_verified')}`
        : `/api/verify-checkout-session?session_id=${encodeURIComponent(pending.sessionId)}`;
      const resp = await fetch(verifyUrl);
      if (resp.ok) {
        verified = await resp.json();
      }
    } catch (err) {}

    stripeRuntime.pendingSandbox = null;
    try {
      sessionStorage.removeItem(STRIPE_PENDING_KEY);
      sessionStorage.removeItem(SUMUP_PENDING_KEY);
    } catch (err) {}

    if (!verified.paid) {
      showToast(`${pendingIsSumUp ? 'SumUp' : 'Stripe'} payment was not marked paid.`);
      return { status: 'unpaid' };
    }

    const finalized = await finalizeConfirmedBooking(pending.bookingRecord, selectedLabel);
    return { status: 'paid', booking: finalized };
  }

  // Build fallback shareable Payment Link URL on client when running offline / file://
  function buildClientPaymentLinkUrl(rec) {
    const originBase = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null')
      ? window.location.origin
      : 'https://www.josruralcars.co.uk';
    const params = new URLSearchParams();
    params.set('pay_link', '1');
    params.set('gateway', state.paymentGateway || 'sumup');
    if (rec.ref) params.set('ref', rec.ref);
    if (rec.amount) params.set('amount', Number(rec.amount).toFixed(2));
    if (rec.vehicle) params.set('vehicle', rec.vehicle);
    if (rec.pickup) params.set('pickup', rec.pickup);
    if (rec.dropoff) params.set('dropoff', rec.dropoff);
    if (rec.date) params.set('date', rec.date);
    if (rec.time) params.set('time', rec.time);
    if (rec.customer_name) params.set('name', rec.customer_name);
    if (rec.customer_email) params.set('email', rec.customer_email);
    if (rec.customer_phone) params.set('phone', rec.customer_phone);
    return `${originBase}/?${params.toString()}#pay-link`;
  }

  async function requestPaymentLinkFromServer(rec) {
    const originBase = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null')
      ? window.location.origin
      : 'https://www.josruralcars.co.uk';
    const provider = state.paymentGateway === 'stripe' ? 'stripe' : 'sumup';
    try {
      const resp = await fetch('/api/create-payment-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          bookingRef: rec.ref,
          amountGbp: rec.amount,
          vehicleName: rec.vehicle,
          pickup: rec.pickup,
          dropoff: rec.dropoff,
          date: rec.date,
          time: rec.time,
          customerName: rec.customer_name,
          customerEmail: rec.customer_email,
          customerPhone: rec.customer_phone,
          passengers: rec.passengers || 2,
          origin: originBase
        })
      });
      if (resp.ok) {
        return await resp.json();
      }
    } catch (err) {
      console.warn('Payment link API fallback used:', err?.message || err);
    }
    const fallbackUrl = buildClientPaymentLinkUrl(rec);
    return {
      ok: true,
      provider,
      configured: false,
      paymentLinkUrl: fallbackUrl,
      brandedLinkUrl: fallbackUrl,
      bookingRef: rec.ref,
      amountGbp: Number(rec.amount || 0)
    };
  }

  function populateShareLinkButtons(url, rec, ids) {
    const inputEl = document.getElementById(ids.input);
    const wrapEl = document.getElementById(ids.wrap);
    const openEl = document.getElementById(ids.open);
    const waEl = document.getElementById(ids.wa);
    const mailEl = document.getElementById(ids.email);

    if (inputEl) inputEl.value = url;
    if (wrapEl) wrapEl.style.display = 'block';
    if (openEl) openEl.href = url;

    const amtStr = formatGbp(rec.amount);
    const msg = `Hello ${rec.customer_name || ''}, here is your secure Jo's Rural Cars payment link for booking ${rec.ref} (${rec.pickup} → ${rec.dropoff}, ${amtStr}): ${url}`;
    if (waEl) waEl.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    if (mailEl) {
      const to = rec.customer_email && rec.customer_email.includes('@') ? rec.customer_email : '';
      const subject = `Jo's Rural Cars Payment Link — ${rec.ref} (${amtStr})`;
      mailEl.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
    }
  }

  // Step 4: Generate Shareable Payment Link for Current Booking
  async function generateBookingPaymentLink() {
    const btn = document.getElementById('btnGeneratePaymentLink');
    const origText = btn ? btn.textContent : '🔗 Generate Shareable Payment Link';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Creating Secure Payment Link...';
    }

    const ref = state.booking.bookingRef || ('#JR-' + Math.floor(1000 + Math.random() * 9000));
    state.booking.bookingRef = ref;
    const rec = buildCurrentBookingRecord(ref);
    const data = await requestPaymentLinkFromServer(rec);

    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }

    const finalUrl = data?.paymentLinkUrl || buildClientPaymentLinkUrl(rec);
    // Record pending payment link in Supabase so Admin Panel tracks it immediately
    try {
      const gwLabel = state.paymentGateway === 'stripe' ? 'Stripe Payment Link' : 'SumUp Payment Link';
      await insertPayment({
        booking_ref: rec.ref,
        customer_name: rec.customer_name || 'Online Passenger',
        customer_email: rec.customer_email || '',
        amount: Number(rec.amount) || 0,
        status: 'Pending',
        method: gwLabel,
        route: `${rec.pickup || ''} → ${rec.dropoff || ''}`.trim(),
        notes: 'Shareable payment link generated — awaiting payment'
      });
      await insertNotification({
        ntf_id: `PLK-${Date.now().toString().slice(-6)}`,
        title: `🔗 Payment Link Created (${rec.ref})`,
        message: `${rec.customer_name || 'Passenger'} • £${Number(rec.amount || 0).toFixed(2)} via ${gwLabel} (${rec.pickup} → ${rec.dropoff})`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        type: 'payment',
        read: false
      });
    } catch (_) {}
    populateShareLinkButtons(finalUrl, rec, {
      input: 'bookingPaymentLinkUrl',
      wrap: 'paymentLinkResultWrap',
      open: 'btnOpenBookingPaymentLink',
      wa: 'btnSharePaymentLinkWhatsApp',
      email: 'btnSharePaymentLinkEmail'
    });
    showToast('🔗 Secure Payment Link ready & logged in Admin Panel! Copy or share via WhatsApp/Email.');
    return finalUrl;
  }

  async function copyTextToClipboard(val, label = 'Payment link') {
    if (!val) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(val);
        showToast(`📋 ${label} copied to clipboard!`);
        return;
      }
    } catch (_) {}
    showToast(`${label} ready to copy from the link field.`);
  }

  function copyBookingPaymentLink() {
    const el = document.getElementById('bookingPaymentLinkUrl');
    if (el) {
      el.select?.();
      copyTextToClipboard(el.value, 'Payment link');
    }
  }

  function syncPayLinkButtonAmount() {
    const amt = Number(document.getElementById('plAmount')?.value || 0);
    const btnAmt = document.getElementById('plBtnAmountText');
    const sumAmt = document.getElementById('plSummaryAmount');
    const formatted = amt > 0 ? formatGbp(amt) : '£0.00';
    if (btnAmt) btnAmt.textContent = formatted;
    if (sumAmt) sumAmt.textContent = formatted;
  }

  function syncPayLinkView(prefill = null) {
    const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.sedan;
    const pass = state.booking.passenger || {};
    const refVal = (prefill && prefill.ref) || document.getElementById('plRef')?.value.trim() || state.booking.bookingRef || ('#JR-' + Math.floor(1000 + Math.random() * 9000));
    const amtVal = (prefill && prefill.amount) || Number(document.getElementById('plAmount')?.value) || v.total || 123;
    const nameVal = (prefill && prefill.name) || document.getElementById('plName')?.value.trim() || pass.fullName || (state.currentUser?.name) || '';
    const emailVal = (prefill && prefill.email) || document.getElementById('plEmail')?.value.trim() || pass.email || (state.currentUser?.email) || '';
    const phoneVal = (prefill && prefill.phone) || document.getElementById('plPhone')?.value.trim() || pass.phone || (state.currentUser?.phone) || '';
    const pickupVal = (prefill && prefill.pickup) || document.getElementById('plPickup')?.value.trim() || state.booking.pickup || 'Biggleswade, Central Bedfordshire, SG18';
    const dropoffVal = (prefill && prefill.dropoff) || document.getElementById('plDropoff')?.value.trim() || state.booking.dropoff || 'London Heathrow Terminal 5';
    const dateVal = (prefill && prefill.date) || document.getElementById('plDate')?.value || state.booking.date || new Date().toISOString().split('T')[0];
    const timeVal = (prefill && prefill.time) || document.getElementById('plTime')?.value || state.booking.time || '04:30';
    const vehVal = (prefill && prefill.vehicle) || v.name || '4 Seater';

    const setVal = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined && val !== null) el.value = val; };
    setVal('plRef', refVal);
    setVal('plAmount', Number(amtVal).toFixed(2));
    setVal('plName', nameVal);
    setVal('plEmail', emailVal);
    setVal('plPhone', phoneVal);
    setVal('plPickup', pickupVal);
    setVal('plDropoff', dropoffVal);
    setVal('plDate', dateVal);
    setVal('plTime', timeVal);
    const vehSel = document.getElementById('plVehicle');
    if (vehSel) {
      const matchedOpt = Array.from(vehSel.options || []).find(o => vehVal.toLowerCase().includes(o.value.toLowerCase()));
      if (matchedOpt) vehSel.value = matchedOpt.value;
    }

    const strip = document.getElementById('payLinkSummaryStrip');
    const sRef = document.getElementById('plSummaryRef');
    const sRoute = document.getElementById('plSummaryRoute');
    if (strip) strip.style.display = 'flex';
    if (sRef) sRef.textContent = refVal;
    if (sRoute) sRoute.textContent = `${pickupVal.split(',')[0]} → ${dropoffVal.split(',')[0]}`;
    syncPayLinkButtonAmount();
  }

  function readPayLinkFormRecord() {
    const ref = (document.getElementById('plRef')?.value || '').trim() || ('#JR-' + Math.floor(1000 + Math.random() * 9000));
    const amount = Number(document.getElementById('plAmount')?.value || 0);
    return {
      ref,
      customer_name: (document.getElementById('plName')?.value || '').trim() || 'Online Customer',
      customer_email: (document.getElementById('plEmail')?.value || '').trim(),
      customer_phone: (document.getElementById('plPhone')?.value || '').trim() || 'Not provided',
      pickup: (document.getElementById('plPickup')?.value || '').trim() || 'Central Bedfordshire',
      dropoff: (document.getElementById('plDropoff')?.value || '').trim() || 'UK Airport Terminal',
      date: (document.getElementById('plDate')?.value || '').trim() || new Date().toISOString().split('T')[0],
      time: (document.getElementById('plTime')?.value || '').trim() || '04:30',
      passengers: 2,
      luggage: 2,
      vehicle: (document.getElementById('plVehicle')?.value || '').trim() || '4 Seater',
      amount: Number.isFinite(amount) && amount > 0 ? Number(amount.toFixed(2)) : 0,
      status: 'Confirmed',
      payment_status: 'Paid',
      payment_method: 'Payment Link',
      assigned_driver: 'To Be Assigned by Booking Desk',
      active: true
    };
  }

  async function generateStandalonePaymentLink() {
    const rec = readPayLinkFormRecord();
    if (!rec.amount || rec.amount <= 0) {
      showToast('Please enter a valid fare amount (£) first.');
      return null;
    }
    const btn = document.getElementById('btnCreateStandalonePayLink');
    const orig = btn ? btn.textContent : '🔗 Generate Shareable Payment Link to Send';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Generating Payment Link...';
    }
    const data = await requestPaymentLinkFromServer(rec);
    if (btn) {
      btn.disabled = false;
      btn.textContent = orig;
    }
    const finalUrl = data?.paymentLinkUrl || buildClientPaymentLinkUrl(rec);
    try {
      const gwLabel = state.paymentGateway === 'stripe' ? 'Stripe Payment Link' : 'SumUp Payment Link';
      await insertPayment({
        booking_ref: rec.ref,
        customer_name: rec.customer_name || 'Online Customer',
        customer_email: rec.customer_email || '',
        amount: Number(rec.amount) || 0,
        status: 'Pending',
        method: gwLabel,
        route: `${rec.pickup || ''} → ${rec.dropoff || ''}`.trim(),
        notes: 'Standalone shareable payment link generated — awaiting payment'
      });
      await insertNotification({
        ntf_id: `PLK-${Date.now().toString().slice(-6)}`,
        title: `🔗 Payment Link Sent (${rec.ref})`,
        message: `${rec.customer_name || 'Customer'} • £${Number(rec.amount || 0).toFixed(2)} via ${gwLabel} (${rec.pickup} → ${rec.dropoff})`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        type: 'payment',
        read: false
      });
    } catch (_) {}
    populateShareLinkButtons(finalUrl, rec, {
      input: 'standalonePayLinkUrl',
      wrap: 'standalonePayLinkResult',
      open: 'btnStandaloneLinkOpen',
      wa: 'btnStandaloneLinkWhatsApp',
      email: 'btnStandaloneLinkEmail'
    });
    showToast('🔗 Shareable Payment Link created & saved to Admin Panel! Send it via WhatsApp or Email.');
    return finalUrl;
  }

  function copyStandalonePaymentLink() {
    const el = document.getElementById('standalonePayLinkUrl');
    if (el) {
      el.select?.();
      copyTextToClipboard(el.value, 'Payment link');
    }
  }

  // Customer pays directly through the Payment Link checkout page (SumUp primary or Stripe)
  async function submitPaymentLinkCheckout(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const rec = readPayLinkFormRecord();
    if (!rec.amount || rec.amount <= 0) {
      showToast('Please enter a valid payment amount.');
      return;
    }

    const isSumUp = state.paymentGateway !== 'stripe';
    const btn = document.getElementById('btnPayLinkSubmit');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>⏳ Opening Secure ${isSumUp ? 'SumUp' : 'Stripe'} Payment Link...</span>`;
    }

    const originBase = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null')
      ? window.location.origin
      : 'http://localhost:5173';

    if (isSumUp) {
      let sumupData = null;
      try {
        const resp = await fetch('/api/sumup-create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookingRef: rec.ref,
            amountGbp: rec.amount,
            vehicleName: rec.vehicle,
            pickup: rec.pickup,
            dropoff: rec.dropoff,
            date: rec.date,
            time: rec.time,
            customerEmail: rec.customer_email,
            customerName: rec.customer_name,
            customerPhone: rec.customer_phone,
            passengers: rec.passengers,
            paymentVia: 'payment_link',
            origin: originBase
          })
        });
        if (resp.ok) {
          sumupData = await resp.json();
        } else {
          const errPayload = await resp.json().catch(() => ({}));
          throw new Error(errPayload.error || `SumUp payment link error (${resp.status})`);
        }
      } catch (err) {
        if (typeof window !== 'undefined' && (!window.location || window.location.protocol === 'file:' || err.message.includes('Failed to fetch'))) {
          sumupData = {
            ok: true,
            provider: 'sumup',
            mode: 'local_test_sandbox',
            configured: false,
            checkoutId: `sumup_local_${rec.ref.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
            bookingRef: rec.ref
          };
        } else {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = origHtml;
          }
          showToast(err.message || 'Could not start SumUp Payment Link checkout.');
          return;
        }
      }

      try {
        sessionStorage.setItem(SUMUP_PENDING_KEY, JSON.stringify({
          bookingRecord: rec,
          checkoutId: sumupData?.checkoutId || null,
          paymentVia: 'payment_link',
          gateway: 'sumup',
          createdAt: Date.now()
        }));
      } catch (_) {}

      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }

      if (sumupData && sumupData.configured && sumupData.hostedCheckoutUrl) {
        window.location.href = sumupData.hostedCheckoutUrl;
        return;
      }

      if (sumupData && sumupData.staticPaymentLinkUrl) {
        try { window.open(sumupData.staticPaymentLinkUrl, '_blank', 'noopener,noreferrer'); } catch (_) {}
      }

      openSandboxCheckoutModal({
        gateway: 'sumup',
        bookingRecord: rec,
        checkoutId: (sumupData && sumupData.checkoutId) || `sumup_local_${rec.ref.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
        paymentVia: 'payment_link',
        staticPaymentLinkUrl: sumupData?.staticPaymentLinkUrl || null
      });
      return;
    }

    try {
      sessionStorage.setItem(STRIPE_PENDING_KEY, JSON.stringify({
        bookingRecord: rec,
        paymentVia: 'payment_link',
        createdAt: Date.now()
      }));
    } catch (_) {}

    let sessionData = null;
    try {
      const resp = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef: rec.ref,
          amountGbp: rec.amount,
          vehicleName: rec.vehicle,
          pickup: rec.pickup,
          dropoff: rec.dropoff,
          date: rec.date,
          time: rec.time,
          customerEmail: rec.customer_email,
          customerName: rec.customer_name,
          customerPhone: rec.customer_phone,
          passengers: rec.passengers,
          paymentVia: 'payment_link',
          origin: originBase
        })
      });
      if (resp.ok) {
        sessionData = await resp.json();
      } else {
        const errPayload = await resp.json().catch(() => ({}));
        throw new Error(errPayload.error || `Payment checkout error (${resp.status})`);
      }
    } catch (err) {
      if (typeof window !== 'undefined' && (!window.location || window.location.protocol === 'file:' || err.message.includes('Failed to fetch'))) {
        sessionData = {
          ok: true,
          mode: 'local_test_sandbox',
          configured: false,
          sessionId: `cs_test_local_${rec.ref.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
          bookingRef: rec.ref
        };
      } else {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }
        showToast(err.message || 'Could not start Payment Link checkout.');
        return;
      }
    }

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }

    if (sessionData && sessionData.configured && sessionData.url) {
      window.location.href = sessionData.url;
      return;
    }

    openSandboxCheckoutModal({
      gateway: 'stripe',
      bookingRecord: rec,
      sessionId: (sessionData && sessionData.sessionId) || `cs_test_local_${rec.ref.replace(/[^A-Za-z0-9_-]/g, '')}_${Date.now()}`,
      paymentVia: 'payment_link'
    });
  }

  // Handle redirect return from SumUp Hosted Checkout (?sumup_status=return&ref=...&via=...)
  async function handleSumUpCheckoutReturn() {
    if (typeof window === 'undefined' || !window.location) return false;
    const params = new URLSearchParams(window.location.search || '');
    const sumupStatus = params.get('sumup_status');
    if (!sumupStatus) return false;

    const refParam = params.get('ref');
    const viaParam = params.get('via') || '';
    const isViaPayLink = viaParam === 'payment_link';

    let savedPending = null;
    try {
      savedPending = JSON.parse(sessionStorage.getItem(SUMUP_PENDING_KEY) || 'null');
    } catch (_) {}

    const checkoutId = params.get('checkout_id') || params.get('id') || savedPending?.checkoutId || '';

    try {
      window.history.replaceState(null, '', `${window.location.pathname}#${isViaPayLink ? 'pay-link' : 'payment'}`);
    } catch (_) {}

    navigateTo(isViaPayLink ? 'pay-link' : 'payment');

    if (!checkoutId) {
      showToast('Returned from SumUp. If payment completed, confirmation email is sent automatically.');
      return 'missing_id';
    }

    let verifyData = null;
    try {
      const resp = await fetch(`/api/sumup-verify-checkout?checkout_id=${encodeURIComponent(checkoutId)}`);
      if (resp.ok) verifyData = await resp.json();
    } catch (_) {}

    if (!verifyData || !verifyData.ok || !verifyData.paid) {
      const statusText = verifyData?.status || 'PENDING';
      showToast(`SumUp payment status: ${statusText}. Please complete payment or call 01767 601-601.`);
      return 'unpaid';
    }

    let pendingRecord = savedPending?.bookingRecord || null;
    if (!pendingRecord) {
      pendingRecord = buildCurrentBookingRecord(verifyData.bookingRef || refParam || '#JR-SUMUP');
      if (verifyData.amountTotalGbp) pendingRecord.amount = verifyData.amountTotalGbp;
    }

    try { sessionStorage.removeItem(SUMUP_PENDING_KEY); } catch (_) {}

    const methodLabel = isViaPayLink
      ? `SumUp Payment Link (${verifyData.paymentMethodLabel || 'SumUp'})`
      : (verifyData.paymentMethodLabel || 'SumUp Hosted Checkout');
    await finalizeConfirmedBooking(pendingRecord, methodLabel);
    return 'paid';
  }

  // Handle redirect return from checkout.stripe.com (?stripe_status=success|cancelled&session_id=...)
  async function handleStripeCheckoutReturn() {
    if (typeof window === 'undefined' || !window.location) return false;
    const params = new URLSearchParams(window.location.search || '');
    const stripeStatus = params.get('stripe_status');
    const sessionId = params.get('session_id');
    const refParam = params.get('ref');
    const viaParam = params.get('via') || '';
    const isViaPayLink = viaParam === 'payment_link';

    if (!stripeStatus) return false;

    try {
      window.history.replaceState(null, '', `${window.location.pathname}#${isViaPayLink ? 'pay-link' : 'payment'}`);
    } catch (err) {}

    if (stripeStatus === 'cancelled') {
      try { sessionStorage.removeItem(STRIPE_PENDING_KEY); } catch (err) {}
      navigateTo(isViaPayLink ? 'pay-link' : 'payment');
      showToast('Stripe Checkout was cancelled. You can resume payment anytime.');
      return 'cancelled';
    }

    if (stripeStatus === 'success' && sessionId) {
      navigateTo(isViaPayLink ? 'pay-link' : 'payment');
      let verifyData = null;
      try {
        const resp = await fetch(`/api/verify-checkout-session?session_id=${encodeURIComponent(sessionId)}`);
        if (resp.ok) verifyData = await resp.json();
      } catch (err) {}

      if (!verifyData || !verifyData.ok || !verifyData.paid) {
        showToast('Unable to verify Stripe payment session. Please contact dispatch.');
        return 'failed';
      }

      let pendingRecord = null;
      try {
        const saved = JSON.parse(sessionStorage.getItem(STRIPE_PENDING_KEY) || 'null');
        if (saved && saved.bookingRecord) pendingRecord = saved.bookingRecord;
      } catch (err) {}

      if (!pendingRecord) {
        const meta = verifyData.metadata || {};
        pendingRecord = buildCurrentBookingRecord(meta.booking_ref || refParam || '#JR-PAID');
        if (meta.pickup) pendingRecord.pickup = meta.pickup;
        if (meta.dropoff) pendingRecord.dropoff = meta.dropoff;
        if (meta.date) pendingRecord.date = meta.date;
        if (meta.time) pendingRecord.time = meta.time;
        if (meta.vehicle) pendingRecord.vehicle = meta.vehicle;
        if (meta.customer_name) pendingRecord.customer_name = meta.customer_name;
        if (meta.customer_email) pendingRecord.customer_email = meta.customer_email;
        if (meta.customer_phone) pendingRecord.customer_phone = meta.customer_phone;
        if (verifyData.amountTotalGbp) pendingRecord.amount = verifyData.amountTotalGbp;
      }

      try { sessionStorage.removeItem(STRIPE_PENDING_KEY); } catch (err) {}
      const methodLabel = isViaPayLink || verifyData.metadata?.payment_via === 'payment_link'
        ? `Stripe Payment Link (${verifyData.paymentMethodLabel || 'Card'})`
        : (verifyData.paymentMethodLabel || 'Stripe Checkout');
      await finalizeConfirmedBooking(pendingRecord, methodLabel);
      return 'paid';
    }

    return false;
  }

  function closeSuccessModal() {
    const modal = document.getElementById('modalBookingSuccess');
    if (modal) modal.classList.remove('show');
  }

  function goToDashboardAfterBooking() {
    closeSuccessModal();
    navigateTo('dashboard');
    loadDashboardFromSupabase();
    showToast('Welcome to your Dashboard! Your transfer is scheduled.');
  }

  // Rebooking Actions in Dashboard
  function rebookTrip(pickup, dropoff, fare) {
    state.booking.pickup = pickup;
    state.booking.dropoff = dropoff;
    showToast(`Rebooking journey: ${pickup} → ${dropoff}`);
    navigateTo('select-vehicle');
  }

  function rebookLastTrip() {
    const recent = (state.bookingsCache && state.bookingsCache[0]) || (state.admin.bookings && state.admin.bookings[0]);
    if (recent && recent.pickup && recent.dropoff) {
      rebookTrip(recent.pickup, recent.dropoff, Number(recent.amount) || 0);
    } else {
      showToast('Enter your journey route below to book a transfer.');
      navigateTo('select-vehicle');
    }
  }

  function showDashboardTab(tabName, btn) {
    document.querySelectorAll('.dash-nav-item').forEach(b => {
      if (b.getAttribute('data-tab') === tabName) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
    document.querySelectorAll('.dash-m-tab').forEach(b => {
      if (b.getAttribute('data-tab') === tabName) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    if (tabName === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tabName === 'history') {
      const hist = document.getElementById('dashHistoryCard');
      if (hist) hist.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (tabName === 'profile') {
      openProfileModal();
    } else if (tabName === 'payments') {
      openPaymentsModal();
    } else if (tabName === 'help') {
      openLiveSupport();
    }
  }

  /* ============================================================== */
  /* PASSENGER PROFILE MANAGEMENT                                   */
  /* ============================================================== */

  function openProfileModal() {
    const modal = document.getElementById('modalProfile');
    if (!modal) return;

    const u = state.currentUser;
    if (!u || u.isLoggedIn === false) {
      openAuthModal('signin');
      return;
    }

    const elInitials = document.getElementById('profAvatarCircle');
    const elName = document.getElementById('profDisplayName');
    const elTier = document.getElementById('profBadgeTier');
    const inpName = document.getElementById('usrProfName');
    const inpEmail = document.getElementById('usrProfEmail');
    const inpPhone = document.getElementById('usrProfPhone');
    const inpAddress = document.getElementById('usrProfAddress');
    const inpNotes = document.getElementById('usrProfNotes');

    const initials = (u.name || 'Client')
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    if (elInitials) elInitials.textContent = initials;
    if (elName) elName.textContent = u.name;
    if (elTier) elTier.textContent = u.tier === 'Corporate' ? 'Corporate Account' : (u.isAdmin ? 'Executive Super Admin' : 'Verified Passenger');
    if (inpName) inpName.value = u.name || '';
    if (inpEmail) inpEmail.value = u.email || '';
    if (inpPhone) inpPhone.value = u.phone || '';
    if (inpAddress) inpAddress.value = u.location || '';
    if (inpNotes) inpNotes.value = u.notes || '';

    modal.classList.add('show');
  }

  function closeProfileModal() {
    const modal = document.getElementById('modalProfile');
    if (modal) modal.classList.remove('show');
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSaveProfile');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Saving profile...</span>';
    }

    const name = document.getElementById('usrProfName')?.value.trim() || state.currentUser.name;
    const email = document.getElementById('usrProfEmail')?.value.trim() || state.currentUser.email;
    const phone = document.getElementById('usrProfPhone')?.value.trim() || state.currentUser.phone;
    const address = document.getElementById('usrProfAddress')?.value.trim() || '';
    const notes = document.getElementById('usrProfNotes')?.value.trim() || '';

    if (!state.currentUser) {
      state.currentUser = { id: 'usr-' + Date.now(), isLoggedIn: true };
    }
    state.currentUser.name = name;
    state.currentUser.email = email;
    state.currentUser.phone = phone;
    state.currentUser.location = address;
    state.currentUser.notes = notes;

    try {
      localStorage.setItem('jos_current_user', JSON.stringify(state.currentUser));

      if (state.admin && state.admin.users) {
        const u = state.admin.users.find(x => x.id === state.currentUser.id || x.email === state.currentUser.email);
        if (u) {
          u.name = name;
          u.email = email;
          u.phone = phone;
          u.location = address;
          u.notes = notes;
          saveAdminUsers();
        }
      }

      // Sync to Supabase in background
      try {
        await updateProfile(state.currentUser.id, {
          name,
          email,
          phone,
          location: address,
          notes
        });
      } catch (err) {}

      updateUserUI();
      showToast('Passenger profile & transfer preferences updated!');
      closeProfileModal();
    } catch (err) {
      console.error('Error saving profile:', err);
      showToast('Profile updated locally.');
      closeProfileModal();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  /* ============================================================== */
  /* PAYMENTS & INVOICES MODAL                                      */
  /* ============================================================== */

  async function openPaymentsModal() {
    const modal = document.getElementById('modalPayments');
    if (!modal) return;

    modal.classList.add('show');
    const container = document.getElementById('paymentsListContainer');
    if (!container) return;

    container.innerHTML = `<div style="text-align: center; padding: 24px; color: var(--color-text-muted);"><span>⏳ Fetching payment transactions...</span></div>`;

    try {
      let payments = await fetchPayments();
      if (!Array.isArray(payments)) payments = [];

      const u = state.currentUser;
      const isAdmin = isAuthorizedAdminSession();
      if (!isAdmin && u && u.email) {
        const userEmail = String(u.email).trim().toLowerCase();
        payments = payments.filter(p => String(p.customer_email || '').trim().toLowerCase() === userEmail);
      }

      if (payments.length === 0) {
        const userBookings = state.bookingsCache || [];
        if (userBookings.length > 0) {
          payments = userBookings.map(b => ({
            id: b.id || b.ref,
            booking_ref: b.ref,
            amount: Number(b.amount) || 0,
            status: b.payment_status || 'Paid',
            method: b.payment_method || 'Online Payment',
            created_at: b.created_at || b.date,
            pickup: b.pickup,
            dropoff: b.dropoff,
            vehicle: b.vehicle,
            date: b.date,
            time: b.time
          }));
        }
      }

      if (payments.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 28px 16px; color: var(--color-text-muted);"><span style="font-size:1.6rem; display:block; margin-bottom:6px;">💳</span><strong>No payment transactions yet</strong><p style="font-size:0.84rem; margin-top:4px;">Your receipts and paid booking invoices will appear here automatically.</p></div>`;
        return;
      }

      container.innerHTML = payments.map(p => {
        const amt = Number(p.amount) || 0;
        const ref = p.booking_ref || p.txn_id || 'RECEIPT';
        const method = p.method || p.payment_method || 'SumUp Checkout';
        const dateStr = p.date || (p.created_at ? new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent');
        const pickup = (p.pickup || 'Central Bedfordshire').replace(/'/g, "\\'");
        const dropoff = (p.dropoff || 'UK Airport Terminal').replace(/'/g, "\\'");
        const vehicle = (p.vehicle || '4 Seater').replace(/'/g, "\\'");
        const dateVal = p.date || dateStr;
        const timeVal = p.time || '';

        return `
          <div class="payment-tx-card">
            <div class="payment-tx-left">
              <div class="payment-tx-icon">💳</div>
              <div class="payment-tx-details">
                <strong>${escapeHtml(ref)} &bull; £${amt.toFixed(2)}</strong>
                <span>${escapeHtml(method)} &bull; ${escapeHtml(dateStr)}</span>
              </div>
            </div>
            <div class="payment-tx-right">
              <span class="badge-status badge-completed">${escapeHtml(p.status || 'Paid')}</span>
              <button type="button" class="btn btn-outline btn-xs" onclick="App.viewReceipt('${escapeHtml(ref)}', '${pickup}', '${dropoff}', ${amt}, '${dateVal}', '${timeVal}', '${vehicle}')" title="View VAT Invoice">🧾 Invoice</button>
            </div>
          </div>
        `;
      }).join('');
    } catch (err) {
      console.error('Error loading payments:', err);
      container.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--color-danger);">Unable to load transactions.</div>`;
    }
  }

  function closePaymentsModal() {
    const modal = document.getElementById('modalPayments');
    if (modal) modal.classList.remove('show');
  }

  /* ============================================================== */
  /* RECEIPT & INVOICE VIEWER                                       */
  /* ============================================================== */

  function viewReceipt(ref, pickup, dropoff, fare, date, time, vehicle) {
    const modal = document.getElementById('modalReceipt');
    if (!modal) return;

    const elRef = document.getElementById('recModalRef');
    const elDate = document.getElementById('recModalDate');
    const elPickup = document.getElementById('recModalPickup');
    const elDropoff = document.getElementById('recModalDropoff');
    const elVehicle = document.getElementById('recModalVehicle');
    const elTotal = document.getElementById('recModalTotal');

    if (elRef) elRef.textContent = ref;
    if (elDate) elDate.textContent = `${date || 'Scheduled'}, ${time || '04:30 AM'}`;
    if (elPickup) elPickup.textContent = pickup;
    if (elDropoff) elDropoff.textContent = dropoff;
    if (elVehicle) elVehicle.textContent = vehicle || '4 Seater';
    const numFare = Number(fare) || 75;
    if (elTotal) elTotal.textContent = `£${numFare.toFixed(2)}`;

    modal.classList.add('show');
  }

  function closeReceiptModal() {
    const modal = document.getElementById('modalReceipt');
    if (modal) modal.classList.remove('show');
  }

  /* ============================================================== */
  /* LIVE TRIP AMENDMENT & MANAGE MODAL                             */
  /* ============================================================== */

  function showManageTripModal(bookingRef) {
    const modal = document.getElementById('modalManageTrip');
    if (!modal) return;

    const allBookings = state.admin.bookings && state.admin.bookings.length > 0 
      ? state.admin.bookings 
      : (state.bookingsCache || []);
    
    let target = null;
    if (bookingRef) {
      const cleanRef = String(bookingRef).replace('#', '');
      target = allBookings.find(b => String(b.ref).replace('#', '') === cleanRef);
    }
    if (!target) {
      target = allBookings.find(b => b.status !== 'Completed' && b.status !== 'Cancelled') || allBookings[0];
    }

    if (target) {
      const elRoute = document.getElementById('mTripRoute');
      const elTime = document.getElementById('mTripTime');
      const elDriver = document.getElementById('mTripDriver');
      const elVehicle = document.getElementById('mTripVehicle');
      const elStatus = document.getElementById('mTripStatus');
      const elHidden = document.getElementById('mTripRefHidden');
      const elFlight = document.getElementById('mTripFlight');
      const elNotes = document.getElementById('mTripNotes');

      if (elRoute) elRoute.textContent = `${target.pickup} → ${target.dropoff}`;
      if (elTime) elTime.textContent = `${formatDateDisplay(target.date)}, ${target.time || '04:30 AM'}`;
      if (elDriver) elDriver.textContent = target.assigned_driver || 'Pending Dispatch Assignment';
      if (elVehicle) elVehicle.textContent = target.vehicle || 'Executive Chauffeur Fleet';
      if (elStatus) {
        elStatus.textContent = target.status || 'Confirmed';
        elStatus.className = `badge-status badge-${(target.status || 'confirmed').toLowerCase()}`;
      }
      if (elHidden) elHidden.value = target.ref || '';
      if (elFlight) elFlight.value = target.flight_number || target.flight || '';
      if (elNotes) elNotes.value = target.admin_notes || (Array.isArray(target.special_requests) ? target.special_requests.join(', ') : '') || '';
    }

    modal.classList.add('show');
  }

  function closeManageTripModal() {
    const modal = document.getElementById('modalManageTrip');
    if (modal) modal.classList.remove('show');
  }

  async function handleManageTripSave(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSaveTripAmendments');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Saving amendments...</span>';
    }

    const ref = document.getElementById('mTripRefHidden')?.value;
    const flight = document.getElementById('mTripFlight')?.value.trim();
    const notes = document.getElementById('mTripNotes')?.value.trim();

    try {
      if (ref) {
        await updateBooking(ref, {
          flight_number: flight,
          admin_notes: notes
        });
      }

      if (state.admin && state.admin.bookings) {
        const local = state.admin.bookings.find(b => b.ref === ref || String(b.ref).replace('#', '') === String(ref).replace('#', ''));
        if (local) {
          local.flight_number = flight;
          local.admin_notes = notes;
        }
      }

      showToast('Journey amendments saved and dispatched to operations team!');
      closeManageTripModal();
      await loadDashboardFromSupabase();
    } catch (err) {
      console.error('Error saving trip amendments:', err);
      showToast('Trip amendments saved locally.');
      closeManageTripModal();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  function openLiveSupport() {
    const modal = document.getElementById('modalLiveSupport');
    if (modal) {
      modal.classList.add('show');
    } else {
      showToast('Connecting you with 24/7 UK Dispatch Support on 01767 601-601 / 01462 677-677...');
    }
  }

  function closeLiveSupportModal() {
    const modal = document.getElementById('modalLiveSupport');
    if (modal) modal.classList.remove('show');
  }

  /* ============================================================== */
  /* PASSENGER AUTHENTICATION (SIGN IN, SIGN UP, SIGN OUT)          */
  /* ============================================================== */

  function openAuthModal(tab = 'signin') {
    const modal = document.getElementById('modalAuth');
    if (!modal) return;
    switchAuthTab(tab);
    modal.classList.add('show');
  }

  function closeAuthModal() {
    const modal = document.getElementById('modalAuth');
    if (modal) modal.classList.remove('show');
  }

  function switchAuthTab(tab) {
    const tabSignIn = document.getElementById('tabBtnSignIn');
    const tabSignUp = document.getElementById('tabBtnSignUp');
    const formSignIn = document.getElementById('formSignIn');
    const formSignUp = document.getElementById('formSignUp');
    const formForgot = document.getElementById('formForgot');
    const title = document.getElementById('authModalTitle');

    if (tab === 'signin') {
      if (tabSignIn) tabSignIn.classList.add('active');
      if (tabSignUp) tabSignUp.classList.remove('active');
      if (formSignIn) formSignIn.style.display = 'block';
      if (formSignUp) formSignUp.style.display = 'none';
      if (formForgot) formForgot.style.display = 'none';
      if (title) title.textContent = 'Passenger Portal';
    } else if (tab === 'signup') {
      if (tabSignIn) tabSignIn.classList.remove('active');
      if (tabSignUp) tabSignUp.classList.add('active');
      if (formSignIn) formSignIn.style.display = 'none';
      if (formSignUp) formSignUp.style.display = 'block';
      if (formForgot) formForgot.style.display = 'none';
      if (title) title.textContent = 'Create Account';
    } else if (tab === 'forgot') {
      if (tabSignIn) tabSignIn.classList.remove('active');
      if (tabSignUp) tabSignUp.classList.remove('active');
      if (formSignIn) formSignIn.style.display = 'none';
      if (formSignUp) formSignUp.style.display = 'none';
      if (formForgot) formForgot.style.display = 'block';
      if (title) title.textContent = 'Reset Password';
    }
  }

  let pendingAdminPinTarget = 'admin';

  function openAdminPinModal(targetView = 'admin') {
    if (!isAuthorizedAdminSession()) {
      showToast('🔒 Authorized administrator sign-in required.');
      return navigateTo('signin');
    }
    pendingAdminPinTarget = targetView || 'admin';
    const modal = document.getElementById('modalAdminPin');
    const errEl = document.getElementById('adminPinError');
    const pinInput = document.getElementById('adminPinInput');
    const emailEl = document.getElementById('adminPinEmailDisplay');
    if (errEl) {
      errEl.style.display = 'none';
      errEl.textContent = '';
    }
    if (pinInput) {
      pinInput.value = '';
    }
    if (emailEl && state.currentUser) {
      emailEl.textContent = state.currentUser.email;
    }
    if (modal) {
      modal.classList.add('show');
      setTimeout(() => pinInput?.focus(), 60);
    }
  }

  function closeAdminPinModal() {
    const modal = document.getElementById('modalAdminPin');
    if (modal) modal.classList.remove('show');
    const pinInput = document.getElementById('adminPinInput');
    if (pinInput) pinInput.value = '';
  }

  function handleAdminPinSubmit(e) {
    e.preventDefault();
    if (!isAuthorizedAdminSession()) {
      closeAdminPinModal();
      showToast('🔒 Session expired. Please sign in again.');
      return navigateTo('signin');
    }

    const lockout = getAdminLockoutState();
    const errEl = document.getElementById('adminPinError');
    if (lockout.lockedUntil && lockout.lockedUntil > Date.now()) {
      const minsLeft = Math.ceil((lockout.lockedUntil - Date.now()) / 60000);
      const msg = `⏳ Too many failed attempts. Security verification locked for ${minsLeft} minute(s).`;
      if (errEl) {
        errEl.textContent = msg;
        errEl.style.display = 'block';
      }
      showToast(msg);
      return;
    }

    const pinInput = document.getElementById('adminPinInput');
    const enteredPin = pinInput ? pinInput.value.trim() : '';

    if (!verifyAdminPinCode(enteredPin)) {
      const fail = recordAdminFailedAttempt();
      const msg = fail.lockedUntil
        ? '⛔ Maximum attempts reached. Admin access locked for 5 minutes.'
        : `❌ Invalid 6-digit Security PIN. (${fail.remaining} attempt${fail.remaining === 1 ? '' : 's'} remaining)`;
      if (errEl) {
        errEl.textContent = msg;
        errEl.style.display = 'block';
      }
      if (pinInput) {
        pinInput.value = '';
        pinInput.focus();
      }
      showToast(msg);
      return;
    }

    clearAdminFailedAttempts();
    setAdminPanelUnlocked(state.currentUser.email);
    closeAdminPinModal();
    updateUserUI();
    updateSignInPageView();
    showToast(`🛡️ Security PIN verified. Entering Dispatch Control Center...`);
    navigateTo(pendingAdminPinTarget || 'admin');
  }

  function lockAdminSession() {
    stopAdminRealtimeSync();
    clearAdminPanelUnlock();
    document.body.classList.remove('in-admin-portal');
    const admSidebar = document.getElementById('admSidebar');
    if (admSidebar) admSidebar.classList.remove('open');
    updateUserUI();
    updateSignInPageView();
    showToast('🔒 Dispatch Control Center locked. Security PIN required to re-enter.');
    navigateTo('home');
  }

  async function authenticateUserLogin(email, password, remember = true) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) {
      showToast('Please enter a valid email address.');
      return { ok: false };
    }

    const isAllowlistedAdmin = isAllowedAdminEmail(cleanEmail);

    // Block unverified/legacy admin emails & enforce strict password check for allowlisted admin
    if (isAllowlistedAdmin) {
      const lockout = getAdminLockoutState();
      if (lockout.lockedUntil && lockout.lockedUntil > Date.now()) {
        const minsLeft = Math.ceil((lockout.lockedUntil - Date.now()) / 60000);
        showToast(`⏳ Admin login temporarily locked. Try again in ${minsLeft} minute(s).`);
        return { ok: false, locked: true };
      }

      const validPwd = await verifyAdminPassword(cleanEmail, password);
      if (!validPwd) {
        const fail = recordAdminFailedAttempt();
        showToast(
          fail.lockedUntil
            ? '⛔ Too many failed admin login attempts. Locked for 5 minutes.'
            : `❌ Invalid administrator password. (${fail.remaining} attempt${fail.remaining === 1 ? '' : 's'} remaining)`
        );
        return { ok: false, invalidPassword: true };
      }
      clearAdminFailedAttempts();
    }

    let user = state.admin.users.find(u => (u.email || '').toLowerCase() === cleanEmail);
    if (!user) {
      const supProfile = await fetchProfileByEmail(cleanEmail);
      if (supProfile) {
        user = {
          id: supProfile.id || 'usr-' + Date.now(),
          name: supProfile.name || cleanEmail.split('@')[0],
          email: supProfile.email || email,
          phone: supProfile.phone || '+44 7700 900000',
          tier: isAllowlistedAdmin ? (supProfile.tier || 'Executive Super Admin') : (supProfile.tier === 'Executive Super Admin' ? 'Standard' : (supProfile.tier || 'Standard')),
          role: isAllowlistedAdmin ? 'admin' : 'customer',
          isAdmin: isAllowlistedAdmin,
          status: supProfile.status || 'Active',
          location: supProfile.address || supProfile.location || 'Central Bedfordshire, UK',
          notes: supProfile.notes || '',
          rides: Number(supProfile.trips_count || supProfile.rides || 0),
          spent: Number(supProfile.total_spent || supProfile.spent || 0)
        };
      } else {
        const generatedName = isAllowlistedAdmin
          ? "Jo's Rural Cars Admin"
          : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        user = {
          id: isAllowlistedAdmin ? 'bcc5fd7b-94ab-46b5-bb10-d8ef3b71bf10' : 'usr-' + Date.now(),
          name: generatedName || 'Valued Passenger',
          email: cleanEmail,
          phone: isAllowlistedAdmin ? '01767 601-601' : '',
          tier: isAllowlistedAdmin ? 'Executive Super Admin' : 'Standard',
          role: isAllowlistedAdmin ? 'admin' : 'customer',
          isAdmin: isAllowlistedAdmin,
          status: 'Active',
          location: 'Central Bedfordshire, UK',
          notes: isAllowlistedAdmin ? 'Dispatch Operations Administrator' : 'Signed in via passenger portal',
          rides: 0,
          spent: 0
        };
        if (!isAllowlistedAdmin) {
          try {
            const upRes = await upsertProfileByEmail({
              name: user.name,
              email: cleanEmail,
              phone: user.phone,
              address: user.location,
              role: 'customer',
              tier: 'Standard',
              status: 'Active',
              notes: user.notes
            });
            if (upRes?.data?.id) user.id = upRes.data.id;
          } catch (_) {}
        }
        state.admin.users.push(user);
        saveAdminUsers();
      }
    }

    if (isAllowlistedAdmin) {
      user.role = 'admin';
      user.isAdmin = true;
      user.tier = user.tier || 'Executive Super Admin';
    } else {
      user.role = 'customer';
      user.isAdmin = false;
      clearAdminPanelUnlock();
    }

    user.isLoggedIn = true;
    state.currentUser = user;
    if (remember !== false) {
      localStorage.setItem('jos_current_user', JSON.stringify(user));
    }

    state.booking.passenger.fullName = user.name || '';
    state.booking.passenger.email = user.email || '';
    state.booking.passenger.phone = (user.phone || '').replace('+44 ', '').replace('+44', '');

    updateUserUI();
    return { ok: true, user, isAdmin: isAllowlistedAdmin };
  }

  async function handleSignIn(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSubmitSignIn');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Verifying credentials...</span>';
    }

    const email = document.getElementById('loginEmail')?.value.trim() || '';
    const password = document.getElementById('loginPassword')?.value || '';
    const remember = document.getElementById('rememberMe')?.checked;

    try {
      const authRes = await authenticateUserLogin(email, password, remember);
      if (!authRes.ok) {
        const pwdEl = document.getElementById('loginPassword');
        if (pwdEl) {
          pwdEl.value = '';
          pwdEl.focus();
        }
        return;
      }

      closeAuthModal();

      if (authRes.isAdmin) {
        showToast(`🛡️ Password verified for ${authRes.user.name}. Enter Security PIN to unlock Dispatch Center.`);
        openAdminPinModal('admin');
      } else {
        showToast(`Welcome back, ${authRes.user.name}! You are now signed in.`);
        loadDashboardFromSupabase();
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      showToast('Error during sign-in. Please try again.');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  async function handleSignUp(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSubmitSignUp');
    const originalText = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Creating account...</span>';
    }

    const fullName = document.getElementById('regFullName')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim() || '';
    const phone = document.getElementById('regPhone')?.value.trim();

    if (isAllowedAdminEmail(email) || email.toLowerCase() === 'admin@example.com') {
      showToast('⛔ This email address is reserved for Dispatch Administration.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
      return;
    }

    try {
      const newUser = {
        id: 'usr-' + Date.now(),
        name: fullName,
        email,
        phone,
        tier: 'Standard',
        role: 'customer',
        isAdmin: false,
        status: 'Active',
        location: 'Central Bedfordshire / London',
        notes: 'Registered online via passenger portal',
        rides: 0,
        spent: 0,
        isLoggedIn: true
      };

      state.admin.users.push(newUser);
      saveAdminUsers();

      try {
        const upRes = await upsertProfileByEmail({
          name: fullName,
          email,
          phone,
          role: 'customer',
          tier: 'Standard',
          status: 'Active',
          address: 'Central Bedfordshire, UK',
          notes: 'Registered via web portal'
        });
        if (upRes?.data?.id) newUser.id = upRes.data.id;
        await insertNotification({
          ntf_id: `USR-${Date.now().toString().slice(-6)}`,
          title: `👤 New Customer Registered: ${fullName}`,
          message: `${fullName} (${email}${phone ? `, ${phone}` : ''}) created a passenger account.`,
          time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          type: 'user_signup',
          read: false
        });
      } catch (err) {}

      clearAdminPanelUnlock();
      state.currentUser = newUser;
      localStorage.setItem('jos_current_user', JSON.stringify(newUser));

      updateUserUI();
      closeAuthModal();
      showToast(`Welcome to Jo's Rural Cars, ${fullName}! Account created.`);
      loadDashboardFromSupabase();
    } catch (err) {
      console.error('Sign-up error:', err);
      showToast('Error during registration.');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }
    }
  }

  function handleForgotPassword(e) {
    e.preventDefault();
    const email = document.getElementById('forgotEmail')?.value.trim() || '';
    if (isAllowedAdminEmail(email)) {
      showToast('🔒 Administrator credentials can only be reset directly via HQ Security Operations.');
      switchAuthTab('signin');
      return;
    }
    showToast(`Password reset link dispatched to ${email || 'your email'}.`);
    switchAuthTab('signin');
  }

  function handleSignOut() {
    stopAdminRealtimeSync();
    clearAdminPanelUnlock();
    if (state.currentUser) {
      state.currentUser.isLoggedIn = false;
    }
    state.currentUser = null;
    localStorage.removeItem('jos_current_user');
    signOutSupabaseAuth();
    updateUserUI();
    updateSignInPageView();
    document.body.classList.remove('in-admin-portal');
    const admSidebar = document.getElementById('admSidebar');
    if (admSidebar) admSidebar.classList.remove('open');
    const mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileDrawer) mobileDrawer.classList.remove('open');
    showToast('You have been signed out.');
    navigateTo('home');
  }

  /* ============================================================== */
  /* GOOGLE OAUTH & SSO INTEGRATION METHODS                         */
  /* ============================================================== */

  let currentGoogleAuthContext = 'booking';

  async function handleGoogleSignIn(context = 'booking') {
    currentGoogleAuthContext = context;
    const isBooking = (context === 'booking');
    const btn = isBooking 
      ? document.getElementById('btnGoogleSignInPage') 
      : (document.getElementById('btnGoogleSignInModal') || document.getElementById('btnGoogleSignUpModal'));
    const origHtml = btn ? btn.innerHTML : '';

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `
        <span class="spinner-border spinner-border-sm" style="display:inline-block; width:16px; height:16px; border:2px solid #4285F4; border-top-color:transparent; border-radius:50%; animation:spin 0.8s linear infinite;" aria-hidden="true"></span>
        <span>Connecting to Google...</span>
      `;
    }

    try {
      // 1. Store intended destination in sessionStorage for post-redirect arrival
      try {
        sessionStorage.setItem('jos_auth_redirect', isBooking ? 'select-vehicle' : 'home');
      } catch (e) {}

      // 2. Initiate Supabase Google OAuth with clean origin/pathname (no hash fragment)
      const res = await signInWithGoogleOAuth(window.location.pathname || '/');
      
      // If Supabase returned a valid OAuth URL redirect, browser will navigate
      if (res && res.success && res.data && res.data.url) {
        return;
      }
      
      // 2. If provider is not enabled in Supabase or in offline/local testing,
      // present our interactive Google Account Chooser with helpful notice
      const showSetupNotice = Boolean(res && res.providerNotEnabled);
      openGoogleAccountChooser(context, showSetupNotice);
    } catch (err) {
      console.warn('Google sign-in exception:', err);
      openGoogleAccountChooser(context, true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    }
  }

  function openGoogleAccountChooser(context = 'booking', showSetupNotice = false) {
    currentGoogleAuthContext = context;
    const modal = document.getElementById('modalGoogleChooser');
    const notice = document.getElementById('googleSetupNotice');
    if (notice) {
      notice.style.display = showSetupNotice ? 'block' : 'none';
    }
    if (modal) modal.classList.add('show');
  }

  function toggleGoogleSetupInstructions() {
    const el = document.getElementById('googleSetupInstructions');
    if (el) {
      el.style.display = (el.style.display === 'none' || !el.style.display) ? 'block' : 'none';
    }
  }

  function closeGoogleAccountChooser() {
    const modal = document.getElementById('modalGoogleChooser');
    if (modal) modal.classList.remove('show');
  }

  async function selectGoogleAccount(accountData) {
    if (!accountData || !accountData.email) return;

    const cleanEmail = String(accountData.email).trim().toLowerCase();
    // Prevent unverified custom Google chooser from logging into restricted admin accounts
    if ((isAllowedAdminEmail(cleanEmail) || cleanEmail === 'admin@example.com') && !accountData.verifiedOAuth) {
      showToast('🔒 Administrator access requires email, password, and Security PIN verification.');
      return;
    }

    try {
      let user = state.admin.users.find(u => (u.email || '').toLowerCase() === cleanEmail);
      if (!user) {
        user = {
          id: 'usr-g-' + Date.now(),
          name: accountData.name || accountData.email.split('@')[0],
          email: cleanEmail,
          phone: accountData.phone || '',
          tier: accountData.tier || 'Standard',
          role: 'customer',
          isAdmin: false,
          status: 'Active',
          location: 'Central Bedfordshire, UK',
          notes: 'Google Sign-In Account',
          rides: 0,
          spent: 0,
          authProvider: 'google'
        };
        try {
          const upRes = await upsertProfileByEmail({
            name: user.name,
            email: cleanEmail,
            phone: user.phone,
            address: user.location,
            role: 'customer',
            tier: user.tier,
            status: 'Active',
            notes: user.notes
          });
          if (upRes?.data?.id) user.id = upRes.data.id;
        } catch (_) {}
        state.admin.users.push(user);
        saveAdminUsers();
      } else {
        user.authProvider = 'google';
        if (accountData.name) user.name = accountData.name;
        if (accountData.phone) user.phone = accountData.phone;
      }

      const isAdminOAuth = isAllowedAdminEmail(cleanEmail) && Boolean(accountData.verifiedOAuth);
      user.role = isAdminOAuth ? 'admin' : 'customer';
      user.isAdmin = isAdminOAuth;
      if (!isAdminOAuth) clearAdminPanelUnlock();

      user.isLoggedIn = true;
      state.currentUser = user;
      localStorage.setItem('jos_current_user', JSON.stringify(user));

      // Synchronize booking passenger details
      state.booking.passenger.fullName = user.name || '';
      state.booking.passenger.email = user.email || '';
      state.booking.passenger.phone = (user.phone || '').replace('+44 ', '').replace('+44', '');

      updateUserUI();
      closeGoogleAccountChooser();
      closeAuthModal();

      showToast(`Signed in with Google as ${user.name}! You are now signed in.`);

      // Advance route or dashboard
      if (currentGoogleAuthContext === 'booking' || window.location.hash.includes('signin')) {
        const nextStep = state.booking.nextStep || (state.booking.vehicleKey ? 'passenger-details' : 'select-vehicle');
        navigateTo(nextStep);
      } else {
        loadDashboardFromSupabase();
      }
    } catch (err) {
      console.error('Error selecting Google account:', err);
      showToast('Error signing in with Google. Please try again.');
    }
  }

  function handleCustomGoogleSignIn(e) {
    e.preventDefault();
    const nameInput = document.getElementById('googleCustomName');
    const emailInput = document.getElementById('googleCustomEmail');
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    if (!email) return;

    selectGoogleAccount({
      name: name || email.split('@')[0],
      email: email,
      phone: '',
      tier: 'Standard'
    });
  }

  function updateUserUI() {
    const btnHeaderAuth = document.getElementById('btnHeaderAuth');
    const headerUserBadge = document.getElementById('headerUserBadge');
    const headerAvatar = document.getElementById('headerAvatar');
    const headerUserName = document.getElementById('headerUserName');
    const mobileAuthLink = document.getElementById('mobileAuthLink');
    const welcomeTitle = document.querySelector('.dash-welcome-title');

    const u = state.currentUser;
    const isLoggedIn = u && u.isLoggedIn !== false;

    if (isLoggedIn) {
      const firstName = (u.name || 'Client').split(' ')[0];
      const initials = (u.name || 'Client')
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

      const isAdmin = isAuthorizedAdminSession();
      const isPinUnlocked = isAdminPanelUnlocked();

      const btnHeaderAdmin = document.getElementById('btnHeaderAdminPortal');
      const mobileDrawer = document.getElementById('mobileDrawer');

      if (btnHeaderAuth) btnHeaderAuth.classList.add('d-none');
      if (headerUserBadge) headerUserBadge.classList.remove('d-none');

      if (isAdmin) {
        if (btnHeaderAdmin) {
          btnHeaderAdmin.classList.remove('d-none');
          btnHeaderAdmin.innerHTML = isPinUnlocked ? '🛡️ Dispatch Center' : '🔒 Unlock Dispatch';
          btnHeaderAdmin.title = isPinUnlocked
            ? 'Access Dispatch Control Center'
            : 'Enter Security PIN to unlock Dispatch Control Center';
        }
        if (headerAvatar) headerAvatar.textContent = '🛡️';
        if (headerUserName) {
          headerUserName.innerHTML = `${firstName} <span class="badge-role-admin">ADMIN</span>`;
        }

        const admSideName = document.getElementById('admSidebarName');
        const admSideRole = document.getElementById('admSidebarRole');
        const admSideAvatar = document.getElementById('admSidebarAvatar');
        if (admSideName) admSideName.textContent = u.name || "Jo's Rural Cars Admin";
        if (admSideRole) admSideRole.textContent = 'Dispatch Control';
        if (admSideAvatar) admSideAvatar.textContent = initials || 'JR';

        // Dynamically provide admin access link in mobile drawer if not already present
        let mAdmin = document.getElementById('mobileAdminDynamicLink');
        if (!mAdmin && mobileDrawer) {
          mAdmin = document.createElement('a');
          mAdmin.id = 'mobileAdminDynamicLink';
          mAdmin.href = '#admin';
          mAdmin.className = 'mobile-link admin-only-link';
          mAdmin.innerHTML = '🛡️ Dispatch Control Center';
          mAdmin.onclick = (e) => { e.preventDefault(); App.navigateTo('admin'); };
          const mAuth = document.getElementById('mobileAuthLink');
          if (mAuth) {
            mobileDrawer.insertBefore(mAdmin, mAuth);
          } else {
            mobileDrawer.appendChild(mAdmin);
          }
        } else if (mAdmin) {
          mAdmin.classList.remove('d-none');
        }
      } else {
        if (btnHeaderAdmin) btnHeaderAdmin.classList.add('d-none');
        const mAdmin = document.getElementById('mobileAdminDynamicLink');
        if (mAdmin) mAdmin.classList.add('d-none');
        if (headerAvatar) headerAvatar.textContent = initials;
        if (headerUserName) {
          if (u.authProvider === 'google') {
            headerUserName.innerHTML = `${firstName} <span style="font-size:0.75rem; margin-left:3px;" title="Google Verified Account">🛡️</span>`;
          } else {
            headerUserName.textContent = firstName;
          }
        }
      }

      if (mobileAuthLink) {
        mobileAuthLink.innerHTML = `👤 ${u.name}`;
        mobileAuthLink.onclick = () => App.navigateTo('dashboard');
      }
      if (welcomeTitle) welcomeTitle.textContent = `Welcome back, ${firstName}`;

      // Pre-fill booking passenger details
      const passName = document.getElementById('passName') || document.getElementById('passFullName');
      const passEmail = document.getElementById('passEmail');
      const passPhone = document.getElementById('passPhone');
      if (passName && !passName.value) passName.value = u.name || '';
      if (passEmail && !passEmail.value) passEmail.value = u.email || '';
      if (passPhone && !passPhone.value) passPhone.value = (u.phone || '').replace('+44 ', '').replace('+44', '');
    } else {
      const btnHeaderAdmin = document.getElementById('btnHeaderAdminPortal');
      if (btnHeaderAdmin) btnHeaderAdmin.classList.add('d-none');
      const mAdmin = document.getElementById('mobileAdminDynamicLink');
      if (mAdmin) mAdmin.classList.add('d-none');

      if (btnHeaderAuth) btnHeaderAuth.classList.remove('d-none');
      if (headerUserBadge) headerUserBadge.classList.add('d-none');
      if (mobileAuthLink) {
        mobileAuthLink.innerHTML = `👤 Sign In / Register`;
        mobileAuthLink.onclick = () => App.navigateTo('signin');
      }
      if (welcomeTitle) welcomeTitle.textContent = `Welcome, Passenger`;
    }

    updateDashboardUI();
  }

  // Navigation helper specifically for Sign In page
  function openSignInPage(fromBooking = false) {
    if (!fromBooking) {
      state.booking.inBookingFlow = false;
      state.booking.nextStep = null;
    }
    navigateTo('signin');
  }

  // Toggle Password Visibility (Eye Icon)
  function togglePasswordVisibility(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    if (btnEl) {
      btnEl.innerHTML = isPass
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    }
  }

  // Update Sign In View components with journey & login state
  function updateSignInPageView() {
    const isBookingContext = Boolean(state.booking.inBookingFlow) || 
      (Boolean(state.booking.nextStep) && ['passenger-details', 'payment'].includes(state.booking.nextStep));

    const bookingContextBanner = document.getElementById('signinBookingContext');
    const stepperBar = document.getElementById('signinStepperBar');
    const journeyBanner = document.getElementById('signinJourneyBanner');
    const cardTitle = document.getElementById('signinCardTitle');
    const cardSub = document.getElementById('signinCardSubtitle');
    const btnPageSignIn = document.getElementById('btnPageSignIn');

    // Only show booking context & stepper if actively booking
    if (bookingContextBanner) bookingContextBanner.style.display = isBookingContext ? 'block' : 'none';
    if (stepperBar) stepperBar.style.display = isBookingContext ? 'flex' : 'none';
    if (journeyBanner) journeyBanner.style.display = isBookingContext ? 'flex' : 'none';

    if (isBookingContext) {
      const sPickup = document.getElementById('signinPickupDisplay');
      const sDropoff = document.getElementById('signinDropoffDisplay');
      const sDate = document.getElementById('signinDateDisplay');
      const sTime = document.getElementById('signinTimeDisplay');
      const sPass = document.getElementById('signinPassDisplay');
      const sVeh = document.getElementById('signinVehicleDisplay');

      if (sPickup) sPickup.textContent = state.booking.pickup || 'Biggleswade, Central Bedfordshire, SG18';
      if (sDropoff) sDropoff.textContent = state.booking.dropoff || 'London Heathrow Airport (LHR)';
      if (sDate) sDate.textContent = `📅 ${formatDateDisplay(state.booking.date)}`;
      if (sTime) sTime.textContent = `⏰ ${state.booking.time || '04:30 AM'}`;
      if (sPass) sPass.textContent = `👥 ${state.booking.passengers || '2 Passengers'}`;
      if (sVeh) {
        const v = state.vehicles[state.booking.vehicleKey] || state.vehicles.executive;
        sVeh.textContent = `🚗 ${v.name} (£${v.total.toFixed(2)})`;
      }

      if (cardTitle) cardTitle.textContent = 'Sign In to Finalize Booking';
      if (cardSub) cardSub.textContent = 'Sign in to confirm your airport transfer. Your details will be synchronized with your booking.';
      if (btnPageSignIn) {
        btnPageSignIn.innerHTML = `
          <span>Sign In &amp; Continue Booking</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        `;
      }
    } else {
      if (cardTitle) cardTitle.textContent = 'Sign In';
      if (cardSub) cardSub.textContent = 'Access your bookings, flight tracking, and executive chauffeur transfers.';
      if (btnPageSignIn) {
        btnPageSignIn.innerHTML = `
          <span>Sign In to Your Account</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        `;
      }
    }

    const alreadyBox = document.getElementById('signinAlreadyLoggedInBanner');
    const formsWrapper = document.getElementById('signinFormsWrapper');
    const curAvatar = document.getElementById('signinCurrentAvatar');
    const curName = document.getElementById('signinCurrentName');
    const curEmail = document.getElementById('signinCurrentEmail');
    const curRoleBadge = document.getElementById('signinCurrentRoleBadge');
    const curDesc = document.getElementById('signinCurrentDesc');
    const btnSignInProceed = document.getElementById('btnSignInProceed');
    const btnSignInAdminDispatch = document.getElementById('btnSignInAdminDispatch');

    const u = state.currentUser;
    const isLoggedIn = u && u.isLoggedIn !== false;

    if (isLoggedIn) {
      if (alreadyBox) alreadyBox.classList.remove('d-none');
      if (formsWrapper) formsWrapper.classList.add('d-none');
      if (curName) curName.textContent = u.name || 'Valued Client';
      if (curEmail) curEmail.textContent = `${u.email || ''} • ${u.tier || (u.role === 'admin' ? 'Executive Super Admin' : 'Standard')}`;

      const isAdmin = isAuthorizedAdminSession();
      const isPinUnlocked = isAdminPanelUnlocked();

      if (curAvatar) {
        curAvatar.textContent = isAdmin ? '🛡️' : (u.name || 'Client').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      }

      if (isAdmin) {
        if (curRoleBadge) {
          curRoleBadge.textContent = isPinUnlocked ? 'Admin / Dispatch Unlocked' : 'Admin / PIN Locked';
          curRoleBadge.className = 'badge-status badge-gold';
        }
        if (curDesc) {
          curDesc.innerHTML = isPinUnlocked
            ? '<strong>Administrator session active &amp; PIN verified.</strong> Dispatch Control Center is unlocked for this session.'
            : '<strong>Administrator credentials verified.</strong> Security PIN verification is required before entering Dispatch Control Center.';
        }
        if (btnSignInAdminDispatch) {
          btnSignInAdminDispatch.classList.remove('d-none');
          btnSignInAdminDispatch.textContent = isPinUnlocked ? '🛡️ Open Dispatch Center' : '🔒 Unlock Dispatch Center';
        }
        if (btnSignInProceed) {
          btnSignInProceed.textContent = isBookingContext
            ? 'Book Transfer as Admin →'
            : (isPinUnlocked ? '🛡️ Open Dispatch Control Center →' : '🔒 Verify Security PIN & Enter Dispatch →');
          btnSignInProceed.className = isBookingContext ? 'btn btn-outline btn-session-action' : 'btn btn-gold btn-session-action';
          btnSignInProceed.onclick = isBookingContext ? () => proceedToNextBookingStep() : () => navigateTo('admin');
        }
      } else {
        if (curRoleBadge) {
          curRoleBadge.textContent = 'Active Session';
          curRoleBadge.className = 'badge-status badge-confirmed';
        }
        if (curDesc) {
          curDesc.textContent = isBookingContext 
            ? 'Your account is verified and ready. Proceed to the next step to finalize passenger details and payment.'
            : 'You are signed in to your account. View your upcoming rides, flight radar, or book a new journey.';
        }
        if (btnSignInAdminDispatch) btnSignInAdminDispatch.classList.add('d-none');
        if (btnSignInProceed) {
          btnSignInProceed.textContent = isBookingContext ? 'Proceed to Passenger Details →' : '📅 View My Bookings →';
          btnSignInProceed.className = 'btn btn-navy btn-session-action';
          btnSignInProceed.onclick = isBookingContext ? () => proceedToNextBookingStep() : () => navigateTo('dashboard');
        }
      }
    } else {
      if (alreadyBox) alreadyBox.classList.add('d-none');
      if (formsWrapper) formsWrapper.classList.remove('d-none');
    }
  }

  // Switch between Sign In and Sign Up tabs on Sign In page
  function switchSignInPageTab(tab) {
    const tabSignIn = document.getElementById('tabSignInPage');
    const tabSignUp = document.getElementById('tabSignUpPage');
    const formSignIn = document.getElementById('formSignInPage');
    const formSignUp = document.getElementById('formSignUpPage');
    const cardTitle = document.getElementById('signinCardTitle');
    const cardSub = document.getElementById('signinCardSubtitle');
    const googleText = document.getElementById('googleAuthText');

    const isBookingContext = Boolean(state.booking.inBookingFlow) || 
      (Boolean(state.booking.nextStep) && ['passenger-details', 'payment'].includes(state.booking.nextStep));

    if (tab === 'signin') {
      tabSignIn?.classList.add('active');
      tabSignUp?.classList.remove('active');
      formSignIn?.classList.remove('d-none');
      formSignUp?.classList.add('d-none');
      if (cardTitle) cardTitle.textContent = isBookingContext ? 'Sign In to Finalize Booking' : 'Sign In';
      if (cardSub) cardSub.textContent = isBookingContext 
        ? 'Sign in to complete your transfer reservation and synchronize with your account.'
        : 'Access your bookings, flight tracking, and executive chauffeur transfers.';
      if (googleText) googleText.textContent = 'Continue with Google';
    } else {
      tabSignIn?.classList.remove('active');
      tabSignUp?.classList.add('active');
      formSignIn?.classList.add('d-none');
      formSignUp?.classList.remove('d-none');
      if (cardTitle) cardTitle.textContent = 'Create Account';
      if (cardSub) cardSub.textContent = 'Join Jo\'s Rural Cars for premium transfers, instant receipts, and priority dispatch.';
      if (googleText) googleText.textContent = 'Sign up with Google';
    }
  }

  // Handle Sign In Submit on Sign In page
  async function handleSignInPageSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnPageSignIn');
    const orig = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Verifying credentials...</span>';
    }

    const email = document.getElementById('pageSignInEmail')?.value.trim() || '';
    const password = document.getElementById('pageSignInPassword')?.value || '';
    const remember = document.getElementById('pageSignInRemember')?.checked;

    try {
      const authRes = await authenticateUserLogin(email, password, remember);
      if (!authRes.ok) {
        const pwdEl = document.getElementById('pageSignInPassword');
        if (pwdEl) {
          pwdEl.value = '';
          pwdEl.focus();
        }
        return;
      }

      if (authRes.isAdmin) {
        showToast(`🛡️ Password verified for ${authRes.user.name}. Enter Security PIN to open Dispatch Center.`);
        openAdminPinModal('admin');
      } else {
        const isBookingContext = Boolean(state.booking.inBookingFlow) || 
          (Boolean(state.booking.nextStep) && ['passenger-details', 'payment'].includes(state.booking.nextStep));

        if (isBookingContext) {
          showToast(`Welcome back, ${authRes.user.name}! Continuing your booking...`);
          const nextStep = state.booking.nextStep || (state.booking.vehicleKey ? 'passenger-details' : 'select-vehicle');
          navigateTo(nextStep);
        } else {
          showToast(`Welcome back, ${authRes.user.name}!`);
          navigateTo('dashboard');
        }
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      showToast('Error during sign-in. Please try again.');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    }
  }

  // Handle Sign Up Submit on Sign In page
  async function handleSignUpPageSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnPageSignUp');
    const orig = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳ Creating account...</span>';
    }

    const name = document.getElementById('pageSignUpName')?.value.trim();
    const email = document.getElementById('pageSignUpEmail')?.value.trim() || '';
    const phone = document.getElementById('pageSignUpPhone')?.value.trim();

    if (isAllowedAdminEmail(email) || email.toLowerCase() === 'admin@example.com') {
      showToast('⛔ This email address is reserved for Dispatch Administration.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
      return;
    }

    try {
      const newUser = {
        id: 'usr-' + Date.now(),
        name,
        email,
        phone: phone.startsWith('+44') ? phone : `+44 ${phone}`,
        tier: 'Standard',
        role: 'customer',
        isAdmin: false,
        status: 'Active',
        location: 'Central Bedfordshire / London',
        notes: 'Registered online via customer sign in portal',
        rides: 0,
        spent: 0,
        isLoggedIn: true
      };

      state.admin.users.push(newUser);
      saveAdminUsers();

      try {
        const upRes = await upsertProfileByEmail({
          name,
          email,
          phone: newUser.phone,
          role: 'customer',
          tier: 'Standard',
          status: 'Active',
          address: 'Central Bedfordshire, UK',
          notes: 'Registered via passenger sign-in portal'
        });
        if (upRes?.data?.id) newUser.id = upRes.data.id;
        await insertNotification({
          ntf_id: `USR-${Date.now().toString().slice(-6)}`,
          title: `👤 New Customer Registered: ${name}`,
          message: `${name} (${email}, ${newUser.phone}) registered an account.`,
          time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          type: 'user_signup',
          read: false
        });
      } catch (err) {}

      clearAdminPanelUnlock();
      state.currentUser = newUser;
      localStorage.setItem('jos_current_user', JSON.stringify(newUser));

      state.booking.passenger.fullName = name;
      state.booking.passenger.email = email;
      state.booking.passenger.phone = phone.replace('+44 ', '').replace('+44', '');

      updateUserUI();

      const isBookingContext = Boolean(state.booking.inBookingFlow) || 
        (Boolean(state.booking.nextStep) && ['passenger-details', 'payment'].includes(state.booking.nextStep));

      if (isBookingContext) {
        showToast(`Welcome, ${name}! Your account is active. Continuing your booking...`);
        const nextStep = state.booking.nextStep || (state.booking.vehicleKey ? 'passenger-details' : 'select-vehicle');
        navigateTo(nextStep);
      } else {
        showToast(`Welcome to Jo's Rural Cars, ${name}! Account ready.`);
        navigateTo('dashboard');
      }
    } catch (err) {
      console.error('Sign-up error:', err);
      showToast('Error creating account. Please try again.');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = orig;
      }
    }
  }

  // Express Guest Sign-In (all demo/mock account shortcuts removed)
  function quickSignInAs(emailOrType) {
    const cleanTarget = String(emailOrType || '').trim().toLowerCase();
    if (cleanTarget !== 'guest') {
      showToast('Please sign in with your real email address or continue as Guest.');
      return;
    }

    const isBookingContext = Boolean(state.booking.inBookingFlow) ||
      (Boolean(state.booking.nextStep) && ['passenger-details', 'payment'].includes(state.booking.nextStep));

    const guestUser = {
      id: 'usr-guest-' + Date.now(),
      name: 'Guest Passenger',
      email: '',
      phone: '',
      tier: 'Standard',
      role: 'customer',
      isAdmin: false,
      status: 'Active',
      location: 'United Kingdom',
      notes: 'Express booking guest',
      rides: 0,
      spent: 0,
      isLoggedIn: true
    };
    clearAdminPanelUnlock();
    state.currentUser = guestUser;
    localStorage.setItem('jos_current_user', JSON.stringify(guestUser));
    state.booking.passenger.fullName = '';
    state.booking.passenger.email = '';
    state.booking.passenger.phone = '';
    updateUserUI();

    if (isBookingContext) {
      showToast('Continuing as Guest Passenger — enter your details below.');
      navigateTo(state.booking.nextStep || (state.booking.vehicleKey ? 'passenger-details' : 'select-vehicle'));
    } else {
      showToast('Continuing as Guest Passenger.');
      navigateTo('select-vehicle');
    }
  }

  // Proceed to next booking step when already logged in
  function proceedToNextBookingStep() {
    navigateTo(state.booking.nextStep || (state.booking.vehicleKey ? 'passenger-details' : 'select-vehicle'));
  }

  function showSavedRoutes() {
    const favCard = document.getElementById('favoriteRoutesCard');
    if (favCard) {
      favCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      favCard.style.boxShadow = '0 0 0 3px rgba(30, 58, 138, 0.4)';
      setTimeout(() => {
        favCard.style.boxShadow = '';
      }, 1800);
      showToast('Showing your saved favorite routes.');
    } else {
      showToast('Showing your 3 saved executive routes.');
    }
  }

  function filterBookingStatus(status, btn) {
    document.querySelectorAll('.bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const rows = document.querySelectorAll('#dashTableBody tr');
    const term = (document.getElementById('dashHistorySearch')?.value || '').toLowerCase().trim();

    rows.forEach(r => {
      const rowStatus = (r.getAttribute('data-status') || '').toLowerCase();
      const rowText = r.textContent.toLowerCase();
      const statusMatch = (status === 'all' || rowStatus === status || rowText.includes(status));
      const searchMatch = !term || rowText.includes(term);
      r.style.display = (statusMatch && searchMatch) ? '' : 'none';
    });
  }

  function filterBookingHistory(term) {
    const activeTab = document.querySelector('.bstatus-tab.active');
    const status = activeTab ? activeTab.getAttribute('data-status') : 'all';
    const rows = document.querySelectorAll('#dashTableBody tr');
    const q = term.toLowerCase().trim();

    rows.forEach(r => {
      const rowStatus = (r.getAttribute('data-status') || '').toLowerCase();
      const rowText = r.textContent.toLowerCase();
      const statusMatch = (status === 'all' || rowStatus === status || rowText.includes(status));
      const searchMatch = !q || rowText.includes(q);
      r.style.display = (statusMatch && searchMatch) ? '' : 'none';
    });
  }

  function showAllBookings() {
    document.querySelectorAll('.bstatus-tab').forEach(b => {
      if (b.getAttribute('data-status') === 'all') {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
    const rows = document.querySelectorAll('#dashTableBody tr');
    rows.forEach(r => r.style.display = '');
    const search = document.getElementById('dashHistorySearch');
    if (search) search.value = '';
    showToast('All booking records displayed.');
  }

  // FAQ Accordion Handler
  function toggleAccordion(headerBtn) {
    const item = headerBtn.parentElement;
    const isActive = item.classList.contains('active');
    document.querySelectorAll('.accordion-item').forEach(el => el.classList.remove('active'));
    if (!isActive) {
      item.classList.add('active');
    }
  }

  // Contact Form Submission — saves live to Supabase + Admin Panel Enquiries feed & routes to department email
  async function handleContactSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSendMessage');
    const originalText = btn ? btn.textContent : 'Send Message';
    const nameVal = (document.getElementById('contactName')?.value || '').trim() || 'Website Visitor';
    const emailVal = (document.getElementById('contactEmail')?.value || '').trim();
    const phoneVal = (document.getElementById('contactPhone')?.value || '').trim();
    const rawSubject = (document.getElementById('contactSubject')?.value || 'General Inquiry').trim();
    const messageVal = (document.getElementById('contactMessage')?.value || '').trim();
    const subjectVal = rawSubject.toLowerCase();
    const deptEmail = subjectVal.includes('complaint')
      ? 'complaint@josruralcar.com'
      : subjectVal.includes('account') || subjectVal.includes('corporate')
        ? 'accounts@josruralcar.com'
        : subjectVal.includes('booking') || subjectVal.includes('quote')
          ? 'booking@josruralcar.com'
          : 'info@josruralcar.com';

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Saving & Sending...';
    }

    try {
      await insertNotification({
        ntf_id: `ENQ-${Date.now().toString().slice(-6)}`,
        title: `📩 ${rawSubject} — ${nameVal}`,
        message: `${messageVal} | From: ${nameVal}${emailVal ? ` <${emailVal}>` : ''}${phoneVal ? ` | Tel: ${phoneVal}` : ''} | Dept: ${deptEmail}`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        type: 'inquiry',
        read: false
      });

      if (emailVal && emailVal.includes('@')) {
        await upsertProfileByEmail({
          name: nameVal,
          email: emailVal,
          phone: phoneVal,
          address: 'Central Bedfordshire, UK',
          role: 'customer',
          tier: 'Standard',
          status: 'Active',
          notes: `Contact Enquiry (${rawSubject}): ${messageVal.slice(0, 140)}`
        });
      }

      document.getElementById('contactForm')?.reset();
      showToast(`Thank you, ${nameVal}! Your enquiry has been recorded live in Dispatch & routed to ${deptEmail}.`);
      if (isAdminPanelUnlocked()) {
        loadAdminDashboard({ silent: true });
      }
    } catch (err) {
      console.error('Contact enquiry save error:', err);
      showToast(`Enquiry received for ${deptEmail}. For urgent rides call 01767 601-601.`);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    }
  }

  // Real Account Sign-Up & Guest Booking Actions
  function createAccountMock() {
    openSignInPage(true);
    switchSignInPageTab('signup');
  }

  function guestCheckoutMock() {
    const inp = document.getElementById('passFullName');
    if (inp) inp.focus();
    showToast('Guest checkout ready — complete your contact details below.');
  }

  // Toast Notification System
  function showToast(message) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  // Helper
  function capitalize(s) {
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // Sync UI with current State
  function syncUIWithState() {
    updateSummarySidebar();
    updateBookingModeAndCallUI();
  }

  // Book specific airport transfer from Airports page
  function bookAirportTransfer(airportName, defaultPickup, price) {
    state.booking.bookingType = isOutOfAreaOrAirportLocation(airportName) ? 'airport' : 'local';
    state.booking.confirmedRouteSignature = null;
    state.booking.dropoff = airportName;
    if (defaultPickup) {
      state.booking.pickup = defaultPickup;
    }
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    showToast(`Route map ready for ${airportName}. Review per-mile calculation & start ride.`);
    navigateTo('select-vehicle');
    setTimeout(() => scrollToRouteMap(), 140);
  }

  // Filter Airports cards by category on Airports page
  function filterAirports(category, btn) {
    document.querySelectorAll('.airports-filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const cards = document.querySelectorAll('.airport-detail-card');
    cards.forEach(card => {
      const cat = card.getAttribute('data-category');
      if (category === 'all' || cat === category) {
        card.style.display = 'grid';
      } else {
        card.style.display = 'none';
      }
    });
  }

  // Run Supabase Initial Verification & Preload
  async function initSupabase() {
    try {
      const health = await checkSupabaseHealth();
      if (health.connected) {
        console.log('✅ Supabase connected successfully to Jo\'s Rural Cars database');
        updateSupabaseStatusBadge(true);
        await Promise.all([
          loadDashboardFromSupabase(),
          syncPublicFleetFromSupabase()
        ]);
      } else {
        console.warn('⚠️ Supabase connection issue:', health.error);
        updateSupabaseStatusBadge(false, health.error);
      }

      // Check active Supabase session (e.g. from Google OAuth callback)
      try {
        const session = await getSupabaseAuthSession();
        if (session && session.user && (!state.currentUser || !state.currentUser.isLoggedIn)) {
          const su = session.user;
          const userEmail = su.email;
          const userName = su.user_metadata?.full_name || su.user_metadata?.name || (userEmail ? userEmail.split('@')[0] : 'Passenger');
          selectGoogleAccount({
            name: userName,
            email: userEmail,
            phone: su.user_metadata?.phone || '+44 7700 900888',
            tier: 'Standard',
            verifiedOAuth: true
          });
        }

        onSupabaseAuthStateChange((event, session) => {
          if (session && session.user && event === 'SIGNED_IN' && (!state.currentUser || !state.currentUser.isLoggedIn)) {
            const su = session.user;
            const userEmail = su.email;
            const userName = su.user_metadata?.full_name || su.user_metadata?.name || (userEmail ? userEmail.split('@')[0] : 'Passenger');
            selectGoogleAccount({
              name: userName,
              email: userEmail,
              phone: su.user_metadata?.phone || '+44 7700 900888',
              tier: 'Standard',
              verifiedOAuth: true
            });
          }
        });
      } catch (authErr) {
        console.warn('Supabase Auth session note:', authErr);
      }
    } catch (err) {
      console.error('Error during Supabase startup check:', err);
      updateSupabaseStatusBadge(false, err.message);
    }
  }

  // ==============================================================
  // ADMIN & DISPATCH CONTROL CENTER METHODS
  // ==============================================================

  function saveAdminBookings() {
    try {
      localStorage.setItem('jos_admin_bookings', JSON.stringify(state.admin.bookings));
    } catch (e) {
      console.warn('Could not save bookings to localStorage:', e);
    }
  }

  function saveAdminCars() {
    try {
      localStorage.setItem('jos_admin_cars', JSON.stringify(state.admin.cars));
    } catch (e) {
      console.warn('Could not save cars to localStorage:', e);
    }
  }

  function saveAdminDrivers() {
    try {
      localStorage.setItem('jos_admin_drivers', JSON.stringify(state.admin.drivers));
    } catch (e) {
      console.warn('Could not save drivers to localStorage:', e);
    }
  }

  function saveAdminRatesStorage() {
    try {
      localStorage.setItem('jos_admin_rates', JSON.stringify(state.admin.rates));
    } catch (e) {
      console.warn('Could not save rates to localStorage:', e);
    }
  }

  function saveAdminPoliciesStorage() {
    try {
      localStorage.setItem('jos_admin_policies', JSON.stringify(state.admin.policies));
    } catch (e) {
      console.warn('Could not save policies to localStorage:', e);
    }
  }

  // Populate dynamic chauffeur and car dropdowns in modals & public booking controls
  function populateAdminModalDropdowns() {
    const drvSelectForCar = document.getElementById('carFormDriver');
    if (drvSelectForCar) {
      const prev = drvSelectForCar.value;
      const activeDrivers = state.admin.drivers.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${escapeHtml(d.badge || 'Driver')})</option>`).join('');
      drvSelectForCar.innerHTML = `<option value="">Unassigned (Pool Vehicle)</option>${activeDrivers}`;
      if (prev) drvSelectForCar.value = prev;
    }

    const carSelectForDrv = document.getElementById('drvFormCar');
    if (carSelectForDrv) {
      const prev = carSelectForDrv.value;
      const carOptions = state.admin.cars.map(c => `<option value="${escapeHtml(c.name)} (${escapeHtml(c.plate)})">${escapeHtml(c.name)} — ${escapeHtml(c.plate)} (${escapeHtml(c.category)})</option>`).join('');
      carSelectForDrv.innerHTML = `<option value="">Unassigned (Relief Driver)</option>${carOptions}`;
      if (prev) carSelectForDrv.value = prev;
    }

    const drvSelectForBooking = document.getElementById('mbFormDriver');
    if (drvSelectForBooking) {
      const prev = drvSelectForBooking.value;
      const activeDrivers = state.admin.drivers.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${escapeHtml(d.status)})</option>`).join('');
      drvSelectForBooking.innerHTML = `<option value="">Unassigned (Dispatch Pending)</option>${activeDrivers}`;
      if (prev) drvSelectForBooking.value = prev;
    }

    const syncVehicleSelectOptions = (selectId) => {
      const sel = document.getElementById(selectId);
      if (!sel) return;
      const prev = sel.value;
      const defaultOpts = [
        '4 Seater',
        'Estate Car',
        '6 Seater',
        '8 Seater',
        'Executive 4 Seater',
        'Executive Estate Car',
        'Executive 6 Seater',
        'Executive 8 Seater'
      ];
      const existingNames = new Set(defaultOpts.map(n => n.toLowerCase()));
      const customOpts = (state.admin.cars || [])
        .filter(c => c.status !== 'Maintenance' && c.name && !existingNames.has(c.name.toLowerCase()))
        .map(c => c.name);
      const allOpts = [...defaultOpts, ...Array.from(new Set(customOpts))];
      sel.innerHTML = allOpts.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
      if (prev && allOpts.includes(prev)) sel.value = prev;
    };
    syncVehicleSelectOptions('mbFormVehicle');
    syncVehicleSelectOptions('plVehicle');
  }

  // Sync Admin-managed Vehicles from Supabase to the Public Booking Page & Dropdowns
  async function syncPublicFleetFromSupabase(preloadedVehicles = null) {
    try {
      const rows = Array.isArray(preloadedVehicles) ? preloadedVehicles : await fetchVehicles();
      if (!Array.isArray(rows)) return;

      // Remove stale custom vehicle entries from state.vehicles
      Object.keys(state.vehicles).forEach((k) => {
        if (k.startsWith('custom_veh_')) {
          delete state.vehicles[k];
        }
      });

      const visibleCustom = rows.filter(r => r.show_on_website === true && String(r.status || 'Available') !== 'Maintenance');
      const stdCards = [];
      const execCards = [];

      visibleCustom.forEach((row) => {
        const key = `custom_veh_${row.id}`;
        const catLower = String(row.category || 'Sedan').toLowerCase();
        const baseClassKey = catLower.includes('mpv') || Number(row.passengers) >= 7
          ? 'mpv'
          : catLower.includes('estate')
            ? 'estate'
            : catLower.includes('executive') || Number(row.passengers) >= 5
              ? 'executive'
              : 'sedan';
        const isExec = Boolean(row.is_executive);
        const execSurcharge = isExec ? (Number(row.exec_surcharge) || (baseClassKey === 'mpv' ? 30 : 20)) : 0;
        const basePrice = Number(row.base_price) || 120;
        const passengers = Number(row.passengers) || 4;
        const luggage = Number(row.luggage) || 3;
        const imgSrc = row.img || './assets/images/car_sedan.jpg';

        state.vehicles[key] = {
          name: row.name || '4 Seater',
          model: isExec ? `Executive ${row.name || 'Vehicle'}` : `${row.name || 'Vehicle'} (${row.category || 'Standard'})`,
          plate: row.plate || 'JosRuralCars',
          img: imgSrc,
          basePrice,
          configuredBasePrice: basePrice,
          baseClassKey,
          isCustomAdminVehicle: true,
          isExecutive: isExec,
          executiveSurcharge: execSurcharge,
          tax: 6,
          total: basePrice,
          mpg: Number(row.mpg) || 40,
          fuelCost: 22,
          applianceFee: 0,
          appliances: `Up to ${passengers} Passengers • ${luggage} Suitcases`,
          specs: `👤 Up to ${passengers} Passengers • 🧳 ${luggage} Suitcases`
        };

        const quote = calculateVehicleQuote(key, state.booking.pickup, state.booking.dropoff);
        state.vehicles[key].total = quote.total;
        state.vehicles[key].basePrice = quote.basePrice;

        const safeKey = key.replace(/'/g, "\\'");
        const cardHtml = `
          <div class="vehicle-card-row simple-vcard ${isExec ? 'exec-vcard' : ''}" id="cardCustom_${escapeHtml(key)}"
            onclick="App.selectVehicle('${safeKey}')">
            <div class="vcard-img-wrap ${isExec ? 'exec-img-wrap' : ''}">
              <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(row.name || 'Vehicle')} — JosRuralCars" />
            </div>
            <div class="vcard-info simple-vcard-info">
              <div class="vcard-title-row">
                <div>
                  <h3 class="vcard-name">${escapeHtml(row.name || 'Custom Vehicle')}</h3>
                  ${isExec ? `<span class="exec-surcharge-pill">★ Executive Class</span>` : ''}
                </div>
                <div class="vcard-price-block">
                  <span class="vcard-price-label">FIXED</span>
                  <span class="vcard-price-value" id="cardCustomPrice_${escapeHtml(key)}">${formatGbp(quote.total)}</span>
                </div>
              </div>
              <div class="vcard-specs">
                <span>👤 Up to ${passengers} Passengers</span>
                <span>🧳 ${luggage} Suitcases</span>
              </div>
              <button type="button" class="btn ${isExec ? 'btn-gold' : 'btn-navy'} vcard-action-btn"
                onclick="App.requestFleetChauffeur('${safeKey}', event)">
                <span>Select ${escapeHtml(row.name || 'Vehicle')}</span>
                <span class="btn-arrow">&rarr;</span>
              </button>
            </div>
          </div>
        `;

        if (isExec) execCards.push(cardHtml);
        else stdCards.push(cardHtml);
      });

      const stdContainer = document.getElementById('adminCustomStandardVehicles');
      const execContainer = document.getElementById('adminCustomExecutiveVehicles');
      if (stdContainer) stdContainer.innerHTML = stdCards.join('');
      if (execContainer) execContainer.innerHTML = execCards.join('');

      // Ensure Admin & Payment Link vehicle dropdowns include live fleet cars
      const mapped = rows.map(mapVehicleRowToCar);
      if (!state.admin.cars || state.admin.cars.length === 0) {
        state.admin.cars = mapped;
      }
      populateAdminModalDropdowns();
    } catch (err) {
      console.warn('Public fleet sync warning:', err?.message || err);
    }
  }

  let adminRealtimeUnsub = null;
  let adminPollInterval = null;
  let adminRealtimeReloadTimer = null;

  function updateRealtimeStatusUI(isLive, detail = '') {
    state.admin.realtimeConnected = Boolean(isLive);
    const pill = document.getElementById('admRealtimeStatusPill');
    if (pill) {
      pill.innerHTML = isLive
        ? `<span class="adm-status-dot"></span> LIVE REAL-TIME SYNC &bull; CONNECTED${detail ? ` (${escapeHtml(detail)})` : ''}`
        : `<span class="adm-status-dot"></span> LIVE SYNC ACTIVE &bull; AUTO-REFRESH`;
    }
  }

  function startAdminRealtimeSync() {
    if (!isAdminPanelUnlocked()) return;
    if (!adminRealtimeUnsub) {
      adminRealtimeUnsub = subscribeToAdminRealtime(
        (evt) => {
          if (!isAdminPanelUnlocked()) return;
          clearTimeout(adminRealtimeReloadTimer);
          adminRealtimeReloadTimer = setTimeout(() => {
            loadAdminDashboard({ silent: true });
          }, 250);
          if (evt && evt.eventType === 'INSERT') {
            if (evt.table === 'bookings') {
              showToast(`🔔 Live New Booking: ${evt.newRow?.ref || ''} (${evt.newRow?.customer_name || 'Customer'})`);
            } else if (evt.table === 'payments') {
              showToast(`💳 Live Payment Recorded: £${Number(evt.newRow?.amount || 0).toFixed(2)}`);
            } else if (evt.table === 'notifications') {
              showToast(`📩 Live Alert: ${evt.newRow?.title || 'New Website Activity'}`);
            } else if (evt.table === 'profiles') {
              showToast(`👤 New Customer Account: ${evt.newRow?.name || evt.newRow?.email || ''}`);
            } else if (evt.table === 'vehicles') {
              showToast(`🚗 Fleet Vehicle Added: ${evt.newRow?.name || ''}`);
            } else if (evt.table === 'fleet') {
              showToast(`👔 Driver Added: ${evt.newRow?.name || ''}`);
            }
          }
        },
        (status) => {
          updateRealtimeStatusUI(status === 'SUBSCRIBED');
        }
      );
    }

    if (!adminPollInterval) {
      adminPollInterval = setInterval(() => {
        if (isAdminPanelUnlocked() && state.currentView === 'admin') {
          loadAdminDashboard({ silent: true });
        }
      }, 20000);
    }
  }

  function stopAdminRealtimeSync() {
    if (adminRealtimeUnsub) {
      try { adminRealtimeUnsub(); } catch (_) {}
      adminRealtimeUnsub = null;
    }
    if (adminPollInterval) {
      clearInterval(adminPollInterval);
      adminPollInterval = null;
    }
    clearTimeout(adminRealtimeReloadTimer);
    state.admin.realtimeConnected = false;
  }

  function mapFleetRowToDriver(row) {
    return {
      id: row.id,
      driver_id: row.driver_id || '',
      name: row.name || 'Driver',
      phone: row.phone || '',
      email: row.email || '',
      badge: row.pho_badge || row.driver_id || 'Licensed',
      badgeAuthority: row.badge_authority || '',
      badgeExpiry: row.mot_expires || '',
      licenceNo: row.licence_no || '',
      licenceExpiry: row.licence_expiry || '',
      address: row.address || '',
      photo: row.photo_url || '',
      docs: row.docs || null,
      car: row.vehicle && String(row.vehicle).toLowerCase() !== 'unassigned' ? String(row.vehicle) : '',
      status: row.status === 'Available' ? 'On Duty' : (row.status || 'On Duty'),
      rating: Number(row.rating || 5.0),
      rides: parseInt(row.trips_completed || 0, 10) || 0,
      role: row.role || 'Licensed Private Hire Driver'
    };
  }

  function mapVehicleRowToCar(row) {
    const cat = String(row.category || row.vehicle_category || 'Sedan');
    const lowerV = `${row.name || row.vehicle || ''} ${cat}`.toLowerCase();
    const defaultImg = lowerV.includes('8 seater') || lowerV.includes('mpv')
      ? './assets/images/car_mpv.jpg'
      : lowerV.includes('estate')
        ? './assets/images/car_estate.jpg'
        : lowerV.includes('6 seater')
          ? './assets/images/car_executive.jpg'
          : './assets/images/car_sedan.jpg';
    const normCat = lowerV.includes('mpv') || lowerV.includes('8 seater')
      ? 'MPV'
      : lowerV.includes('estate')
        ? 'Estate'
        : lowerV.includes('executive') || lowerV.includes('6 seater')
          ? 'Executive'
          : 'Sedan';
    return {
      id: row.id,
      vehicle_code: row.vehicle_code || '',
      name: row.name || row.vehicle || '4 Seater',
      plate: row.plate || 'JosRuralCars',
      category: normCat,
      passengers: Number(row.passengers) || (normCat === 'MPV' ? 8 : normCat === 'Executive' ? 6 : 4),
      luggage: Number(row.luggage) || (normCat === 'MPV' ? 8 : normCat === 'Executive' ? 5 : normCat === 'Estate' ? 4 : 3),
      basePrice: Number(row.base_price) || (normCat === 'MPV' ? 170 : normCat === 'Executive' ? 145 : normCat === 'Estate' ? 125 : 120),
      mpg: Number(row.mpg) || (normCat === 'MPV' ? 30 : 38),
      isExecutive: Boolean(row.is_executive),
      execSurcharge: Number(row.exec_surcharge) || 0,
      showOnWebsite: row.show_on_website !== false,
      driver: row.assigned_driver || '',
      status: row.status === 'On Duty' ? 'Available' : (row.status === 'On Trip' ? 'On Journey' : (row.status || 'Available')),
      img: row.img || defaultImg
    };
  }

  // Load 100% Live Admin Dashboard Data from Supabase (Zero Mock Fallbacks)
  async function loadAdminDashboard(options = {}) {
    if (!isAdminPanelUnlocked()) {
      document.body.classList.remove('in-admin-portal');
      stopAdminRealtimeSync();
      return;
    }
    try {
      const [fetchedBookings, fetchedPayments, fetchedProfiles, fetchedFleet, fetchedVehicles, fetchedNotifications, fetchedSettings] = await Promise.all([
        fetchBookings(),
        fetchPayments(),
        fetchProfiles(),
        fetchFleet(),
        fetchVehicles(),
        fetchNotifications(),
        fetchSystemSettings()
      ]);

      // 1. Live Bookings
      state.admin.bookings = Array.isArray(fetchedBookings) ? fetchedBookings : [];

      // 2. Live Payments Ledger
      state.admin.payments = Array.isArray(fetchedPayments) ? fetchedPayments : [];

      // 3. Live Customer & Admin Profiles
      if (Array.isArray(fetchedProfiles)) {
        state.admin.users = fetchedProfiles
          .filter(p => String(p.email || '').toLowerCase() !== 'admin@example.com')
          .map(p => {
            const isAllowAdmin = isAllowedAdminEmail(p.email);
            return {
              id: p.id || p.user_id || 'usr-' + Date.now(),
              name: p.name || (p.email ? p.email.split('@')[0] : 'Customer'),
              email: p.email || '',
              phone: p.phone || '',
              tier: isAllowAdmin ? 'Executive Super Admin' : (p.tier === 'Executive Super Admin' ? 'Standard' : (p.tier || 'Standard')),
              role: isAllowAdmin ? 'admin' : 'customer',
              isAdmin: isAllowAdmin,
              status: p.status || 'Active',
              location: p.address || 'Central Bedfordshire, UK',
              notes: p.notes || '',
              rides: Number(p.trips_count || 0),
              spent: Number(p.total_spent || 0)
            };
          });
      } else {
        state.admin.users = [];
      }

      // 4. Live Chauffeur Drivers (`public.fleet`) & Dedicated Fleet Vehicles (`public.vehicles`)
      if (Array.isArray(fetchedFleet)) {
        state.admin.drivers = fetchedFleet
          .filter(f => String(f.role || '').toLowerCase() !== 'fleet vehicle')
          .map(mapFleetRowToDriver);
      } else {
        state.admin.drivers = [];
      }

      if (Array.isArray(fetchedVehicles)) {
        state.admin.cars = fetchedVehicles.map(mapVehicleRowToCar);
        await syncPublicFleetFromSupabase(fetchedVehicles);
      } else {
        state.admin.cars = [];
      }

      // 5. Live Website Activity & Enquiries Feed
      state.admin.notifications = Array.isArray(fetchedNotifications) ? fetchedNotifications : [];

      // 6. Live System Settings
      if (fetchedSettings && fetchedSettings.base_rate_per_mile) {
        state.admin.rates.perMileRate = Number(fetchedSettings.base_rate_per_mile) || 2.50;
      }

      // Start Supabase Realtime subscription for instant live updates
      startAdminRealtimeSync();

      // Populate dropdowns in modals
      populateAdminModalDropdowns();

      // Render all live admin panes
      updateAdminKpis();
      updateAdminOverview();
      renderAdminBookings();
      renderAdminPayments();
      renderAdminNotifications();
      renderAdminUsers();
      renderAdminDrivers();
      renderAdminCars();

      // Sync System Rates Inputs
      const r = state.admin.rates;
      if (document.getElementById('sysRateHeathrow')) document.getElementById('sysRateHeathrow').value = r.heathrow || 120;
      if (document.getElementById('sysRateGatwick')) document.getElementById('sysRateGatwick').value = r.gatwick || 160;
      if (document.getElementById('sysRateLuton')) document.getElementById('sysRateLuton').value = r.luton || 55;
      if (document.getElementById('sysRateStansted')) document.getElementById('sysRateStansted').value = r.stansted || 110;
      if (document.getElementById('sysRateBirmingham')) document.getElementById('sysRateBirmingham').value = r.birmingham || 150;
      if (document.getElementById('sysRateBristol')) document.getElementById('sysRateBristol').value = r.bristol || 300;
      if (document.getElementById('sysRatePetrol')) document.getElementById('sysRatePetrol').value = Number(r.petrolPrice || 1.45).toFixed(2);
      if (document.getElementById('sysRatePerMile')) document.getElementById('sysRatePerMile').value = Number(r.perMileRate || 2.50).toFixed(2);
      renderAdminRegionalRateMatrix();

      // Sync System Policies Checkboxes
      const p = state.admin.policies;
      if (document.getElementById('sysToggleMeetGreet')) document.getElementById('sysToggleMeetGreet').checked = !!p.meetGreet;
      if (document.getElementById('sysToggleFreeWait')) document.getElementById('sysToggleFreeWait').checked = !!p.freeWait;
      if (document.getElementById('sysToggleEmergency')) document.getElementById('sysToggleEmergency').checked = !!p.emergencyBanner;

      // Update DB Status indicator in Admin
      const adminDbBadge = document.getElementById('adminDbStatusBadge');
      if (adminDbBadge) {
        const connected = Array.isArray(fetchedBookings);
        adminDbBadge.textContent = connected ? 'Supabase Live Connected' : 'Supabase Sync Warning';
        adminDbBadge.className = connected ? 'badge-status badge-confirmed' : 'badge-status badge-cancelled';
      }
    } catch (err) {
      if (!options.silent) console.error('Error loading admin dashboard:', err);
    }
  }

  function buildUnifiedPaymentsLedger() {
    const bookings = state.admin.bookings || [];
    const livePayments = state.admin.payments || [];
    const ledger = [];
    const seenBookingRefs = new Set();

    livePayments.forEach(p => {
      const refKey = String(p.booking_ref || '').trim().toLowerCase();
      if (refKey) seenBookingRefs.add(refKey);
      const matchedBooking = bookings.find(b => String(b.ref || '').trim().toLowerCase() === refKey);
      ledger.push({
        paymentId: p.id || null,
        txn_id: p.txn_id || '',
        receipt_ref: p.receipt_ref || '',
        ref: p.booking_ref || p.txn_id || 'TXN',
        customer_name: p.customer_name || matchedBooking?.customer_name || 'Customer',
        customer_email: p.customer_email || matchedBooking?.customer_email || '',
        route: p.route || (matchedBooking ? `${matchedBooking.pickup || ''} → ${matchedBooking.dropoff || ''}` : (p.notes || p.receipt_ref || 'Online Payment')),
        notes: p.notes || '',
        dateStr: p.date || (p.created_at ? new Date(p.created_at).toLocaleString('en-GB') : ''),
        amount: Number(p.amount) || 0,
        method: p.method || p.payment_method || matchedBooking?.payment_method || 'SumUp Checkout',
        status: p.status || 'Paid'
      });
    });

    bookings.forEach(b => {
      const refKey = String(b.ref || '').trim().toLowerCase();
      if (!seenBookingRefs.has(refKey)) {
        ledger.push({
          paymentId: null,
          txn_id: '',
          receipt_ref: '',
          ref: b.ref && b.ref.startsWith('#') ? b.ref : `#${b.ref || 'JR-0000'}`,
          customer_name: b.customer_name || 'Passenger',
          customer_email: b.customer_email || '',
          route: `${b.pickup || ''} → ${b.dropoff || ''}`,
          notes: '',
          dateStr: `${formatDateDisplay(b.date)} ${b.time || ''}`.trim(),
          amount: Number(b.amount) || 0,
          method: b.payment_method || 'Online Checkout',
          status: b.payment_status || 'Pending'
        });
      }
    });
    return ledger;
  }

  // Update KPI Metric Cards & Tab Badges
  function updateAdminKpis() {
    const bookings = state.admin.bookings || [];
    const cars = state.admin.cars || [];
    const drivers = state.admin.drivers || [];
    const users = state.admin.users || [];
    const ledger = buildUnifiedPaymentsLedger();

    const totalBookings = bookings.length;
    const totalRev = ledger
      .filter(r => ['paid', 'confirmed'].includes(String(r.status || '').toLowerCase()))
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const activeCarsCount = cars.filter(c => c.status === 'Available' || c.status === 'On Journey').length;
    const onDutyDriversCount = drivers.filter(d => d.status === 'On Duty' || d.status === 'On Trip').length;
    const pendingTrips = bookings.filter(b => b.status === 'Confirmed' || b.status === 'En Route').length;
    const corporateUsersCount = users.filter(u => u.tier === 'Corporate').length;

    // Daily Completed Rides calculation
    const todayDateStr = new Date().toISOString().split('T')[0];
    const completedToday = bookings.filter(b => {
      if (b.status !== 'Completed') return false;
      const cDate = b.completed_date || (b.completed_at ? b.completed_at.split('T')[0] : b.date);
      return cDate === todayDateStr;
    });
    const todayCompletedCount = completedToday.length;
    const todayCompletedRev = completedToday.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

    const elTotal = document.getElementById('adminKpiTotalBookings');
    const elRev = document.getElementById('adminKpiRevenue');
    const elCars = document.getElementById('adminKpiActiveCars');
    const elDrivers = document.getElementById('adminKpiActiveDrivers');
    const elPending = document.getElementById('adminKpiPending');
    const elUsers = document.getElementById('adminKpiTotalUsers');
    const elVip = document.getElementById('adminKpiVipUsers');
    const elCompletedToday = document.getElementById('adminKpiCompletedToday');
    const elCompletedRev = document.getElementById('adminKpiCompletedRev');

    if (elTotal) elTotal.textContent = totalBookings;
    if (elRev) elRev.textContent = `£${totalRev.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Revenue`;
    if (elCars) elCars.textContent = `${activeCarsCount} / ${cars.length}`;
    if (elDrivers) elDrivers.textContent = `${onDutyDriversCount} / ${drivers.length}`;
    if (elPending) elPending.textContent = pendingTrips;
    if (elUsers) elUsers.textContent = users.length;
    if (elVip) elVip.textContent = `${corporateUsersCount} Corporate Accounts`;
    if (elCompletedToday) elCompletedToday.textContent = todayCompletedCount;
    if (elCompletedRev) elCompletedRev.textContent = `£${todayCompletedRev.toFixed(2)} Today`;

    // Legacy tab badges
    const bCount = document.getElementById('adminBadgeBookingsCount');
    const uCount = document.getElementById('adminBadgeUsersCount');
    const cCount = document.getElementById('adminBadgeCarsCount');
    const dCount = document.getElementById('adminBadgeDriversCount');

    if (bCount) bCount.textContent = totalBookings;
    if (uCount) uCount.textContent = users.length;
    if (cCount) cCount.textContent = cars.length;
    if (dCount) dCount.textContent = onDutyDriversCount;

    // Subtab counts in Fleet pane
    const subCars = document.getElementById('adminSubtabCarsCount');
    const subDrivers = document.getElementById('adminSubtabDriversCount');
    if (subCars) subCars.textContent = cars.length;
    if (subDrivers) subDrivers.textContent = drivers.length;

    // Keep overview KPIs synchronized
    updateAdminOverview();
  }

  // Render Executive Command Overview matching the user's dashboard screenshot
  function updateAdminOverview() {
    const bookings = state.admin.bookings || [];
    const drivers = state.admin.drivers || [];
    const ledger = buildUnifiedPaymentsLedger();

    // Confirmed Revenue: settled / paid records from live payments + active bookings
    const confirmedRev = ledger
      .filter(r => ['paid', 'confirmed'].includes(String(r.status || '').toLowerCase()))
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    const totalBookings = bookings.length;
    const activeTransit = bookings.filter(b => {
      const s = (b.status || '').toLowerCase();
      return s === 'en route' || s === 'on journey' || s === 'in transit';
    }).length;

    const pendingAction = bookings.filter(b => {
      const s = (b.status || '').toLowerCase();
      const p = (b.payment_status || '').toLowerCase();
      return s === 'pending' || (p && p !== 'paid' && s !== 'cancelled');
    }).length;

    const activeChauffeurs = drivers.filter(d => d.status === 'On Duty' || d.status === 'On Trip').length || drivers.length;

    // 1. KPI Cards
    const elRev = document.getElementById('adminOverviewConfirmedRev');
    if (elRev) {
      elRev.innerHTML = `&pound;${confirmedRev.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    const elTot = document.getElementById('adminOverviewTotalBookings');
    if (elTot) elTot.textContent = totalBookings;

    const elTransitPill = document.getElementById('adminOverviewActiveTransitPill');
    if (elTransitPill) elTransitPill.textContent = `${activeTransit} Active`;

    const elPending = document.getElementById('adminOverviewPendingAction');
    if (elPending) elPending.textContent = pendingAction;

    const elChauffeurs = document.getElementById('adminOverviewActiveChauffeurs');
    if (elChauffeurs) elChauffeurs.textContent = activeChauffeurs;

    // 2. Sidebar Badges
    const badgeBookings = document.getElementById('admNavBookingsBadge');
    if (badgeBookings) badgeBookings.textContent = totalBookings;
    const badgePayments = document.getElementById('admNavPaymentsBadge');
    if (badgePayments) badgePayments.textContent = pendingAction;

    // 3. Active Fleet Dispatches & Live Transfers Table
    const tbodyDispatches = document.getElementById('adminOverviewDispatchesBody');
    if (tbodyDispatches) {
      const activeList = bookings.filter(b => {
        const s = (b.status || '').toLowerCase();
        return s === 'en route' || s === 'on journey' || s === 'in transit';
      });

      if (activeList.length === 0) {
        tbodyDispatches.innerHTML = `
          <tr>
            <td colspan="6" class="adm-empty-cell">
              No active dispatches right now. All scheduled trips completed.
            </td>
          </tr>
        `;
      } else {
        tbodyDispatches.innerHTML = activeList.map(b => {
          const ref = b.ref && b.ref.startsWith('#') ? b.ref : `#${b.ref || 'JR-0000'}`;
          const safeRef = ref.replace(/'/g, "\\'");
          return `
            <tr>
              <td><strong style="color: var(--color-navy);">${ref}</strong></td>
              <td><strong>${b.customer_name || 'Passenger'}</strong></td>
              <td>${b.pickup || ''} &rarr; ${b.dropoff || ''}</td>
              <td><span class="badge-status badge-confirmed">${b.status}</span></td>
              <td>${b.assigned_driver || 'Unassigned'}</td>
              <td>
                <button type="button" class="btn btn-outline btn-xs" onclick="App.trackTripLive('${safeRef}')">🛰️ Track</button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }

    // 4. Vehicle Class Revenue Breakdown
    let revSedan = 0;
    let revEstate = 0;
    let revBusiness = 0;
    let revMpv = 0;

    bookings.forEach(b => {
      const v = (b.vehicle || '').toLowerCase();
      const amt = Number(b.amount) || 0;
      if (v.includes('4 seater') || v.includes('sedan')) revSedan += amt;
      else if (v.includes('terrain') || v.includes('estate')) revEstate += amt;
      else if (v.includes('6 seater') || v.includes('business') || v.includes('executive')) revBusiness += amt;
      else if (v.includes('8 seater') || v.includes('mpv')) revMpv += amt;
      else revSedan += amt;
    });

    const elSedan = document.getElementById('adminRevExecutiveSedan');
    const elEstate = document.getElementById('adminRevExecutiveEstate');
    const elBusiness = document.getElementById('adminRevBusinessClass');
    const elMpv = document.getElementById('adminRevLuxuryMPV');

    if (elSedan) elSedan.textContent = `£${revSedan.toFixed(2)}`;
    if (elEstate) elEstate.textContent = `£${revEstate.toFixed(2)}`;
    if (elBusiness) elBusiness.textContent = `£${revBusiness.toFixed(2)}`;
    if (elMpv) elMpv.textContent = `£${revMpv.toFixed(2)}`;

    // 5. Live Airport Telemetry (Actual Covered Airports)
    let countLHR = 0;
    let countLGW = 0;
    let countLTN = 0;
    let countSTN = 0;
    let countLCY = 0;

    bookings.forEach(b => {
      const route = `${b.pickup || ''} ${b.dropoff || ''}`.toLowerCase();
      if (route.includes('heathrow') || route.includes('lhr')) countLHR++;
      if (route.includes('gatwick') || route.includes('lgw')) countLGW++;
      if (route.includes('luton') || route.includes('ltn')) countLTN++;
      if (route.includes('stansted') || route.includes('stn')) countSTN++;
      if (route.includes('london city') || route.includes('lcy')) countLCY++;
    });

    const elLHR = document.getElementById('adminAirportHeathrow');
    const elLGW = document.getElementById('adminAirportGatwick');
    const elLTN = document.getElementById('adminAirportLuton');
    const elSTN = document.getElementById('adminAirportStansted');
    const elLCY = document.getElementById('adminAirportLondonCity');

    if (elLHR) elLHR.textContent = `${countLHR} Transfers`;
    if (elLGW) elLGW.textContent = `${countLGW} Transfers`;
    if (elLTN) elLTN.textContent = `${countLTN} Transfers`;
    if (elSTN) elSTN.textContent = `${countSTN} Transfers`;
    if (elLCY) elLCY.textContent = `${countLCY} Transfers`;

    // 6. Live Website Activity & Enquiries Preview in Overview
    const alerts = state.admin.notifications || [];
    const unreadCount = alerts.filter(n => !n.read).length;
    const badgeAlerts = document.getElementById('admNavAlertsBadge');
    if (badgeAlerts) badgeAlerts.textContent = unreadCount;

    const overviewAlerts = document.getElementById('adminOverviewNotificationsList');
    if (overviewAlerts) {
      if (alerts.length === 0) {
        overviewAlerts.innerHTML = `<div class="adm-empty-cell">No live bookings, payments, signups, or customer enquiries recorded yet.</div>`;
      } else {
        overviewAlerts.innerHTML = alerts.slice(0, 6).map(n => {
          const ts = n.created_at
            ? new Date(n.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
            : (n.time || 'Live');
          return `
            <div class="adm-breakdown-item" style="align-items: flex-start; gap: 12px;">
              <div style="flex:1; min-width:0;">
                <strong style="display:block; color: var(--color-navy); font-size:0.86rem;">${escapeHtml(n.title || 'Activity')}</strong>
                <span class="text-xs text-muted" style="display:block; margin-top:2px;">${escapeHtml(n.message || '')}</span>
              </div>
              <span class="adm-breakdown-badge" style="white-space:nowrap;">${escapeHtml(ts)}</span>
            </div>
          `;
        }).join('');
      }
    }
  }

  // Render Live Website Activity & Enquiries Tab
  function renderAdminNotifications() {
    const tbody = document.getElementById('adminNotificationsTableBody');
    const alerts = state.admin.notifications || [];
    const unreadCount = alerts.filter(n => !n.read).length;
    const badgeAlerts = document.getElementById('admNavAlertsBadge');
    if (badgeAlerts) badgeAlerts.textContent = unreadCount;
    if (!tbody) return;

    if (alerts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="adm-empty-cell">No live activity or customer enquiries recorded yet. New bookings, payments, signups, and Contact Form messages appear here automatically.</td></tr>`;
      return;
    }

    tbody.innerHTML = alerts.map(n => {
      const ts = n.created_at
        ? new Date(n.created_at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : (n.time || 'Recent');
      const safeId = String(n.id || '').replace(/'/g, "\\'");
      const typeLabel = String(n.type || 'event').replace(/_/g, ' ').toUpperCase();
      return `
        <tr>
          <td><span class="badge-status badge-confirmed" style="font-size:0.68rem;">${escapeHtml(typeLabel)}</span></td>
          <td><strong style="color: var(--color-navy);">${escapeHtml(n.title || 'Notification')}</strong></td>
          <td style="max-width: 380px; font-size:0.84rem; color:#334155;">${escapeHtml(n.message || '')}</td>
          <td class="text-xs text-muted">${escapeHtml(ts)}</td>
          <td><span class="badge-status ${n.read ? 'badge-completed' : 'badge-confirmed'}">${n.read ? 'Read' : 'New'}</span></td>
          <td class="text-right">
            <div class="table-action-btns" style="justify-content: flex-end; gap: 4px;">
              ${!n.read && n.id ? `<button type="button" class="btn btn-outline btn-xs" onclick="App.markAdminNotificationRead('${safeId}')">✓ Read</button>` : ''}
              ${n.id ? `<button type="button" class="btn btn-outline btn-xs" style="color:#b91c1c; border-color:#fecaca;" onclick="App.removeAdminNotification('${safeId}')">🗑️</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function markAdminNotificationRead(id) {
    if (!requireAdminAccess()) return;
    const item = (state.admin.notifications || []).find(n => String(n.id) === String(id));
    if (item) item.read = true;
    await markNotificationRead(id);
    renderAdminNotifications();
    updateAdminOverview();
  }

  async function removeAdminNotification(id) {
    if (!requireAdminAccess()) return;
    state.admin.notifications = (state.admin.notifications || []).filter(n => String(n.id) !== String(id));
    await deleteNotification(id);
    renderAdminNotifications();
    updateAdminOverview();
    showToast('Activity record removed.');
  }

  // Render Live Payments & Billing Tab (combines Supabase payments ledger + bookings cleanly)
  function renderAdminPayments() {
    const tbody = document.getElementById('adminPaymentsTableBody');
    if (!tbody) return;

    const fullLedger = buildUnifiedPaymentsLedger();
    const filter = state.admin.paymentsFilter || 'all';
    const query = String(state.admin.paymentsSearch || '').trim().toLowerCase();

    const settledRows = fullLedger.filter(r => ['paid', 'confirmed'].includes(String(r.status || '').toLowerCase()));
    const pendingRows = fullLedger.filter(r => String(r.status || '').toLowerCase() === 'pending' || String(r.status || '').toLowerCase().includes('cash'));
    const totalRev = settledRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    const avgFare = settledRows.length > 0 ? totalRev / settledRows.length : 0;
    const pendingBal = pendingRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

    const elTotRev = document.getElementById('adminPaymentsTotalRev');
    const elSettled = document.getElementById('adminPaymentsSettledCount');
    const elAvg = document.getElementById('adminPaymentsAvgFare');
    const elPending = document.getElementById('adminPaymentsPendingBal');
    const elPendingNote = document.getElementById('adminPaymentsPendingCountNote');

    if (elTotRev) elTotRev.textContent = `£${totalRev.toFixed(2)}`;
    if (elSettled) elSettled.textContent = settledRows.length;
    if (elAvg) elAvg.textContent = `£${avgFare.toFixed(2)}`;
    if (elPending) elPending.textContent = `£${pendingBal.toFixed(2)}`;
    if (elPendingNote) elPendingNote.textContent = `${pendingRows.length} pending payment${pendingRows.length === 1 ? '' : 's'}`;

    let filtered = fullLedger;
    if (filter !== 'all') {
      filtered = filtered.filter(r => {
        const s = String(r.status || '').toLowerCase();
        if (filter === 'Paid') return s === 'paid' || s === 'confirmed';
        if (filter === 'Pending') return s === 'pending' || s.includes('cash') || s === 'unpaid';
        return s === filter.toLowerCase();
      });
    }
    if (query) {
      filtered = filtered.filter(r => {
        const hay = `${r.ref} ${r.txn_id} ${r.customer_name} ${r.customer_email} ${r.route} ${r.method} ${r.status} ${r.notes}`.toLowerCase();
        return hay.includes(query);
      });
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="adm-empty-cell">No payment records found. Online checkouts, SumUp/Stripe Payment Links, and manually logged payments save here automatically.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const lowerStatus = String(r.status || '').toLowerCase();
      const isPaid = lowerStatus === 'paid' || lowerStatus === 'confirmed';
      const isRefunded = lowerStatus === 'refunded' || lowerStatus === 'failed';
      const statusClass = isPaid ? 'badge-completed' : (isRefunded ? 'badge-cancelled' : 'badge-en-route');
      const statusIcon = isPaid ? '✓' : (isRefunded ? '↩' : '⏳');
      const safeId = String(r.paymentId || '').replace(/'/g, "\\'");
      const safeRef = String(r.ref || '').replace(/'/g, "\\'");

      return `
        <tr>
          <td>
            <strong>${escapeHtml(r.ref)}</strong>
            ${r.txn_id ? `<div class="text-xs text-muted">${escapeHtml(r.txn_id)}</div>` : ''}
          </td>
          <td>
            <strong>${escapeHtml(r.customer_name)}</strong>
            <div class="text-xs text-muted">${escapeHtml(r.customer_email || '—')}</div>
          </td>
          <td>
            <div>${escapeHtml(r.route)}</div>
            ${r.notes ? `<div class="text-xs text-muted">${escapeHtml(r.notes)}</div>` : ''}
          </td>
          <td>${escapeHtml(r.dateStr)}</td>
          <td><strong>&pound;${Number(r.amount || 0).toFixed(2)}</strong></td>
          <td><span class="badge-status badge-confirmed">💳 ${escapeHtml(r.method)}</span></td>
          <td><span class="badge-status ${statusClass}">${statusIcon} ${escapeHtml(r.status)}</span></td>
          <td class="text-right">
            <div class="table-action-btns" style="justify-content: flex-end; gap: 4px;">
              ${!isPaid ? `<button type="button" class="btn btn-outline btn-xs" style="color: #15803d; border-color: #86efac; background: #f0fdf4;" onclick="App.markPaymentStatusFromAdmin('${safeId}', '${safeRef}', 'Paid')">✓ Mark Paid</button>` : ''}
              ${isPaid && r.paymentId ? `<button type="button" class="btn btn-outline btn-xs" style="color: #b45309; border-color: #fde68a;" onclick="App.markPaymentStatusFromAdmin('${safeId}', '${safeRef}', 'Refunded')">↩ Refund</button>` : ''}
              ${r.paymentId ? `<button type="button" class="btn btn-outline btn-xs" style="color: #b91c1c; border-color: #fecaca;" title="Delete Payment Record" onclick="App.deletePaymentFromAdmin('${safeId}')">🗑️</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterAdminPayments(status, btn) {
    state.admin.paymentsFilter = status || 'all';
    document.querySelectorAll('#adminPaymentFilterTabs .bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAdminPayments();
  }

  function searchAdminPayments(query) {
    state.admin.paymentsSearch = query || '';
    renderAdminPayments();
  }

  function openRecordPaymentModal() {
    if (!requireAdminAccess()) return;
    const modal = document.getElementById('modalAdminRecordPayment');
    const refInput = document.getElementById('payFormRef');
    if (refInput && !refInput.value) {
      refInput.value = '#JR-' + Math.floor(1000 + Math.random() * 9000);
    }
    if (modal) modal.classList.add('show');
  }

  function closeRecordPaymentModal() {
    const modal = document.getElementById('modalAdminRecordPayment');
    if (modal) modal.classList.remove('show');
    document.getElementById('formAdminRecordPayment')?.reset();
  }

  async function handleRecordPaymentSubmit(e) {
    e.preventDefault();
    if (!requireAdminAccess()) return;

    const rawRef = (document.getElementById('payFormRef')?.value || '').trim();
    const bookingRef = rawRef || ('#JR-' + Math.floor(1000 + Math.random() * 9000));
    const amount = Number(document.getElementById('payFormAmount')?.value || 0);
    const customerName = (document.getElementById('payFormCustomerName')?.value || '').trim();
    const customerEmail = (document.getElementById('payFormCustomerEmail')?.value || '').trim();
    const route = (document.getElementById('payFormRoute')?.value || '').trim() || 'Direct Transfer Payment';
    const method = document.getElementById('payFormMethod')?.value || 'SumUp Card Machine';
    const status = document.getElementById('payFormStatus')?.value || 'Paid';
    const notes = (document.getElementById('payFormNotes')?.value || '').trim();

    if (!customerName || !Number.isFinite(amount) || amount <= 0) {
      showToast('Please enter a valid customer name and amount (£).');
      return;
    }

    const res = await insertPayment({
      booking_ref: bookingRef,
      customer_name: customerName,
      customer_email: customerEmail,
      amount,
      method,
      status,
      route,
      notes: notes || 'Recorded manually in Admin Panel',
      allowDuplicate: true
    });

    if (!res?.success) {
      showToast(`❌ Could not save payment to Supabase: ${res?.error || 'Database error'}`);
      return;
    }

    // If booking_ref matches an existing booking, synchronize its payment status too
    const matchedBooking = (state.admin.bookings || []).find(b => String(b.ref || '').trim().toLowerCase() === bookingRef.toLowerCase());
    if (matchedBooking) {
      await updateBooking(bookingRef, { payment_status: status, payment_method: method });
    }

    await insertNotification({
      ntf_id: `PAY-${Date.now().toString().slice(-6)}`,
      title: `💳 Payment Recorded (${bookingRef})`,
      message: `${customerName} • £${amount.toFixed(2)} (${status}) via ${method} — ${route}`,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      type: 'payment',
      read: false
    });

    closeRecordPaymentModal();
    await loadAdminDashboard({ silent: true });
    showToast(`✅ Payment £${amount.toFixed(2)} (${bookingRef}) saved live to Admin Panel!`);
  }

  async function markPaymentStatusFromAdmin(paymentId, bookingRef, newStatus) {
    if (!requireAdminAccess()) return;
    if (paymentId) {
      const res = await updatePayment(paymentId, { status: newStatus });
      if (!res?.success) {
        showToast(`❌ Failed to update payment status: ${res?.error || 'Error'}`);
        return;
      }
    } else if (bookingRef) {
      const matchedBooking = (state.admin.bookings || []).find(b => String(b.ref || '').trim().toLowerCase() === String(bookingRef).trim().toLowerCase());
      await insertPayment({
        booking_ref: bookingRef,
        customer_name: matchedBooking?.customer_name || 'Passenger',
        customer_email: matchedBooking?.customer_email || '',
        amount: Number(matchedBooking?.amount || 0),
        method: matchedBooking?.payment_method || 'Dispatch Direct',
        status: newStatus,
        route: matchedBooking ? `${matchedBooking.pickup || ''} → ${matchedBooking.dropoff || ''}` : 'Direct Payment'
      });
    }

    if (bookingRef) {
      const matchedBooking = (state.admin.bookings || []).find(b => String(b.ref || '').trim().toLowerCase() === String(bookingRef).trim().toLowerCase());
      if (matchedBooking) {
        await updateBooking(bookingRef, { payment_status: newStatus });
      }
    }

    await loadAdminDashboard({ silent: true });
    showToast(`✅ Payment ${bookingRef || ''} updated to ${newStatus} in Supabase.`);
  }

  async function deletePaymentFromAdmin(paymentId) {
    if (!requireAdminAccess() || !paymentId) return;
    if (!confirm('Permanently delete this payment record from Supabase?')) return;
    const res = await deletePayment(paymentId);
    if (!res?.success) {
      showToast(`❌ Failed to delete payment: ${res?.error || 'Error'}`);
      return;
    }
    await loadAdminDashboard({ silent: true });
    showToast('Payment record deleted from Supabase.');
  }

  // Switch Sub-tabs (Overview, Live Bookings, Payments, Alerts/Enquiries, Users, Fleet, System)
  function switchAdminTab(tabName, clickedBtn) {
    if (!tabName) tabName = 'overview';
    if (tabName === 'live-map') tabName = 'bookings';
    state.admin.activeTab = tabName;

    // Update active class on sidebar items
    document.querySelectorAll('.adm-nav-item').forEach(btn => btn.classList.remove('active'));
    if (clickedBtn && clickedBtn.classList.contains('adm-nav-item')) {
      clickedBtn.classList.add('active');
    } else {
      const targetBtn = document.querySelector(`.adm-nav-item[data-admin-tab="${tabName}"]`);
      if (targetBtn) targetBtn.classList.add('active');
    }

    // Toggle panes
    document.querySelectorAll('.adm-pane').forEach(pane => pane.classList.remove('active'));
    const paneMap = {
      'overview': 'adminPaneOverview',
      'bookings': 'adminPaneBookings',
      'payments': 'adminPanePayments',
      'notifications': 'adminPaneNotifications',
      'users': 'adminPaneUsers',
      'fleet': 'adminPaneFleet',
      'cars': 'adminPaneFleet',
      'drivers': 'adminPaneFleet',
      'system': 'adminPaneSystem'
    };
    const targetPaneId = paneMap[tabName] || 'adminPaneOverview';
    const targetPane = document.getElementById(targetPaneId);
    if (targetPane) targetPane.classList.add('active');

    // Trigger tab specific renders
    if (tabName === 'overview') {
      updateAdminOverview();
    } else if (tabName === 'bookings') {
      renderAdminBookings();
    } else if (tabName === 'payments') {
      renderAdminPayments();
    } else if (tabName === 'notifications') {
      renderAdminNotifications();
    } else if (tabName === 'users') {
      renderAdminUsers();
    } else if (tabName === 'fleet' || tabName === 'cars' || tabName === 'drivers') {
      renderAdminCars();
      renderAdminDrivers();
      if (tabName === 'drivers') switchFleetSubTab('drivers');
      else if (tabName === 'cars') switchFleetSubTab('cars');
    }
  }

  // Switch subtab between Cars and Drivers within Fleet pane
  function switchFleetSubTab(subTab) {
    const btnCars = document.getElementById('btnSubtabCars');
    const btnDrivers = document.getElementById('btnSubtabDrivers');
    const secCars = document.getElementById('adminFleetCarsSection');
    const secDrivers = document.getElementById('adminFleetDriversSection');

    if (subTab === 'drivers') {
      btnDrivers?.classList.add('active');
      btnCars?.classList.remove('active');
      if (secCars) secCars.style.display = 'none';
      if (secDrivers) secDrivers.style.display = 'block';
      renderAdminDrivers();
    } else {
      btnCars?.classList.add('active');
      btnDrivers?.classList.remove('active');
      if (secCars) secCars.style.display = 'block';
      if (secDrivers) secDrivers.style.display = 'none';
      renderAdminCars();
    }
  }

  // Export entire Admin Database as JSON
  function exportAdminDatabase() {
    if (!requireAdminAccess()) return;
    const data = {
      app: "Jo's Rural Cars Dispatch Command",
      version: "2.6.0",
      exportedAt: new Date().toISOString(),
      confirmedRevenue: state.admin.bookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0),
      bookings: state.admin.bookings || [],
      users: state.admin.users || [],
      cars: state.admin.cars || [],
      drivers: state.admin.drivers || [],
      rates: state.admin.rates || {},
      policies: state.admin.policies || {}
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jos_rural_cars_dispatch_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Dispatch Database exported as JSON successfully.');
  }

  // Global search from top bar
  function searchAdminGlobally(query) {
    query = (query || '').trim();
    if (!query) {
      if (state.admin.activeTab === 'bookings') {
        state.admin.bookingsSearch = '';
        renderAdminBookings();
      }
      return;
    }
    // Switch to bookings tab and filter
    switchAdminTab('bookings');
    const searchInp = document.getElementById('adminBookingSearch');
    if (searchInp) searchInp.value = query;
    state.admin.bookingsSearch = query;
    renderAdminBookings();
  }

  // Mobile sidebar toggle
  function toggleAdminSidebar() {
    const sidebar = document.getElementById('admSidebar');
    if (sidebar) sidebar.classList.toggle('open');
  }

  // Radar synchronizer toast
  function toggleRadarMode() {
    showToast('UK Flight Radar synchronized. Live ADS-B telemetry active.');
  }

  // Render Bookings Dispatch Grid
  function renderAdminBookings() {
    const tbody = document.getElementById('adminBookingsTableBody');
    if (!tbody) return;

    const filter = (state.admin.bookingsFilter || 'all').toLowerCase();
    const query = (state.admin.bookingsSearch || '').toLowerCase().trim();

    let list = state.admin.bookings || [];

    // Filter by status tab
    if (filter !== 'all') {
      list = list.filter(b => {
        const s = (b.status || '').toLowerCase();
        if (filter === 'en route') return s === 'en route' || s === 'on journey' || s === 'in transit';
        return s === filter;
      });
    }

    // Filter by search query
    if (query) {
      list = list.filter(b => {
        const text = `${b.ref || ''} ${b.customer_name || ''} ${b.customer_phone || ''} ${b.pickup || ''} ${b.dropoff || ''} ${b.assigned_driver || ''}`.toLowerCase();
        return text.includes(query);
      });
    }

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 36px 20px; color: #64748b;">
            <span style="font-size: 1.8rem; display: block; margin-bottom: 8px;">📭</span>
            <strong>No bookings found matching current filters</strong>
            <p class="text-xs" style="margin-top: 4px;">Try selecting "All" or create a new dispatch booking using the button above.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(b => {
      const ref = b.ref && b.ref.startsWith('#') ? b.ref : `#${b.ref || 'JR-0000'}`;
      const status = b.status || 'Confirmed';
      const statusClass = status.toLowerCase().replace(/\s+/g, '-');
      const safeRef = ref.replace(/'/g, "\\'");
      const dateDisplay = formatDateDisplay(b.date);
      const timeDisplay = b.time || '04:30';
      const amount = Number(b.amount) || 75;
      const passName = b.customer_name || 'Passenger';
      const passPhone = b.customer_phone || '';
      const assigned = b.assigned_driver || '';
      const flightBadge = b.flight_number ? `<span class="badge-status badge-confirmed" style="font-size: 0.65rem; margin-left: 4px;">✈️ ${b.flight_number}</span>` : '';

      return `
        <tr data-ref="${ref}">
          <td><strong style="color: var(--color-navy);">${ref}</strong></td>
          <td>
            <strong>${passName}</strong>
            ${passPhone ? `<div class="text-xs"><a href="tel:${passPhone}" style="color: #64748b; text-decoration: none;">📞 ${passPhone}</a></div>` : ''}
          </td>
          <td>
            <div style="font-size: 0.84rem; font-weight: 600; color: #1e293b;">${b.pickup || 'Pickup'} &rarr; ${b.dropoff || 'Dropoff'} ${flightBadge}</div>
          </td>
          <td>
            <div style="font-size: 0.82rem; color: #334155;">${dateDisplay}</div>
            <span class="text-xs text-muted">⏰ ${timeDisplay}</span>
            ${b.completed_at ? `<div class="text-xs" style="color: #15803d; font-weight: 600; margin-top: 2px;">✓ Completed Today</div>` : ''}
          </td>
          <td>
            <span class="text-xs font-semibold" style="color: var(--color-navy);">${b.vehicle || 'Executive Sedan'}</span>
          </td>
          <td>
            <select class="admin-select-sm" onchange="App.assignDriverFromAdmin('${safeRef}', this.value)" title="Assign Chauffeur">
              <option value="" ${!assigned ? 'selected' : ''}>Unassigned</option>
              ${state.admin.drivers.map(d => `<option value="${d.name}" ${assigned === d.name ? 'selected' : ''}>${d.name}</option>`).join('')}
            </select>
          </td>
          <td><strong style="color: var(--color-navy); font-family: var(--font-heading);">&pound;${amount.toFixed(2)}</strong></td>
          <td>
            <select class="admin-select-sm status-select status-${statusClass}" onchange="App.updateBookingStatusFromAdmin('${safeRef}', this.value)" title="Change Booking Status">
              <option value="Confirmed" ${status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="En Route" ${status === 'En Route' ? 'selected' : ''}>En Route</option>
              <option value="Completed" ${status === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="Cancelled" ${status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </td>
          <td class="text-right">
            <div class="table-action-btns" style="justify-content: flex-end; gap: 4px;">
              <button type="button" class="btn btn-outline btn-xs" style="color: #b45309; border-color: #fde68a; background: #fffbeb;" title="Live Chauffeur GPS Tracking" onclick="App.trackTripLive('${safeRef}')">🛰️ Track</button>
              ${status !== 'Completed' && status !== 'Cancelled' ? `
                <button type="button" class="btn btn-outline btn-xs" style="color: #15803d; border-color: #86efac; background: #f0fdf4; font-weight: 600;" title="Record Ride Completed" onclick="App.completeRideFromAdmin('${safeRef}')">
                  ✓ Complete
                </button>
              ` : `<span class="badge-status badge-completed" style="font-size: 0.72rem; padding: 2px 6px;">✓ Completed</span>`}
              ${passPhone ? `<a href="tel:${passPhone}" class="btn btn-outline btn-xs" title="Call Passenger">📞 Call</a>` : ''}
              <button type="button" class="btn btn-outline btn-xs" style="color: #b91c1c; border-color: #fecaca;" title="Cancel Booking" onclick="App.deleteBookingFromAdmin('${safeRef}')">✕</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Filter Bookings by status tab
  function filterAdminBookings(status, btn) {
    state.admin.bookingsFilter = status;
    document.querySelectorAll('#adminBookingFilterTabs .bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAdminBookings();
  }

  // Search Bookings
  function searchAdminBookings(query) {
    state.admin.bookingsSearch = query;
    renderAdminBookings();
  }

  // Record Daily Ride Completion in Admin Panel
  async function completeRideFromAdmin(ref) {
    const found = state.admin.bookings.find(b => b.ref === ref || `#${b.ref}` === ref);
    if (!found) return;

    const nowIso = new Date().toISOString();
    const todayDateStr = nowIso.split('T')[0];

    found.status = 'Completed';
    found.completed_at = nowIso;
    found.completed_date = todayDateStr;

    // Update assigned chauffeur: increment completed rides and set duty status to Available
    if (found.assigned_driver) {
      const drv = state.admin.drivers.find(d => d.name === found.assigned_driver);
      if (drv) {
        drv.rides = (drv.rides || 0) + 1;
        if (drv.status === 'On Trip') {
          drv.status = 'On Duty';
        }
        saveAdminDrivers();
      }
    }

    // Update vehicle: set back to Available if On Journey
    if (found.vehicle) {
      const car = state.admin.cars.find(c => found.vehicle.includes(c.plate) || (found.assigned_driver && c.driver === found.assigned_driver));
      if (car && car.status === 'On Journey') {
        car.status = 'Available';
        saveAdminCars();
      }
    }

    // Persist to localStorage
    saveAdminBookings();

    // Persist to Supabase `bookings` & `fleet`
    try {
      const completedNote = `Completed on ${todayDateStr} at ${new Date(nowIso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
      await updateBooking(ref, {
        status: 'Completed',
        admin_notes: found.admin_notes ? `${found.admin_notes} | ${completedNote}` : completedNote
      });
      if (found.assigned_driver) {
        const drv = state.admin.drivers.find(d => d.name === found.assigned_driver);
        if (drv && drv.id) {
          await updateFleetMember(drv.id, { trips_completed: drv.rides, status: 'Available' });
        }
      }
    } catch (e) {
      console.warn('Failed to update completed ride in Supabase:', e);
    }

    // Refresh KPIs & Views
    updateAdminKpis();
    renderAdminBookings();
    renderAdminDrivers();
    renderAdminCars();
    loadDashboardFromSupabase();

    showToast(`Journey ${ref} successfully recorded as Completed for today.`);
  }

  // Real-time Status Update via Admin
  async function updateBookingStatusFromAdmin(ref, newStatus) {
    if (newStatus === 'Completed') {
      return await completeRideFromAdmin(ref);
    }

    // 1. Update in local state
    const found = state.admin.bookings.find(b => b.ref === ref || `#${b.ref}` === ref);
    if (found) {
      found.status = newStatus;
    }
    saveAdminBookings();

    // 2. Persist to Supabase
    try {
      await updateBooking(ref, { status: newStatus });
    } catch (e) {
      console.warn('Failed to update booking status in Supabase:', e);
    }

    // 3. Update KPIs & re-render
    updateAdminKpis();
    renderAdminBookings();

    // 4. Update customer dashboard if rendered
    loadDashboardFromSupabase();

    showToast(`Journey ${ref} marked as ${newStatus}.`);
  }

  // Assign Chauffeur Driver via Admin
  async function assignDriverFromAdmin(ref, driverName) {
    const found = state.admin.bookings.find(b => b.ref === ref || `#${b.ref}` === ref);
    if (found) {
      found.assigned_driver = driverName;
      saveAdminBookings();
    }

    try {
      await updateBooking(ref, { assigned_driver: driverName });
    } catch (e) {
      console.warn('Failed to update driver in Supabase:', e);
    }

    renderAdminBookings();
    showToast(driverName ? `Assigned chauffeur ${driverName} to ${ref}.` : `Chauffeur unassigned from ${ref}.`);
  }

  // Cancel / Delete Booking from Admin
  async function deleteBookingFromAdmin(ref) {
    if (!requireAdminAccess()) return;
    if (!confirm(`Are you sure you want to cancel and remove booking ${ref}?`)) return;

    state.admin.bookings = state.admin.bookings.filter(b => b.ref !== ref && `#${b.ref}` !== ref);
    saveAdminBookings();

    try {
      await updateBooking(ref, { status: 'Cancelled', active: false });
    } catch (e) {
      console.warn('Failed to cancel booking in Supabase:', e);
    }

    updateAdminKpis();
    renderAdminBookings();
    loadDashboardFromSupabase();
    showToast(`Booking ${ref} cancelled.`);
  }

  // ==============================================================
  // USER & CUSTOMER ACCOUNTS MANAGEMENT METHODS
  // ==============================================================

  function saveAdminUsers() {
    try {
      localStorage.setItem('jos_admin_users', JSON.stringify(state.admin.users));
    } catch (e) {
      console.warn('Could not save users to localStorage:', e);
    }
  }

  // Render Registered Customers & Users Table
  function renderAdminUsers() {
    const tbody = document.getElementById('adminUsersTableBody');
    if (!tbody) return;

    const filter = (state.admin.usersFilter || 'all').toLowerCase();
    const query = (state.admin.usersSearch || '').toLowerCase().trim();

    let list = state.admin.users || [];

    // Filter by tier or status
    if (filter !== 'all') {
      list = list.filter(u => {
        const status = (u.status || '').toLowerCase();
        const tier = (u.tier || '').toLowerCase();
        return status === filter.toLowerCase() || tier === filter.toLowerCase();
      });
    }

    // Filter by search query
    if (query) {
      list = list.filter(u => {
        const text = `${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.tier || ''} ${u.location || ''}`.toLowerCase();
        return text.includes(query);
      });
    }

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 36px 20px; color: #64748b;">
            <span style="font-size: 1.8rem; display: block; margin-bottom: 8px;">👥</span>
            <strong>No customer accounts found matching current filters</strong>
            <p class="text-xs" style="margin-top: 4px;">Click "+ Add Customer" to register a passenger account.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(u => {
      const initials = (u.name || 'U').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
      const isActive = u.status === 'Active';
      const statusClass = isActive ? 'badge-confirmed' : 'badge-cancelled';
      const safeName = (u.name || '').replace(/'/g, "\\'");
      const safePhone = (u.phone || '').replace(/'/g, "\\'");

      return `
        <tr data-user-id="${u.id}">
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="user-avatar-initials">${initials}</div>
              <div>
                <strong style="color: var(--color-navy); display: flex; align-items: center; gap: 6px;">
                  ${u.name}
                  ${u.role === 'admin' ? '<span class="badge-role-admin">ADMIN</span>' : ''}
                </strong>
                <span class="text-xs text-muted">📍 ${u.location || 'UK Client'}</span>
              </div>
            </div>
          </td>
          <td>
            <div style="font-size: 0.85rem;"><a href="tel:${u.phone}" style="color: var(--color-navy); font-weight: 600; text-decoration: none;">📞 ${u.phone}</a></div>
            <div class="text-xs"><a href="mailto:${u.email}" style="color: #64748b; text-decoration: none;">✉️ ${u.email}</a></div>
          </td>
          <td>
            <select class="admin-select-sm" onchange="App.changeUserTier('${u.id}', this.value)" title="Change Client Tier">
              <option value="Executive Super Admin" ${u.tier === 'Executive Super Admin' ? 'selected' : ''}>Executive Super Admin 🛡️</option>
              <option value="Standard" ${u.tier === 'Standard' ? 'selected' : ''}>Standard</option>
              
              <option value="Corporate" ${u.tier === 'Corporate' ? 'selected' : ''}>Corporate 💼</option>
            </select>
          </td>
          <td>
            <span class="badge-status ${statusClass}">${u.status}</span>
          </td>
          <td>
            <strong style="color: var(--color-navy);">${u.rides || 0}</strong> transfers
          </td>
          <td>
            <strong style="color: var(--color-navy); font-family: var(--font-heading);">&pound;${(Number(u.spent) || 0).toLocaleString()}</strong>
          </td>
          <td>
            <span class="text-xs text-muted" style="max-width: 220px; display: inline-block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${u.notes || ''}">
              ${u.notes || 'Standard executive service'}
            </span>
          </td>
          <td class="text-right">
            <div class="table-action-btns" style="justify-content: flex-end;">
              <button type="button" class="btn btn-navy btn-xs" title="Dispatch transfer for this customer" onclick="App.dispatchForUser('${safeName}', '${safePhone}')">
                🚖 Dispatch
              </button>
              <a href="tel:${u.phone}" class="btn btn-outline btn-xs" title="Call Customer">📞</a>
              <button type="button" class="btn btn-outline btn-xs" title="${isActive ? 'Suspend Account' : 'Activate Account'}" onclick="App.toggleUserStatus('${u.id}')">
                ${isActive ? '⏸️ Suspend' : '▶️ Activate'}
              </button>
              <button type="button" class="btn btn-outline btn-xs" style="color: #b91c1c; border-color: #fecaca;" title="Delete User" onclick="App.deleteUser('${u.id}')">
                🗑️
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function filterAdminUsers(filterValue, btn) {
    state.admin.usersFilter = filterValue;
    document.querySelectorAll('#adminUserFilterTabs .bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAdminUsers();
  }

  function searchAdminUsers(query) {
    state.admin.usersSearch = query;
    renderAdminUsers();
  }

  async function toggleUserStatus(userId) {
    if (!requireAdminAccess()) return;
    const user = state.admin.users.find(u => String(u.id) === String(userId));
    if (!user) return;
    user.status = user.status === 'Active' ? 'Suspended' : 'Active';
    await updateProfile(user.id, { status: user.status });
    renderAdminUsers();
    showToast(`Customer account for ${user.name} saved as ${user.status} in Supabase.`);
  }

  async function changeUserTier(userId, newTier) {
    if (!requireAdminAccess()) return;
    const user = state.admin.users.find(u => String(u.id) === String(userId));
    if (!user) return;
    user.tier = newTier;
    await updateProfile(user.id, { tier: newTier });
    updateAdminKpis();
    renderAdminUsers();
    showToast(`Saved ${user.name} as ${newTier} tier in Supabase.`);
  }

  async function deleteUser(userId) {
    if (!requireAdminAccess()) return;
    const user = state.admin.users.find(u => String(u.id) === String(userId));
    if (!confirm(`Are you sure you want to permanently remove customer account for ${user?.name || 'this user'}?`)) return;
    await deleteProfile(userId);
    state.admin.users = state.admin.users.filter(u => String(u.id) !== String(userId));
    updateAdminKpis();
    renderAdminUsers();
    showToast('Customer account removed from Supabase.');
  }

  function dispatchForUser(userName, userPhone) {
    openManualBookingModal();
    const elName = document.getElementById('mbFormName');
    const elPhone = document.getElementById('mbFormPhone');
    if (elName) elName.value = userName;
    if (elPhone) elPhone.value = userPhone;
    showToast(`Dispatch modal opened for ${userName}.`);
  }

  function openAddUserModal() {
    const modal = document.getElementById('modalAddUser');
    if (modal) modal.classList.add('show');
  }

  function closeAddUserModal() {
    const modal = document.getElementById('modalAddUser');
    if (modal) modal.classList.remove('show');
    document.getElementById('formAddUser')?.reset();
  }

  async function handleAddUserSubmit(e) {
    e.preventDefault();
    if (!requireAdminAccess()) return;
    const name = document.getElementById('usrFormName').value.trim();
    const phone = document.getElementById('usrFormPhone').value.trim();
    const email = document.getElementById('usrFormEmail').value.trim();
    const tier = document.getElementById('usrFormTier').value;
    const location = document.getElementById('usrFormLocation').value.trim() || 'Central Bedfordshire, UK';
    const status = document.getElementById('usrFormStatus').value;
    const notes = document.getElementById('usrFormNotes').value.trim() || 'Registered by Dispatch Admin';

    const dbRes = await upsertProfileByEmail({
      name,
      phone,
      email,
      tier,
      address: location,
      status,
      notes,
      role: 'customer'
    });

    const newUser = {
      id: dbRes?.data?.id || ('usr-' + Date.now()),
      name,
      phone,
      email,
      tier,
      location,
      status,
      notes,
      rides: Number(dbRes?.data?.trips_count || 0),
      spent: Number(dbRes?.data?.total_spent || 0)
    };

    const existingIdx = state.admin.users.findIndex(u => String(u.email || '').toLowerCase() === email.toLowerCase());
    if (existingIdx >= 0) state.admin.users[existingIdx] = newUser;
    else state.admin.users.unshift(newUser);

    closeAddUserModal();
    updateAdminKpis();
    renderAdminUsers();
    showToast(`Customer ${name} saved live to Supabase database.`);
  }

  // Render Cars Fleet Grid
  function renderAdminCars() {
    const grid = document.getElementById('adminCarsGrid');
    if (!grid) return;

    const filter = state.admin.carsFilter || 'all';
    let cars = state.admin.cars || [];

    if (filter !== 'all') {
      cars = cars.filter(c => c.category === filter);
    }

    if (cars.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: var(--radius-md); border: 1px solid var(--color-border);">
          <span style="font-size: 2rem; display: block; margin-bottom: 8px;">🚗</span>
          <strong>No vehicles found in this category</strong>
          <p class="text-xs text-muted" style="margin-top: 4px;">Click "+ Add New Car" to register a vehicle.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = cars.map(car => {
      const isAvailable = car.status === 'Available';
      const statusClass = isAvailable ? 'badge-confirmed' : (car.status === 'On Journey' ? 'badge-completed' : 'badge-en-route');

      return `
        <div class="admin-car-card">
          <div class="admin-car-thumb-wrap">
            <img src="${car.img || './assets/images/car_sedan.jpg'}" alt="${car.name}" class="admin-car-thumb" />
            <span class="admin-car-status-pill badge-status ${statusClass}">${car.status}</span>
          </div>
          <div class="admin-car-info">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
              <div>
                <strong class="admin-car-name">${escapeHtml(car.name)}</strong>
                <span class="text-xs text-muted" style="display: block;">
                  ${escapeHtml(car.category)} Class
                  ${car.isExecutive ? ' • ★ Executive' : ''}
                  ${car.showOnWebsite ? ' • 🌐 Live on Website' : ' • Dispatch Only'}
                </span>
              </div>
              <span class="plate-badge">${escapeHtml(car.plate)}</span>
            </div>

            <div class="admin-car-specs-row">
              <span class="spec-pill">👤 ${car.passengers || 4} Max</span>
              <span class="spec-pill">🧳 ${car.luggage || 3} Luggage</span>
              <span class="spec-pill">💷 &pound;${Number(car.basePrice || 120).toFixed(2)} Base</span>
            </div>

            <div style="font-size: 0.82rem; color: #475569; margin-bottom: 14px; background: #f8fafc; padding: 8px 10px; border-radius: 6px; border: 1px solid var(--color-border); display: flex; align-items: center; justify-content: space-between; gap: 8px;">
              <strong>Driver:</strong>
              <select class="admin-select-sm" onchange="App.changeCarDriver('${car.id}', this.value)" title="Assign Registered Driver" style="font-size: 0.76rem; max-width: 170px;">
                <option value="">Unassigned (Pool Vehicle)</option>
                ${state.admin.drivers.map(d => `<option value="${escapeHtml(d.name)}" ${car.driver === d.name ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.badge || 'Driver')})</option>`).join('')}
              </select>
            </div>

            <div class="admin-car-actions">
              <button type="button" class="btn btn-navy btn-xs" onclick="App.openEditVehicleModal('${car.id}')">✏️ Edit</button>
              <button type="button" class="btn btn-outline btn-xs" style="flex: 1;" onclick="App.toggleCarStatus('${car.id}')">
                ${isAvailable ? 'Maintenance' : 'Set Available'}
              </button>
              <button type="button" class="btn btn-outline btn-xs" style="color: #b91c1c; border-color: #fecaca;" title="Remove Vehicle" onclick="App.deleteCarFromFleet('${car.id}')">
                🗑️
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Filter Cars by category tab
  function filterAdminCars(category, btn) {
    state.admin.carsFilter = category;
    document.querySelectorAll('#adminCarFilterTabs .bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAdminCars();
  }

  // Toggle Car Status between Available and Maintenance (Live Supabase `vehicles`)
  async function toggleCarStatus(carId) {
    if (!requireAdminAccess()) return;
    const car = state.admin.cars.find(c => String(c.id) === String(carId));
    if (!car) return;
    const nextStatus = car.status === 'Available' ? 'Maintenance' : 'Available';
    const res = await updateVehicle(car.id, { status: nextStatus });
    if (!res?.success) {
      showToast(`❌ Could not update vehicle status: ${res?.error || 'Error'}`);
      return;
    }
    car.status = nextStatus;
    updateAdminKpis();
    renderAdminCars();
    await syncPublicFleetFromSupabase();
    showToast(`✅ ${car.name} (${car.plate}) status updated to ${nextStatus} in Supabase.`);
  }

  // Delete Car from Fleet (Live Supabase `vehicles` — keeps driver intact!)
  async function deleteCarFromFleet(carId) {
    if (!requireAdminAccess()) return;
    const car = state.admin.cars.find(c => String(c.id) === String(carId));
    if (!confirm(`Are you sure you want to permanently remove ${car?.name || 'this car'} from Supabase fleet?`)) return;
    const res = await deleteVehicle(carId);
    if (!res?.success) {
      showToast(`❌ Could not remove vehicle: ${res?.error || 'Error'}`);
      return;
    }
    if (car?.driver) {
      const assignedDrv = state.admin.drivers.find(d => d.name === car.driver);
      if (assignedDrv?.id) {
        await updateFleetMember(assignedDrv.id, { vehicle: 'Unassigned' });
      }
    }
    await loadAdminDashboard({ silent: true });
    showToast('✅ Vehicle removed from Supabase fleet & website updated.');
  }

  // Render Chauffeur Drivers Grid
  function renderAdminDrivers() {
    const grid = document.getElementById('adminDriversGrid');
    if (!grid) return;

    const filter = state.admin.driversFilter || 'all';
    let drivers = state.admin.drivers || [];

    if (filter !== 'all') {
      drivers = drivers.filter(d => d.status === filter);
    }

    if (drivers.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px; background: #fff; border-radius: var(--radius-md); border: 1px solid var(--color-border);">
          <span style="font-size: 2rem; display: block; margin-bottom: 8px;">👔</span>
          <strong>No chauffeurs found matching current filter</strong>
          <p class="text-xs text-muted" style="margin-top: 4px;">Click "+ Add New Driver" to register a vetted chauffeur.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = drivers.map(drv => {
      const isOnDuty = drv.status === 'On Duty';
      const statusClass = isOnDuty ? 'badge-confirmed' : (drv.status === 'On Trip' ? 'badge-completed' : (drv.status === 'Suspended' ? 'badge-cancelled' : 'badge-completed'));
      const initials = (drv.name || 'D').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
      const safeName = (drv.name || '').replace(/'/g, "\\'");

      return `
        <div class="admin-driver-card">
          <div class="admin-driver-header">
            ${drv.photo ? `
              <div class="admin-driver-avatar has-photo" ${drv.docs ? `onclick="App.openDriverDocsModal('${drv.id}')" style="cursor: pointer;" title="Inspect Council & Licence Documents"` : ''}>
                <img src="${drv.photo}" style="object-position: ${drv.photoPos || 'center'};" alt="${drv.name}" />
              </div>
            ` : `
              <div class="admin-driver-avatar">${initials}</div>
            `}
            <div style="min-width: 0; flex: 1;">
              <strong class="admin-driver-name">${drv.name}</strong>
              <span class="admin-driver-badge-id">
                ${drv.badgeAuthority ? `<span class="driver-authority-tag">🏛️ ${drv.badgeAuthority}</span>` : ''}
                Badge #${drv.badge}${drv.badgeExpiry ? ` <span class="text-muted">(Exp: ${drv.badgeExpiry})</span>` : ''}
              </span>
            </div>
            <span class="badge-status ${statusClass}" style="margin-left: auto; flex-shrink: 0;">${drv.status}</span>
          </div>

          <div class="admin-driver-details">
            <div class="admin-driver-detail-item">
              <span>Mobile Phone:</span>
              <a href="tel:${drv.phone}"><strong>${drv.phone}</strong></a>
            </div>
            ${drv.email ? `
              <div class="admin-driver-detail-item">
                <span>Email Address:</span>
                <a href="mailto:${drv.email}"><strong>${drv.email}</strong></a>
              </div>
            ` : ''}
            ${drv.licenceNo ? `
              <div class="admin-driver-detail-item">
                <span>DVLA Licence No:</span>
                <strong style="font-family: monospace; font-size: 0.74rem; letter-spacing: 0.4px;">${drv.licenceNo}</strong>
              </div>
            ` : ''}
            ${drv.licenceExpiry ? `
              <div class="admin-driver-detail-item">
                <span>Licence Valid Until:</span>
                <strong>${drv.licenceExpiry}</strong>
              </div>
            ` : ''}
            ${drv.address ? `
              <div class="admin-driver-detail-item">
                <span>Registered Address:</span>
                <strong style="font-size: 0.74rem; text-align: right; max-width: 195px;">${drv.address}</strong>
              </div>
            ` : ''}
            <div class="admin-driver-detail-item">
              <span>Assigned Vehicle:</span>
              <select class="admin-select-sm" onchange="App.changeDriverCar('${drv.id}', this.value)" title="Assign Fleet Car" style="font-size: 0.76rem; max-width: 175px;">
                <option value="">Unassigned (Relief)</option>
                ${state.admin.cars.map(c => {
                  const optVal = `${c.name} (${c.plate})`;
                  const isSel = drv.car && (drv.car === optVal || drv.car === c.name || drv.car.includes(c.name));
                  return `<option value="${escapeHtml(optVal)}" ${isSel ? 'selected' : ''}>${escapeHtml(c.name)} — ${escapeHtml(c.plate)}</option>`;
                }).join('')}
              </select>
            </div>
            <div class="admin-driver-detail-item">
              <span>Duty Status:</span>
              <select class="admin-select-sm" onchange="App.changeDriverStatus('${drv.id}', this.value)" title="Update Duty Status" style="font-size: 0.76rem;">
                <option value="On Duty" ${drv.status === 'On Duty' ? 'selected' : ''}>On Duty</option>
                <option value="On Trip" ${drv.status === 'On Trip' ? 'selected' : ''}>On Trip</option>
                <option value="Off Duty" ${drv.status === 'Off Duty' ? 'selected' : ''}>Off Duty</option>
                <option value="Suspended" ${drv.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
              </select>
            </div>
            <div class="admin-driver-detail-item">
              <span>Rating &amp; Transfers:</span>
              <strong>★ ${drv.rating || '4.95'} (${drv.rides || 0} rides)</strong>
            </div>
          </div>

          ${drv.docs ? `
            <div class="admin-driver-docs-strip">
              <div class="admin-driver-docs-strip-top">
                <span class="docs-strip-label">🪪 Official Licensing &amp; ID Docs</span>
                <span class="badge-status badge-confirmed" style="padding: 2px 6px; font-size: 0.62rem;">VERIFIED</span>
              </div>
              <div class="admin-driver-thumbs-row">
                <button type="button" class="driver-doc-thumb" onclick="App.openDriverDocsModal('${drv.id}')" title="View Council Badge #${drv.badge}">
                  <img src="${drv.docs.badge}" alt="Council Badge" loading="lazy" />
                  <span>Council Badge</span>
                </button>
                <button type="button" class="driver-doc-thumb" onclick="App.openDriverDocsModal('${drv.id}')" title="View UK Driving Licence Front">
                  <img src="${drv.docs.licenceFront}" alt="UK Licence Front" loading="lazy" />
                  <span>Licence Front</span>
                </button>
                <button type="button" class="driver-doc-thumb" onclick="App.openDriverDocsModal('${drv.id}')" title="View UK Driving Licence Back">
                  <img src="${drv.docs.licenceBack}" alt="UK Licence Back" loading="lazy" />
                  <span>Licence Back</span>
                </button>
              </div>
              <button type="button" class="btn btn-gold btn-xs" style="width: 100%; margin-top: 8px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-weight: 700;" onclick="App.openDriverDocsModal('${drv.id}')">
                <span>📄 View Full Licences &amp; Badge Photos</span>
              </button>
            </div>
          ` : ''}

          <div class="admin-driver-actions">
            <button type="button" class="btn btn-navy btn-xs" onclick="App.openEditDriverModal('${drv.id}')">✏️ Edit</button>
            <button type="button" class="btn btn-outline btn-xs" style="flex: 1;" title="Dispatch new trip for this driver" onclick="App.dispatchForDriver('${safeName}')">
              🚖 Dispatch
            </button>
            <a href="tel:${drv.phone}" class="btn btn-outline btn-xs" title="Call Driver">📞</a>
            <button type="button" class="btn btn-outline btn-xs" style="color: #b91c1c; border-color: #fecaca;" title="Remove Driver" onclick="App.deleteDriver('${drv.id}')">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Filter Drivers by status tab
  function filterAdminDrivers(status, btn) {
    state.admin.driversFilter = status;
    document.querySelectorAll('#adminDriverFilterTabs .bstatus-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderAdminDrivers();
  }

  // Toggle Driver Duty Status (Live Supabase)
  async function toggleDriverDutyStatus(driverId) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => String(d.id) === String(driverId));
    if (!drv) return;
    drv.status = drv.status === 'On Duty' ? 'Off Duty' : 'On Duty';
    await updateFleetMember(drv.id, { status: drv.status === 'On Duty' ? 'Available' : 'Off Duty' });
    updateAdminKpis();
    renderAdminDrivers();
    showToast(`${drv.name} saved as ${drv.status} in Supabase.`);
  }

  // Change Driver Status directly (Live Supabase)
  async function changeDriverStatus(driverId, newStatus) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => String(d.id) === String(driverId));
    if (!drv) return;
    drv.status = newStatus;
    await updateFleetMember(drv.id, { status: newStatus === 'On Duty' ? 'Available' : newStatus });
    updateAdminKpis();
    renderAdminDrivers();
    showToast(`Chauffeur ${drv.name} status saved as ${newStatus}.`);
  }

  // Change Driver Vehicle pairing directly (Live Supabase `fleet` + `vehicles`)
  async function changeDriverCar(driverId, newCar) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => String(d.id) === String(driverId));
    if (!drv) return;
    drv.car = newCar;
    await updateFleetMember(drv.id, { vehicle: newCar || 'Unassigned' });
    // Sync bidirectional vehicle assignment in `public.vehicles`
    for (const c of state.admin.cars || []) {
      const label = `${c.name} (${c.plate})`;
      if (newCar && (newCar === label || newCar === c.name)) {
        await updateVehicle(c.id, { assigned_driver: drv.name });
      } else if (c.driver === drv.name) {
        await updateVehicle(c.id, { assigned_driver: '' });
      }
    }
    await loadAdminDashboard({ silent: true });
    showToast(newCar ? `✅ Assigned ${newCar} to ${drv.name} in Supabase.` : `Vehicle unassigned from ${drv.name}.`);
  }

  // Change Car Driver pairing directly (Live Supabase `vehicles` + `fleet`)
  async function changeCarDriver(carId, newDriverName) {
    if (!requireAdminAccess()) return;
    const car = state.admin.cars.find(c => String(c.id) === String(carId));
    if (!car) return;
    const prevDriver = car.driver;
    car.driver = newDriverName;
    await updateVehicle(car.id, { assigned_driver: newDriverName || '' });
    if (prevDriver && prevDriver !== newDriverName) {
      const oldDrv = state.admin.drivers.find(d => d.name === prevDriver);
      if (oldDrv?.id) await updateFleetMember(oldDrv.id, { vehicle: 'Unassigned' });
    }
    if (newDriverName) {
      const newDrv = state.admin.drivers.find(d => d.name === newDriverName);
      if (newDrv?.id) await updateFleetMember(newDrv.id, { vehicle: `${car.name} (${car.plate})` });
    }
    await loadAdminDashboard({ silent: true });
    showToast(newDriverName ? `✅ Driver ${newDriverName} assigned to ${car.name} in Supabase.` : `Driver unassigned from ${car.name}.`);
  }

  // Dispatch Trip specifically for this Driver
  function dispatchForDriver(driverName) {
    openManualBookingModal();
    const elDriver = document.getElementById('mbFormDriver');
    if (elDriver) elDriver.value = driverName;
    showToast(`Dispatch modal opened with assigned chauffeur ${driverName}.`);
  }

  // Delete Driver (Live Supabase `fleet` — keeps car intact!)
  async function deleteDriver(driverId) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => String(d.id) === String(driverId));
    if (!confirm(`Are you sure you want to permanently remove driver ${drv?.name || 'this driver'} from Supabase?`)) return;
    const res = await deleteFleetMember(driverId);
    if (!res?.success) {
      showToast(`❌ Failed to remove driver: ${res?.error || 'Error'}`);
      return;
    }
    // Clear driver assignment from any vehicle in `public.vehicles` without deleting the car
    if (drv?.name) {
      for (const c of state.admin.cars || []) {
        if (c.driver === drv.name && c.id) {
          await updateVehicle(c.id, { assigned_driver: '' });
        }
      }
    }
    await loadAdminDashboard({ silent: true });
    showToast('✅ Driver removed from Supabase.');
  }

  // Modals Open & Close (Add & Edit Vehicle + Add & Edit Driver)
  function openAddVehicleModal() {
    if (!requireAdminAccess()) return;
    populateAdminModalDropdowns();
    document.getElementById('formAddVehicle')?.reset();
    const editId = document.getElementById('carFormEditId');
    if (editId) editId.value = '';
    const titleEl = document.getElementById('carModalTitle');
    if (titleEl) titleEl.textContent = 'Register New Fleet Vehicle';
    const submitBtn = document.getElementById('carModalSubmitBtn');
    if (submitBtn) submitBtn.textContent = 'Save Vehicle to Fleet';
    const plateInp = document.getElementById('carFormPlate');
    if (plateInp) plateInp.value = 'JosRuralCars';
    const showWeb = document.getElementById('carFormShowWebsite');
    if (showWeb) showWeb.checked = true;
    const modal = document.getElementById('modalAddVehicle');
    if (modal) modal.classList.add('show');
  }

  function openEditVehicleModal(carId) {
    if (!requireAdminAccess()) return;
    const car = state.admin.cars.find(c => String(c.id) === String(carId));
    if (!car) return;
    populateAdminModalDropdowns();
    document.getElementById('formAddVehicle')?.reset();
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };
    setVal('carFormEditId', car.id);
    setVal('carFormName', car.name);
    setVal('carFormPlate', car.plate || 'JosRuralCars');
    setVal('carFormCategory', car.category || 'Sedan');
    setVal('carFormBasePrice', car.basePrice || 120);
    setVal('carFormPassengers', car.passengers || 4);
    setVal('carFormLuggage', car.luggage || 3);
    setVal('carFormDriver', car.driver || '');
    setVal('carFormStatus', car.status || 'Available');
    const imgSel = document.getElementById('carFormImg');
    if (imgSel && Array.from(imgSel.options).some(o => o.value === car.img)) {
      imgSel.value = car.img;
    }
    const execChk = document.getElementById('carFormExecutive');
    if (execChk) execChk.checked = Boolean(car.isExecutive);
    const webChk = document.getElementById('carFormShowWebsite');
    if (webChk) webChk.checked = car.showOnWebsite !== false;
    const titleEl = document.getElementById('carModalTitle');
    if (titleEl) titleEl.textContent = `Edit Vehicle — ${car.name}`;
    const submitBtn = document.getElementById('carModalSubmitBtn');
    if (submitBtn) submitBtn.textContent = 'Update Vehicle in Supabase';
    const modal = document.getElementById('modalAddVehicle');
    if (modal) modal.classList.add('show');
  }

  function closeAddVehicleModal() {
    const modal = document.getElementById('modalAddVehicle');
    if (modal) modal.classList.remove('show');
    const editId = document.getElementById('carFormEditId');
    if (editId) editId.value = '';
    document.getElementById('formAddVehicle')?.reset();
  }

  function openAddDriverModal() {
    if (!requireAdminAccess()) return;
    populateAdminModalDropdowns();
    document.getElementById('formAddDriver')?.reset();
    const editId = document.getElementById('drvFormEditId');
    if (editId) editId.value = '';
    const titleEl = document.getElementById('drvModalTitle');
    if (titleEl) titleEl.textContent = 'Register New Driver';
    const submitBtn = document.getElementById('drvModalSubmitBtn');
    if (submitBtn) submitBtn.textContent = 'Register Driver';
    const modal = document.getElementById('modalAddDriver');
    if (modal) modal.classList.add('show');
  }

  function openEditDriverModal(driverId) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => String(d.id) === String(driverId));
    if (!drv) return;
    populateAdminModalDropdowns();
    document.getElementById('formAddDriver')?.reset();
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };
    setVal('drvFormEditId', drv.id);
    setVal('drvFormName', drv.name);
    setVal('drvFormPhone', drv.phone);
    setVal('drvFormEmail', drv.email);
    setVal('drvFormBadge', drv.badge);
    setVal('drvFormAuthority', drv.badgeAuthority);
    setVal('drvFormBadgeExpiry', drv.badgeExpiry);
    setVal('drvFormLicenceNo', drv.licenceNo);
    setVal('drvFormLicenceExpiry', drv.licenceExpiry);
    setVal('drvFormAddress', drv.address);
    setVal('drvFormStatus', drv.status || 'On Duty');
    const carSel = document.getElementById('drvFormCar');
    if (carSel && drv.car) {
      const matchedOpt = Array.from(carSel.options).find(o => o.value === drv.car || o.value.includes(drv.car) || drv.car.includes(o.value));
      if (matchedOpt) carSel.value = matchedOpt.value;
    }
    const titleEl = document.getElementById('drvModalTitle');
    if (titleEl) titleEl.textContent = `Edit Driver — ${drv.name}`;
    const submitBtn = document.getElementById('drvModalSubmitBtn');
    if (submitBtn) submitBtn.textContent = 'Update Driver in Supabase';
    const modal = document.getElementById('modalAddDriver');
    if (modal) modal.classList.add('show');
  }

  function closeAddDriverModal() {
    const modal = document.getElementById('modalAddDriver');
    if (modal) modal.classList.remove('show');
    const editId = document.getElementById('drvFormEditId');
    if (editId) editId.value = '';
    document.getElementById('formAddDriver')?.reset();
  }

  function openDriverDocsModal(driverId) {
    if (!requireAdminAccess()) return;
    const drv = state.admin.drivers.find(d => d.id === driverId);
    if (!drv) return;

    const modal = document.getElementById('modalDriverDocs');
    const titleEl = document.getElementById('driverDocsModalTitle');
    const subtitleEl = document.getElementById('driverDocsModalSubtitle');
    const bodyEl = document.getElementById('driverDocsModalBody');
    if (!modal || !bodyEl) return;

    if (titleEl) {
      titleEl.textContent = `${drv.name} — Licensing & Credentials`;
    }
    if (subtitleEl) {
      const authText = drv.badgeAuthority || 'UK Private Hire Licensing';
      subtitleEl.textContent = `${authText} • Badge #${drv.badge}${drv.badgeExpiry ? ` (Exp: ${drv.badgeExpiry})` : ''}`;
    }

    const docs = drv.docs || {};
    const docItems = [
      docs.badge ? {
        title: 'Hackney Carriage / Private Hire Badge',
        badge: 'Council ID',
        src: docs.badge,
        caption: `${drv.badgeAuthority || 'Council'} Badge #${drv.badge}${drv.badgeExpiry ? ` • Expires ${drv.badgeExpiry}` : ''}`
      } : null,
      docs.licenceFront ? {
        title: 'UK Driving Licence (Front)',
        badge: 'DVLA Verified',
        src: docs.licenceFront,
        caption: `Licence No: ${drv.licenceNo || 'Verified'}${drv.licenceExpiry ? ` • Valid until ${drv.licenceExpiry}` : ''}`
      } : null,
      docs.licenceBack ? {
        title: 'UK Driving Licence (Back — Entitlements)',
        badge: 'Categories Verified',
        src: docs.licenceBack,
        caption: 'Full UK Driving Categories (AM, A, B1, B, C1, D1, BE, C1E, D1E)'
      } : null
    ].filter(Boolean);

    bodyEl.innerHTML = `
      <div class="driver-credentials-summary">
        <div class="cred-summary-item">
          <span class="cred-label">CHAUFFEUR FULL NAME</span>
          <strong class="cred-val">${drv.name}</strong>
        </div>
        <div class="cred-summary-item">
          <span class="cred-label">LICENSING AUTHORITY</span>
          <strong class="cred-val">${drv.badgeAuthority || 'Local Council PHV'}</strong>
        </div>
        <div class="cred-summary-item">
          <span class="cred-label">COUNCIL BADGE # / EXPIRY</span>
          <strong class="cred-val">#${drv.badge}${drv.badgeExpiry ? ` (Exp: ${drv.badgeExpiry})` : ''}</strong>
        </div>
        <div class="cred-summary-item">
          <span class="cred-label">DVLA LICENCE NO / EXPIRY</span>
          <strong class="cred-val" style="font-family: monospace;">${drv.licenceNo || 'On File'}${drv.licenceExpiry ? ` (Exp: ${drv.licenceExpiry})` : ''}</strong>
        </div>
        ${drv.dob ? `
          <div class="cred-summary-item">
            <span class="cred-label">DATE OF BIRTH</span>
            <strong class="cred-val">${drv.dob}</strong>
          </div>
        ` : ''}
        ${drv.address ? `
          <div class="cred-summary-item">
            <span class="cred-label">REGISTERED ADDRESS</span>
            <strong class="cred-val">${drv.address}</strong>
          </div>
        ` : ''}
        <div class="cred-summary-item">
          <span class="cred-label">ASSIGNED FLEET VEHICLE</span>
          <strong class="cred-val">${drv.car || 'Unassigned'}</strong>
        </div>
        <div class="cred-summary-item">
          <span class="cred-label">COMPLIANCE STATUS</span>
          <strong class="cred-val" style="color: #15803d;">✅ Verified &amp; Active</strong>
        </div>
      </div>

      ${docItems.length > 0 ? `
        <div class="driver-docs-grid">
          ${docItems.map(doc => `
            <div class="doc-card">
              <div class="doc-card-header">
                <strong>${doc.title}</strong>
                <span class="badge-status badge-confirmed" style="font-size: 0.65rem; padding: 2px 7px;">${doc.badge}</span>
              </div>
              <a href="${doc.src}" target="_blank" rel="noopener noreferrer" class="doc-img-wrap" title="Click to open full-resolution document in new tab">
                <img src="${doc.src}" alt="${drv.name} - ${doc.title}" />
                <span class="doc-zoom-hint">🔍 Open Full Size</span>
              </a>
              <p class="doc-card-caption">${doc.caption}</p>
            </div>
          `).join('')}
        </div>
      ` : `
        <div style="text-align: center; padding: 28px; background: #f8fafc; border-radius: var(--radius-md); border: 1px dashed #cbd5e1;">
          <p class="text-sm text-muted">No scanned document images attached for this chauffeur.</p>
        </div>
      `}

      <div class="driver-verified-footer-box">
        <div>
          <strong>🏛️ Vetted &amp; Licensed Executive Chauffeur Compliance</strong>
          <p class="text-xs text-muted" style="margin-top: 2px;">All Hackney Carriage / Private Hire badges and DVLA driving licences are verified by Dispatch Command prior to active fleet allocation.</p>
        </div>
        <span class="badge-status badge-confirmed">DBS &amp; LICENCE CLEARED</span>
      </div>
    `;

    modal.classList.add('show');
  }

  function closeDriverDocsModal() {
    const modal = document.getElementById('modalDriverDocs');
    if (modal) modal.classList.remove('show');
  }

  function compressDriverDocImage(file) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 900;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => resolve(ev.target.result);
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  function openManualBookingModal() {
    populateAdminModalDropdowns();
    const modal = document.getElementById('modalAdminManualBooking');
    if (modal) {
      // Set default tomorrow date
      const d = new Date();
      d.setDate(d.getDate() + 1);
      const dateStr = d.toISOString().split('T')[0];
      const dateInp = document.getElementById('mbFormDate');
      if (dateInp) dateInp.value = dateStr;
      modal.classList.add('show');
    }
  }

  function closeManualBookingModal() {
    const modal = document.getElementById('modalAdminManualBooking');
    if (modal) modal.classList.remove('show');
    document.getElementById('formManualBooking')?.reset();
  }

  // Handle Add or Edit Vehicle Form Submit (Live Supabase `vehicles`)
  async function handleAddVehicleSubmit(e) {
    e.preventDefault();
    if (!requireAdminAccess()) return;

    const editId = (document.getElementById('carFormEditId')?.value || '').trim();
    const existingCar = editId ? state.admin.cars.find(c => String(c.id) === editId) : null;
    const name = document.getElementById('carFormName').value.trim();
    const plate = (document.getElementById('carFormPlate').value.trim() || 'JosRuralCars');
    const category = document.getElementById('carFormCategory').value;
    const basePrice = Number(document.getElementById('carFormBasePrice').value) || 120;
    const passengers = Number(document.getElementById('carFormPassengers').value) || 4;
    const luggage = Number(document.getElementById('carFormLuggage').value) || 3;
    const driver = document.getElementById('carFormDriver').value;
    const status = document.getElementById('carFormStatus').value;
    const isExecutive = Boolean(document.getElementById('carFormExecutive')?.checked);
    const showOnWebsite = document.getElementById('carFormShowWebsite') ? Boolean(document.getElementById('carFormShowWebsite').checked) : true;

    const photoFile = document.getElementById('carFormPhotoFile')?.files?.[0] || null;
    const uploadedImg = photoFile ? await compressDriverDocImage(photoFile) : null;
    const img = uploadedImg || document.getElementById('carFormImg').value || existingCar?.img || './assets/images/car_sedan.jpg';

    const payload = {
      name,
      plate,
      category,
      base_price: basePrice,
      passengers,
      luggage,
      is_executive: isExecutive,
      exec_surcharge: isExecutive ? (category === 'MPV' ? 30 : 20) : 0,
      assigned_driver: driver || '',
      status,
      img,
      show_on_website: showOnWebsite
    };

    const supRes = editId
      ? await updateVehicle(editId, payload)
      : await insertVehicle(payload);

    if (!supRes?.success) {
      showToast(`❌ Failed to save vehicle to Supabase: ${supRes?.error || 'Database error'}`);
      return;
    }

    // Bidirectionally sync driver's vehicle assignment in `public.fleet`
    if (driver) {
      const assignedDrv = state.admin.drivers.find(d => d.name === driver);
      if (assignedDrv?.id) {
        await updateFleetMember(assignedDrv.id, { vehicle: `${name} (${plate})` });
      }
    }

    await insertNotification({
      ntf_id: `VEH-${Date.now().toString().slice(-6)}`,
      title: editId ? `🚗 Fleet Vehicle Updated: ${name}` : `🚗 New Fleet Vehicle Added: ${name}`,
      message: `${name} (${category}${isExecutive ? ' Executive' : ''}, £${basePrice.toFixed(2)} base, ${passengers} seats)${showOnWebsite ? ' — Live on booking website' : ''}`,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      type: 'system',
      read: false
    });

    closeAddVehicleModal();
    await loadAdminDashboard({ silent: true });
    showToast(editId ? `✅ Vehicle ${name} updated live in Supabase & website!` : `✅ Vehicle ${name} added live to Supabase fleet & website!`);
  }

  // Handle Add or Edit Driver Form Submit (Live Supabase `fleet`)
  async function handleAddDriverSubmit(e) {
    e.preventDefault();
    if (!requireAdminAccess()) return;

    const editId = (document.getElementById('drvFormEditId')?.value || '').trim();
    const existingDrv = editId ? state.admin.drivers.find(d => String(d.id) === editId) : null;
    const name = document.getElementById('drvFormName').value.trim();
    const phone = document.getElementById('drvFormPhone').value.trim();
    const email = document.getElementById('drvFormEmail').value.trim();
    const badge = document.getElementById('drvFormBadge').value.trim().toUpperCase();
    const badgeAuthority = document.getElementById('drvFormAuthority')?.value.trim() || '';
    const badgeExpiry = document.getElementById('drvFormBadgeExpiry')?.value.trim() || '';
    const licenceNo = document.getElementById('drvFormLicenceNo')?.value.trim().toUpperCase() || '';
    const licenceExpiry = document.getElementById('drvFormLicenceExpiry')?.value.trim() || '';
    const address = document.getElementById('drvFormAddress')?.value.trim() || '';
    const car = document.getElementById('drvFormCar').value;
    const status = document.getElementById('drvFormStatus').value;

    const badgeFile = document.getElementById('drvFormBadgeImg')?.files?.[0] || null;
    const licFrontFile = document.getElementById('drvFormLicenceFrontImg')?.files?.[0] || null;
    const licBackFile = document.getElementById('drvFormLicenceBackImg')?.files?.[0] || null;

    const [badgeImgData, licFrontImgData, licBackImgData] = await Promise.all([
      compressDriverDocImage(badgeFile),
      compressDriverDocImage(licFrontFile),
      compressDriverDocImage(licBackFile)
    ]);

    const mergedDocs = (badgeImgData || licFrontImgData || licBackImgData || existingDrv?.docs)
      ? {
          badge: badgeImgData || existingDrv?.docs?.badge || undefined,
          licenceFront: licFrontImgData || existingDrv?.docs?.licenceFront || undefined,
          licenceBack: licBackImgData || existingDrv?.docs?.licenceBack || undefined
        }
      : null;

    const photoUrl = badgeImgData || licFrontImgData || existingDrv?.photo || null;
    const dbStatus = status === 'On Duty' ? 'Available' : status;

    const drvRes = editId
      ? await updateFleetMember(editId, {
          name,
          phone,
          email: email || null,
          pho_badge: badge,
          badge_authority: badgeAuthority,
          mot_expires: badgeExpiry,
          licence_no: licenceNo,
          licence_expiry: licenceExpiry,
          address,
          vehicle: car || 'Unassigned',
          status: dbStatus,
          photo_url: photoUrl,
          docs: mergedDocs
        })
      : await insertDriverToSupabase({
          name,
          phone,
          email,
          badge,
          badgeAuthority,
          badgeExpiry,
          licenceNo,
          licenceExpiry,
          address,
          assigned_car: car || 'Unassigned',
          status: dbStatus,
          photo_url: photoUrl,
          docs: mergedDocs,
          rating: 5.0,
          rides: 0
        });

    if (!drvRes?.success) {
      showToast(`❌ Failed to save driver to Supabase: ${drvRes?.error || 'Database error'}`);
      return;
    }

    // Bidirectionally link assigned car in `public.vehicles`
    if (car) {
      const assignedCar = state.admin.cars.find(c => car === `${c.name} (${c.plate})` || car.includes(c.name));
      if (assignedCar?.id) {
        await updateVehicle(assignedCar.id, { assigned_driver: name });
      }
    }

    await insertNotification({
      ntf_id: `DRV-${Date.now().toString().slice(-6)}`,
      title: editId ? `👔 Driver Updated: ${name}` : `👔 New Driver Added: ${name}`,
      message: `${name} (${phone}) • Badge #${badge}${car ? ` • Car: ${car}` : ''}`,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      type: 'driver',
      read: false
    });

    closeAddDriverModal();
    await loadAdminDashboard({ silent: true });
    showToast(editId ? `✅ Driver ${name} updated live in Supabase!` : `✅ Driver ${name} added live to Supabase!`);
  }

  // Handle Manual Dispatch Booking Form Submit
  async function handleManualBookingSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('mbFormName').value.trim();
    const phone = document.getElementById('mbFormPhone').value.trim();
    const pickup = document.getElementById('mbFormPickup').value.trim();
    const dropoff = document.getElementById('mbFormDropoff').value.trim();
    const date = document.getElementById('mbFormDate').value;
    const time = document.getElementById('mbFormTime').value;
    const vehicle = document.getElementById('mbFormVehicle').value;
    const driver = document.getElementById('mbFormDriver').value;
    const amount = Number(document.getElementById('mbFormAmount').value) || 75;
    const paymentStatus = document.getElementById('mbFormPayment').value;

    const randomRef = '#JR-' + Math.floor(1000 + Math.random() * 9000);

    const bookingRecord = {
      ref: randomRef,
      customer_name: name,
      customer_email: 'booking@josruralcar.com',
      customer_phone: phone,
      pickup,
      dropoff,
      date,
      time,
      passengers: 2,
      luggage: 2,
      vehicle,
      amount,
      status: 'Confirmed',
      payment_status: paymentStatus,
      payment_method: 'Dispatch Direct',
      assigned_driver: driver || 'Pending Dispatch',
      active: true
    };

    // Save live to Supabase (bookings + payments + notifications — ALL payment statuses recorded!)
    try {
      await insertBooking(bookingRecord);
      const isPaidNow = String(paymentStatus || '').toLowerCase() === 'paid';
      const payMethod = String(paymentStatus || '').toLowerCase().includes('cash') ? 'Cash to Driver' : 'Dispatch Direct';
      await insertPayment({
        booking_ref: randomRef,
        customer_name: name,
        customer_email: bookingRecord.customer_email,
        amount,
        status: isPaidNow ? 'Paid' : 'Pending',
        method: payMethod,
        route: `${pickup} → ${dropoff}`,
        notes: isPaidNow ? 'Manual dispatch paid upfront' : `Manual dispatch (${paymentStatus || 'Pending'})`
      });
      await insertNotification({
        ntf_id: `MAN-${Date.now().toString().slice(-6)}`,
        title: `📞 Manual Dispatch Created (${randomRef})`,
        message: `${name} (${phone}) — ${pickup} → ${dropoff} • ${vehicle} • £${amount.toFixed(2)} (${paymentStatus})`,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        type: 'booking',
        read: false
      });
    } catch (e) {
      console.warn('Failed to insert manual booking to Supabase:', e);
    }
    notifyAdminBookingEmail(bookingRecord, 'Admin Dispatch Direct');

    closeManualBookingModal();
    await loadAdminDashboard({ silent: true });
    loadDashboardFromSupabase();
    showToast(`Dispatch transfer ${randomRef} saved live to Supabase.`);
  }

  // Render UK Regional & Car Appliance Tariff Matrix in Admin System Pane
  function renderAdminRegionalRateMatrix() {
    const el = document.getElementById('adminRegionalRateMatrix');
    if (!el) return;

    const sampleCorridors = [
      { label: 'Central Beds (Biggleswade) → Luton (LTN)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'London Luton Airport (LTN)' },
      { label: 'Central Beds (Biggleswade) → Stansted (STN)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'London Stansted Airport (STN)' },
      { label: 'Central Beds (Biggleswade) → Heathrow (LHR)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'London Heathrow Terminal 5 (LHR)' },
      { label: 'Central Beds (Ampthill) → Gatwick (LGW)', pickup: 'Ampthill Town Centre, MK45', dropoff: 'London Gatwick South Terminal (LGW)' },
      { label: 'Central Beds (Flitwick) → Birmingham (BHX)', pickup: 'Flitwick Station (Thameslink), MK45', dropoff: 'Birmingham International Airport (BHX)' },
      { label: 'Central Beds (Sandy) → Cambridge (CB1)', pickup: 'Sandy Railway Station, SG19', dropoff: 'Cambridge Science Park, CB4' },
      { label: 'Central Beds (Biggleswade) → Central London (W1)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'Central London / Mayfair, W1' },
      { label: 'Central Beds (Cranfield) → Oxford (OX1)', pickup: 'Cranfield Technology Park, MK43', dropoff: 'Oxford City Centre, OX1' },
      { label: 'Central Beds (Dunstable) → Luton (LTN)', pickup: 'Dunstable Downs & High Street, LU6', dropoff: 'London Luton Airport (LTN)' },
      { label: 'Central Beds (Leighton Buzzard) → Heathrow (LHR)', pickup: 'Leighton Buzzard Station, LU7', dropoff: 'London Heathrow Terminal 5 (LHR)' },
      { label: 'Central Beds (Biggleswade) → Bristol (BRS)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'Bristol Airport (BRS)' },
      { label: 'Central Beds (Biggleswade) → Manchester (MAN)', pickup: 'Biggleswade Market Square, SG18', dropoff: 'Manchester City / Airport (MAN)' }
    ];

    el.innerHTML = sampleCorridors.map(c => {
      const s = calculateVehicleQuote('sedan', c.pickup, c.dropoff);
      const ex = calculateVehicleQuote('executive', c.pickup, c.dropoff);
      const es = calculateVehicleQuote('estate', c.pickup, c.dropoff);
      const mp = calculateVehicleQuote('mpv', c.pickup, c.dropoff);
      return `
        <tr>
          <td><strong>${c.label}</strong><br><span class="text-xs text-muted">${s.metrics.miles} mi &bull; ${s.metrics.regionLabel}</span></td>
          <td>${formatGbp(s.total)}<br><span class="text-xs text-muted">~£${s.fuelCost} fuel</span></td>
          <td>${formatGbp(ex.total)}<br><span class="text-xs text-muted">Wi-Fi/Quiet</span></td>
          <td>${formatGbp(es.total)}<br><span class="text-xs text-muted">AWD/ISOFIX</span></td>
          <td><strong>${formatGbp(mp.total)}</strong><br><span class="text-xs text-muted">8-Pax/~£${mp.fuelCost} fuel</span></td>
        </tr>
      `;
    }).join('');
  }

  // Save System Rates
  async function saveSystemRates() {
    if (!requireAdminAccess()) return;
    const heathrow = Number(document.getElementById('sysRateHeathrow')?.value) || 120;
    const gatwick = Number(document.getElementById('sysRateGatwick')?.value) || 160;
    const luton = Number(document.getElementById('sysRateLuton')?.value) || 55;
    const stansted = Number(document.getElementById('sysRateStansted')?.value) || 110;
    const birmingham = Number(document.getElementById('sysRateBirmingham')?.value) || 150;
    const bristol = Number(document.getElementById('sysRateBristol')?.value) || 300;
    const petrolPrice = parseFloat(document.getElementById('sysRatePetrol')?.value) || 1.45;
    const perMileRate = parseFloat(document.getElementById('sysRatePerMile')?.value) || 2.50;

    state.admin.rates = {
      rateVersion: 4,
      heathrow,
      gatwick,
      luton,
      stansted,
      birmingham,
      manchester: 250,
      bristol,
      petrolPrice,
      perMileRate
    };

    saveAdminRatesStorage();
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    renderAdminRegionalRateMatrix();

    try {
      await updateSystemSettings({ base_rate_per_mile: perMileRate });
    } catch (e) {}

    showToast('Regional rates, petrol tariff, and car appliance tiers published live.');
  }

  // Toggle System Setting
  function toggleSystemSetting(settingKey, isChecked) {
    if (!requireAdminAccess()) return;
    if (!state.admin.policies) state.admin.policies = {};
    state.admin.policies[settingKey] = isChecked;
    saveAdminPoliciesStorage();
    showToast(`System policy updated: ${settingKey} is now ${isChecked ? 'Enabled' : 'Disabled'}.`);
  }

  // Manually Sync Admin with Supabase
  async function syncAdminWithSupabase() {
    if (!requireAdminAccess()) return;
    showToast('Syncing with Supabase cloud database...');
    await loadAdminDashboard();
    showToast('Supabase database synchronized successfully.');
  }

  // Export Bookings to CSV
  function exportBookingsCsv() {
    if (!requireAdminAccess()) return;
    const bookings = state.admin.bookings || [];
    if (bookings.length === 0) {
      showToast('No booking records to export.');
      return;
    }

    const headers = ['Ref', 'Customer Name', 'Phone', 'Email', 'Pickup', 'Dropoff', 'Date', 'Time', 'Vehicle', 'Assigned Driver', 'Amount', 'Status'];
    const rows = bookings.map(b => [
      `"${b.ref || ''}"`,
      `"${b.customer_name || ''}"`,
      `"${b.customer_phone || ''}"`,
      `"${b.customer_email || ''}"`,
      `"${b.pickup || ''}"`,
      `"${b.dropoff || ''}"`,
      `"${b.date || ''}"`,
      `"${b.time || ''}"`,
      `"${b.vehicle || ''}"`,
      `"${b.assigned_driver || ''}"`,
      `"${b.amount || 0}"`,
      `"${b.status || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jos_rural_cars_bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Bookings CSV downloaded successfully.');
  }

  // Copy Supabase SQL Migration
  function copySupabaseSql() {
    const sql = `-- Supabase SQL Schema for Jo's Rural Cars (Full Architecture)
-- Run this in your Supabase SQL Editor: https://app.supabase.com

-- 1. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id BIGSERIAL PRIMARY KEY,
  ref TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  pickup TEXT NOT NULL,
  dropoff TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  passengers INT DEFAULT 2,
  luggage INT DEFAULT 2,
  vehicle TEXT NOT NULL,
  amount NUMERIC DEFAULT 75,
  status TEXT DEFAULT 'Confirmed',
  payment_status TEXT DEFAULT 'Paid',
  payment_method TEXT DEFAULT 'Stripe Encrypted Card',
  assigned_driver TEXT,
  flight_number TEXT,
  special_requests JSONB DEFAULT '[]'::jsonb,
  admin_notes TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Profiles & Registered Customers
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY DEFAULT ('usr-' || floor(random() * 1000000)::text),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  tier TEXT DEFAULT 'Standard',
  status TEXT DEFAULT 'Active',
  location TEXT,
  notes TEXT,
  rides INT DEFAULT 0,
  spent NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Fleet & Chauffeurs
CREATE TABLE IF NOT EXISTS public.fleet (
  id TEXT PRIMARY KEY DEFAULT ('fleet-' || floor(random() * 1000000)::text),
  name TEXT NOT NULL,
  plate TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  passengers INT DEFAULT 3,
  luggage INT DEFAULT 2,
  base_price NUMERIC DEFAULT 45,
  driver_name TEXT,
  status TEXT DEFAULT 'Available',
  img TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Payments & Transactions
CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY DEFAULT ('pay-' || floor(random() * 1000000)::text),
  booking_ref TEXT NOT NULL,
  customer_email TEXT,
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'GBP',
  status TEXT DEFAULT 'Paid',
  payment_method TEXT DEFAULT 'Stripe Encrypted Card',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. System Settings & Rates
CREATE TABLE IF NOT EXISTS public.system_settings (
  id INT PRIMARY KEY DEFAULT 1,
  base_flagfall NUMERIC DEFAULT 40,
  per_mile_rate NUMERIC DEFAULT 2.40,
  vat_rate NUMERIC DEFAULT 20,
  emergency_banner BOOLEAN DEFAULT TRUE,
  auto_dispatch BOOLEAN DEFAULT TRUE,
  sms_updates BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row-Level Security (RLS) policies
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fleet ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Read All" ON public.bookings FOR SELECT USING (true);
CREATE POLICY "Public Insert All" ON public.bookings FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update All" ON public.bookings FOR UPDATE USING (true);
CREATE POLICY "Public Delete All" ON public.bookings FOR DELETE USING (true);

CREATE POLICY "Public Read Profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public Insert Profiles" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Profiles" ON public.profiles FOR UPDATE USING (true);

CREATE POLICY "Public Read Fleet" ON public.fleet FOR SELECT USING (true);
CREATE POLICY "Public Manage Fleet" ON public.fleet FOR ALL USING (true);

CREATE POLICY "Public Read Payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Public Insert Payments" ON public.payments FOR INSERT WITH CHECK (true);
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(sql).then(() => {
        showToast('Complete Supabase SQL migration code copied to clipboard!');
      }).catch(() => {
        showToast('SQL schema ready. See console log.');
        console.log(sql);
      });
    } else {
      console.log(sql);
      showToast('SQL schema logged to browser developer console.');
    }
  }

  /* ============================================================== */
  /* NORMAL RIDE TRACKING & ONGOING JOURNEY RECORDER CONTROLLER     */
  /* ============================================================== */

  let ongoingRideTimerInterval = null;

  // 1. Initialize Customer Normal Tracking View (100% Live Supabase / Active Ride — Zero Mock Trips)
  function initCustomerTrackingView(tripId = '') {
    const cleanRef = String(tripId || '').replace('#', '').trim();
    state.tracking.currentTrackTripId = cleanRef;

    let ride = getOngoingRide();
    const allBookings = (state.admin.bookings && state.admin.bookings.length > 0)
      ? state.admin.bookings
      : (state.bookingsCache || []);

    if (cleanRef && (!ride || String(ride.ref || '').replace('#', '') !== cleanRef)) {
      const found = allBookings.find(b => String(b.ref || '').replace('#', '') === cleanRef);
      if (found) {
        ride = startOngoingRide(found);
      }
    } else if (!ride && allBookings.length > 0) {
      ride = startOngoingRide(allBookings[0]);
    }

    if (!ride) {
      const refDisplay = document.getElementById('trackTripRefDisplay');
      const routeTitle = document.getElementById('trackRouteTitle');
      const fareDisplay = document.getElementById('trackFareDisplay');
      if (refDisplay) refDisplay.textContent = 'No Active Ride';
      if (routeTitle) routeTitle.textContent = 'Enter a confirmed booking reference below to track live';
      if (fareDisplay) fareDisplay.textContent = '£0.00';
      return;
    }

    state.ongoingRide = ride;

    // Populate Header & References
    const refDisplay = document.getElementById('trackTripRefDisplay');
    const statusPill = document.getElementById('trackStatusPill');
    const routeTitle = document.getElementById('trackRouteTitle');
    const fareDisplay = document.getElementById('trackFareDisplay');

    if (refDisplay) refDisplay.textContent = ride.ref.startsWith('#') ? ride.ref : `#${ride.ref}`;
    if (routeTitle) routeTitle.innerHTML = `${ride.pickup} &rarr; ${ride.dropoff}`;
    if (fareDisplay) fareDisplay.textContent = `£${parseFloat(ride.amount || 0).toFixed(2)}`;

    // Populate Itinerary Stops
    const pickupAddress = document.getElementById('trackPickupAddress');
    const dropoffAddress = document.getElementById('trackDropoffAddress');
    const pickupMeta = document.getElementById('trackPickupMeta');
    const dropoffMeta = document.getElementById('trackDropoffMeta');

    if (pickupAddress) pickupAddress.textContent = ride.pickup || 'Central Bedfordshire';
    if (dropoffAddress) dropoffAddress.textContent = ride.dropoff || 'Destination';
    if (pickupMeta) pickupMeta.textContent = `Pickup Scheduled: ${formatDateDisplay(ride.date)} at ${ride.time || ''}`;
    if (dropoffMeta) dropoffMeta.innerHTML = `Drop-off: ${ride.dropoff} &bull; Live Journey Tracking`;

    // Populate Chauffeur & Vehicle Info
    const driverDisplay = document.getElementById('trackDriverName');
    const vehicleDisplay = document.getElementById('trackVehicleModel');
    const flightDisplay = document.getElementById('trackFlightCard');

    if (driverDisplay) driverDisplay.textContent = ride.driverName || 'Assigned by Booking Desk';
    if (vehicleDisplay) vehicleDisplay.textContent = `${ride.vehicle || '4 Seater'} • ${ride.vehicleReg || 'JosRuralCars'}`;
    if (flightDisplay) flightDisplay.textContent = ride.flight_number || 'Not specified';

    // Update Status Pill
    const stageConfig = STAGE_CONFIG[ride.status] || STAGE_CONFIG[RIDE_STAGES.CONFIRMED];
    if (statusPill) {
      statusPill.className = `live-status-pill ${stageConfig.badgeClass}`;
      statusPill.innerHTML = `<span class="status-pulse-dot green"></span> ${stageConfig.pillText}`;
    }

    const stageTag = document.getElementById('trackCurrentStageTag');
    if (stageTag) {
      stageTag.textContent = `Stage ${stageConfig.stepIndex} of 5: ${stageConfig.title}`;
    }

    // Update 5-Stage Visual Stepper
    updateTrackingStepperUI(stageConfig.stepIndex, ride.timeline || []);

    // Update Vertical Progress Connector
    const progressFill = document.getElementById('trackProgressFill');
    if (progressFill) {
      progressFill.style.height = `${stageConfig.percent}%`;
    }

    // Update Journey Recording Timeline
    renderTrackingTimeline(ride.timeline || []);

    // Update Drop-off Complete Card
    const dropoffCard = document.getElementById('dropoffCompleteCard');
    const dropoffSummary = document.getElementById('dropoffCompleteSummary');
    if (dropoffCard) {
      if (ride.status === RIDE_STAGES.DROPPED_OFF) {
        dropoffCard.classList.remove('d-none');
        if (dropoffSummary) {
          dropoffSummary.textContent = `Passenger safely dropped off at ${ride.dropoff}. Total recorded journey duration: ${ride.totalDuration || '75 mins'}.`;
        }
      } else {
        dropoffCard.classList.add('d-none');
      }
    }

    // Update Live SVG Map Markers and Telemetry
    updateLiveMapTelemetry(ride);

    // Start Live Journey Duration Timer
    startOngoingRideTimer();
  }

  // Update SVG Road Map & Telemetry for Passenger and Chauffeur
  function updateLiveMapTelemetry(ride) {
    if (!ride) return;

    const metrics = calculateRouteMetrics(ride.pickup || state.booking.pickup, ride.dropoff || state.booking.dropoff);
    const totalMiles = metrics.miles || 52;
    const transitRemaining = Math.max(1, Math.round(totalMiles * 0.45));

    const stagePositions = {
      [RIDE_STAGES.CONFIRMED]: {
        x: 80, y: 180,
        driverStatus: `${ride.driverName || 'Assigned Driver'} • Standby at Depot`,
        speed: '0 mph • Pre-Trip Check',
        carTag: 'Depot Standby',
        dist: `~${totalMiles} Miles`,
        eta: metrics.time || '~ETA'
      },
      [RIDE_STAGES.EN_ROUTE]: {
        x: 160, y: 160,
        driverStatus: `${ride.driverName || 'Assigned Driver'} • En Route to Passenger`,
        speed: '32 mph • En Route to Pickup',
        carTag: 'En Route to Pickup',
        dist: `~${totalMiles} Miles`,
        eta: 'On the way'
      },
      [RIDE_STAGES.ARRIVED]: {
        x: 240, y: 150,
        driverStatus: `${ride.driverName || 'Assigned Driver'} • Arrived at Passenger Pickup Location!`,
        speed: '0 mph • Meet & Greet at Doorstep',
        carTag: 'At Pickup Point',
        dist: `~${totalMiles} Miles to Drop`,
        eta: 'Boarding now'
      },
      [RIDE_STAGES.IN_PROGRESS]: {
        x: 480, y: 210,
        driverStatus: `${ride.driverName || 'Assigned Driver'} • Passenger On Board • In Transit to ${ride.dropoff || 'Airport'}`,
        speed: '65 mph • Cruising along Route Corridor',
        carTag: 'Passenger On Board',
        dist: `~${transitRemaining} Miles`,
        eta: 'En route to destination'
      },
      [RIDE_STAGES.DROPPED_OFF]: {
        x: 720, y: 160,
        driverStatus: `${ride.driverName || 'Assigned Driver'} • Safely Arrived at ${ride.dropoff || 'Destination'}`,
        speed: '0 mph • Luggage Assisted & Dropped Off',
        carTag: 'Drop-off Complete',
        dist: '0 Miles',
        eta: 'Trip Finished'
      }
    };

    const pos = stagePositions[ride.status] || stagePositions[RIDE_STAGES.CONFIRMED];

    // Smoothly reposition the Chauffeur Car Marker
    const carMarker = document.getElementById('svgCarMarkerGroup');
    if (carMarker) {
      carMarker.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
    }

    // Update Driver Tag inside SVG
    const carTag = document.getElementById('svgCarDriverTag');
    if (carTag) {
      carTag.textContent = `${ride.driverName || 'Assigned Driver'} (${pos.carTag})`;
    }

    // Update SVG Destination and Pickup Labels
    const pickupLabel = document.getElementById('svgPickupLabel');
    if (pickupLabel && ride.pickup) {
      const shortPickup = ride.pickup.length > 30 ? ride.pickup.slice(0, 30) + '...' : ride.pickup;
      pickupLabel.textContent = `📍 Pickup: ${shortPickup}`;
    }

    const dropoffLabel = document.getElementById('svgDropoffLabel');
    if (dropoffLabel && ride.dropoff) {
      const shortDropoff = ride.dropoff.length > 30 ? ride.dropoff.slice(0, 30) + '...' : ride.dropoff;
      dropoffLabel.textContent = `🏁 Destination: ${shortDropoff}`;
    }

    // Update Floating Telemetry Strip
    const livePassLoc = document.getElementById('liveMapPassengerLocation');
    if (livePassLoc) {
      livePassLoc.textContent = ride.pickup || 'Biggleswade, Central Bedfordshire, SG18';
    }

    const liveDriverLoc = document.getElementById('liveMapDriverLocation');
    if (liveDriverLoc) {
      liveDriverLoc.textContent = pos.driverStatus;
    }

    const liveSpeedStatus = document.getElementById('liveMapSpeedStatus');
    if (liveSpeedStatus) {
      liveSpeedStatus.textContent = pos.speed;
    }

    // Update remaining miles and ETA
    const distEl = document.getElementById('trackDistRemaining');
    const etaEl = document.getElementById('trackEtaRemaining');
    if (distEl) distEl.textContent = pos.dist;
    if (etaEl) etaEl.textContent = pos.eta;
  }

  // Auto-Simulate Live Chauffeur Driving Along Route
  let tripSimulationInterval = null;
  const SIM_STAGES = [
    RIDE_STAGES.CONFIRMED,
    RIDE_STAGES.EN_ROUTE,
    RIDE_STAGES.ARRIVED,
    RIDE_STAGES.IN_PROGRESS,
    RIDE_STAGES.DROPPED_OFF
  ];

  function toggleTripSimulation() {
    const btnIcon = document.getElementById('simBtnIcon');
    const btnText = document.getElementById('simBtnText');

    if (tripSimulationInterval) {
      clearInterval(tripSimulationInterval);
      tripSimulationInterval = null;
      if (btnIcon) btnIcon.textContent = '▶️';
      if (btnText) btnText.textContent = 'Auto-Simulate Live Drive';
      showToast('Trip simulation paused.');
      return;
    }

    if (btnIcon) btnIcon.textContent = '⏸️';
    if (btnText) btnText.textContent = 'Pause Simulation';
    showToast('Trip simulation started: Chauffeur moving live along route.');

    let currentStageIndex = 0;
    const currentRide = getOngoingRide();
    if (currentRide && currentRide.status) {
      currentStageIndex = SIM_STAGES.indexOf(currentRide.status);
      if (currentStageIndex === -1 || currentStageIndex >= SIM_STAGES.length - 1) {
        currentStageIndex = 0;
      } else {
        currentStageIndex++;
      }
    }

    advanceRide(SIM_STAGES[currentStageIndex]);

    tripSimulationInterval = setInterval(() => {
      currentStageIndex++;
      if (currentStageIndex >= SIM_STAGES.length) {
        clearInterval(tripSimulationInterval);
        tripSimulationInterval = null;
        if (btnIcon) btnIcon.textContent = '▶️';
        if (btnText) btnText.textContent = 'Replay Live Drive Simulation';
        showToast('🏁 Trip simulation completed! Passenger safely dropped off.');
        return;
      }
      advanceRide(SIM_STAGES[currentStageIndex]);
    }, 3500);
  }

  // Recenter map focus
  function recenterTrackingMap() {
    const carMarker = document.getElementById('svgCarMarkerGroup');
    if (carMarker) {
      carMarker.style.filter = 'drop-shadow(0 0 16px #3b82f6)';
      setTimeout(() => {
        carMarker.style.filter = '';
      }, 1500);
    }
    const ride = getOngoingRide();
    const statusDesc = ride && STAGE_CONFIG[ride.status] ? STAGE_CONFIG[ride.status].title : 'Active';
    showToast(`🎯 Map focused: Chauffeur (${statusDesc}) & Passenger Beacon.`);
  }

  // Update Visual Progress Stepper Elements
  function updateTrackingStepperUI(currentStepIndex, timeline = []) {
    for (let i = 1; i <= 5; i++) {
      const stepNode = document.getElementById(`stepNode${i}`);
      const stepLine = document.getElementById(`stepLine${i}`);
      const stepTime = document.getElementById(`stepTime${i}`);

      if (stepNode) {
        stepNode.classList.remove('done', 'active');
        if (i < currentStepIndex) {
          stepNode.classList.add('done');
        } else if (i === currentStepIndex) {
          if (currentStepIndex === 5) {
            stepNode.classList.add('done');
          } else {
            stepNode.classList.add('active');
          }
        }
      }

      if (stepLine) {
        stepLine.classList.remove('done');
        if (i < currentStepIndex) {
          stepLine.classList.add('done');
        }
      }

      if (stepTime && timeline[i - 1]) {
        stepTime.textContent = timeline[i - 1].timestamp || timeline[i - 1].time || 'Logged';
      }
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Render Recorded Milestones Timeline
  function renderTrackingTimeline(timeline = []) {
    const listEl = document.getElementById('trackTimelineList');
    if (!listEl) return;

    if (!timeline.length) {
      listEl.innerHTML = `<div class="timeline-empty-msg">No journey milestones recorded yet.</div>`;
      return;
    }

    listEl.innerHTML = timeline.map((item, idx) => `
      <div class="recording-timeline-item">
        <div class="rtl-marker ${idx === timeline.length - 1 ? 'latest' : ''}"></div>
        <div class="rtl-content">
          <div class="rtl-header">
            <strong>${escapeHtml(item.title || item.stage)}</strong>
            <span class="rtl-time">${escapeHtml(item.timestamp || item.time || '')}</span>
          </div>
          <p class="rtl-note">${escapeHtml(item.note || item.desc || '')}</p>
        </div>
      </div>
    `).join('');
  }

  // Live Timer for Ongoing Ride Recording
  function startOngoingRideTimer() {
    if (ongoingRideTimerInterval) {
      clearInterval(ongoingRideTimerInterval);
      ongoingRideTimerInterval = null;
    }

    function tick() {
      const ride = getOngoingRide();
      const timerDisplay = document.getElementById('trackSpeedDisplay');
      const timerBadge = document.getElementById('trackElapsedTimer');
      const driverCoords = document.getElementById('driverCoordsReadout');

      if (!ride || !ride.isOngoing || ride.status === RIDE_STAGES.DROPPED_OFF) {
        if (timerDisplay) timerDisplay.textContent = ride ? (ride.totalDuration || '75 mins') : '00:00';
        return;
      }

      const startMs = new Date(ride.startedAt || ride.createdAt).getTime();
      const elapsedSeconds = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      const formatted = formatElapsedTime(elapsedSeconds);

      if (timerDisplay) timerDisplay.textContent = formatted;
      if (timerBadge) timerBadge.textContent = formatted;
      if (driverCoords) driverCoords.textContent = `${formatted} (Recording Active)`;
    }

    tick();
    ongoingRideTimerInterval = setInterval(tick, 1000);
  }

  // 2. Advance Ride Status & Record Milestones
  function advanceRide(nextStage, customNote = '') {
    const updatedRide = advanceRideStatus(nextStage, customNote);
    state.ongoingRide = updatedRide;

    if (nextStage === RIDE_STAGES.DROPPED_OFF) {
      if (ongoingRideTimerInterval) {
        clearInterval(ongoingRideTimerInterval);
        ongoingRideTimerInterval = null;
      }

      showToast(`🏁 Drop-off Complete! Passenger safely arrived at destination.`);

      // Sync completed booking in admin state
      if (state.admin && state.admin.bookings && updatedRide) {
        const found = state.admin.bookings.find(b => b.ref === updatedRide.ref);
        if (found) {
          found.status = 'Completed';
          found.admin_notes = `Dropped off at ${new Date().toLocaleTimeString()} (Duration: ${updatedRide.totalDuration})`;
          saveAdminBookings();
          updateAdminKpis();
          renderAdminBookings();
        }
      }
    } else {
      const meta = STAGE_CONFIG[nextStage] || {};
      showToast(`Status updated: ${meta.title || nextStage}`);
    }

    // Refresh views
    initCustomerTrackingView(state.tracking.currentTrackTripId);
    renderAdminOngoingRides();
    renderDashboardLiveJourney();
  }

  // 3. Confirm Route from Tracking Form
  function handleConfirmRouteTrack(e) {
    if (e && e.preventDefault) e.preventDefault();
    const pickupInput = document.getElementById('trkInputPickup');
    const dropoffInput = document.getElementById('trkInputDropoff');
    const refInput = document.getElementById('trkInputRef');

    const pickup = pickupInput ? pickupInput.value.trim() : '';
    const dropoff = dropoffInput ? dropoffInput.value.trim() : '';
    const ref = refInput && refInput.value.trim() ? refInput.value.trim() : `#JR-${Math.floor(1000 + Math.random() * 9000)}`;

    if (!pickup || !dropoff) {
      showToast('Please enter both pickup location and drop-off destination.');
      return;
    }

    const ride = startOngoingRide({
      ref: ref,
      pickup: pickup,
      dropoff: dropoff,
      amount: 0,
      customer_name: (state.currentUser && state.currentUser.name) || 'Passenger',
      assigned_driver: 'To Be Assigned by Booking Desk'
    });

    state.ongoingRide = ride;
    state.tracking.currentTrackTripId = ride.ref.replace('#', '');

    showToast(`✓ Pickup & Drop-off confirmed! Ongoing ride #${state.tracking.currentTrackTripId} is recording.`);
    initCustomerTrackingView(state.tracking.currentTrackTripId);

    if (pickupInput) pickupInput.value = '';
    if (dropoffInput) dropoffInput.value = '';
    if (refInput) refInput.value = '';
  }

  // 4. Open Receipt for Current Active/Completed Trip
  function openReceiptForActiveTrip() {
    const ride = state.ongoingRide || getOngoingRide();
    const cleanRef = ride ? ride.ref : (state.tracking.currentTrackTripId || '');
    if (!cleanRef) {
      showToast('No active trip selected for receipt.');
      return;
    }
    viewReceipt(cleanRef);
  }

  // 5. Track Trip Live
  function trackTripLive(ref) {
    const cleanRef = String(ref || '').replace('#', '');
    state.tracking.currentTrackTripId = cleanRef;
    navigateTo(cleanRef ? `track/${cleanRef}` : 'track');
    initCustomerTrackingView(cleanRef);
  }

  function trackTripFromModal() {
    const modalRef = document.getElementById('modalBookingRef');
    const ref = (modalRef && modalRef.textContent) ? modalRef.textContent.replace('#', '').trim() : '';
    closeSuccessModal();
    trackTripLive(ref);
  }

  function copyTrackingLink() {
    const cleanRef = state.tracking.currentTrackTripId || '';
    const trackingUrl = `${window.location.origin}${window.location.pathname}#track${cleanRef ? '/' + cleanRef : ''}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(trackingUrl).then(() => {
        showToast(`Tracking link for #${cleanRef} copied!`);
      }).catch(() => {
        prompt('Tracking URL:', trackingUrl);
      });
    } else {
      prompt('Tracking URL:', trackingUrl);
    }
  }

  // 6. Driver Portal View Controller (Populated Live from Supabase Bookings)
  async function initDriverPortalView(tripId = '') {
    let bookings = (state.admin.bookings && state.admin.bookings.length > 0) ? state.admin.bookings : [];
    if (bookings.length === 0) {
      const fetched = await fetchBookings();
      if (Array.isArray(fetched)) bookings = fetched;
    }

    const selectEl = document.getElementById('driverTripSelect');
    if (selectEl) {
      if (bookings.length === 0) {
        selectEl.innerHTML = `<option value="">No live trips scheduled</option>`;
      } else {
        selectEl.innerHTML = bookings.map(b => {
          const cleanR = String(b.ref || '').replace('#', '');
          return `<option value="${escapeHtml(cleanR)}">${escapeHtml(b.ref)} (${escapeHtml(b.customer_name || 'Passenger')} → ${escapeHtml((b.dropoff || '').split(',')[0])})</option>`;
        }).join('');
      }
    }

    const cleanRef = String(tripId || (bookings[0]?.ref || '')).replace('#', '').trim();
    state.tracking.selectedDriverTripId = cleanRef;
    if (selectEl && cleanRef) selectEl.value = cleanRef;

    const matched = bookings.find(b => String(b.ref || '').replace('#', '') === cleanRef);
    const ride = matched ? startOngoingRide(matched) : getOngoingRide();
    const tripTitle = document.getElementById('driverCurrentTripTitle');
    const statusBadge = document.getElementById('driverTripStatusBadge');

    if (tripTitle) {
      if (ride) {
        tripTitle.textContent = `${ride.ref}: ${ride.pickup} → ${ride.dropoff}`;
      } else {
        tripTitle.textContent = 'No Active Assigned Journeys';
      }
    }

    if (statusBadge && ride) {
      const cfg = STAGE_CONFIG[ride.status] || STAGE_CONFIG[RIDE_STAGES.CONFIRMED];
      statusBadge.textContent = cfg.pillText;
      statusBadge.className = `badge-status ${cfg.badgeClass}`;
    }
  }

  function driverStartTracking() { advanceRide(RIDE_STAGES.EN_ROUTE); }
  function driverPauseTracking() { advanceRide(RIDE_STAGES.ARRIVED); }
  function driverResumeTracking() { advanceRide(RIDE_STAGES.IN_PROGRESS); }
  function driverStopTracking() { advanceRide(RIDE_STAGES.DROPPED_OFF); }

  function handleDriverSelectTrip(tripId) {
    state.tracking.selectedDriverTripId = tripId;
    initDriverPortalView(tripId);
    showToast(`Switched driver view to #${tripId}.`);
  }

  function acceptAssignedTripFromDriver() {
    if (state.booking.dispatchStatus === 'awaiting_driver_acceptance') {
      acceptDriverDispatch('Assigned Driver');
      return;
    }
    showToast('Journey accepted. Driver ready for dispatch.');
    advanceRide(RIDE_STAGES.EN_ROUTE);
  }

  // 7. Admin Ongoing Rides Dispatch Controller
  function initAdminFleetView() {
    renderAdminOngoingRides();
  }

  function focusAdminDriver(driverId) {
    showToast(`Focusing assigned chauffeur ${driverId}.`);
  }

  function refreshAdminFleetMap() {
    renderAdminOngoingRides();
    showToast('Refreshed active ongoing dispatches.');
  }

  function renderAdminOngoingRides() {
    const tableBody = document.getElementById('adminOngoingRidesTableBody');
    const badgeCount = document.getElementById('adminActiveDriversCountBadge');
    if (!tableBody) return;

    // Gather active ride and pending/confirmed bookings
    const ongoing = getOngoingRide();
    const allBookings = state.admin.bookings || state.bookingsCache || [];
    const activeList = [];

    if (ongoing) {
      activeList.push(ongoing);
    }

    allBookings.forEach(b => {
      const ref = b.ref ? b.ref.replace('#', '') : '';
      if (!activeList.some(item => item.ref.replace('#', '') === ref)) {
        if (b.status !== 'Completed' && b.status !== 'Cancelled') {
          activeList.push({
            ref: b.ref,
            customer_name: b.customer_name || 'Passenger',
            pickup: b.pickup || 'Biggleswade, Central Bedfordshire',
            dropoff: b.dropoff || 'London Heathrow',
            vehicle: b.vehicle || '4 Seater',
            driverName: b.assigned_driver || 'Pending Assignment',
            status: b.status === 'Confirmed' ? RIDE_STAGES.CONFIRMED : RIDE_STAGES.EN_ROUTE,
            isOngoing: true,
            totalDuration: 'Active'
          });
        }
      }
    });

    if (badgeCount) {
      badgeCount.textContent = activeList.length;
    }

    if (!activeList.length) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4 text-muted">
            No active rides in transit. When a customer confirms a booking, it will record here live until drop-off.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = activeList.map(r => {
      const cfg = STAGE_CONFIG[r.status] || STAGE_CONFIG[RIDE_STAGES.CONFIRMED];
      const safeRef = escapeHtml(r.ref || 'LIVE');
      const cleanRef = safeRef.replace('#', '');
      return `
        <tr>
          <td><strong style="color:var(--color-gold); font-size:0.85rem;">${safeRef}</strong></td>
          <td><strong>${escapeHtml(r.customer_name || 'Passenger')}</strong></td>
          <td>
            <div style="font-size:0.82rem;">${escapeHtml(r.pickup || 'Pickup')}</div>
            <div style="font-size:0.75rem; color:#94a3b8;">&rarr; ${escapeHtml(r.dropoff || 'Drop-off')}</div>
          </td>
          <td>
            <div style="font-size:0.82rem;">${escapeHtml(r.driverName || 'Pending Assignment')}</div>
            <div style="font-size:0.72rem; color:#94a3b8;">${escapeHtml(r.vehicle || '4 Seater')}</div>
          </td>
          <td>
            <span class="badge-status ${cfg.badgeClass}" style="font-size:0.75rem;">
              ${cfg.icon} ${cfg.pillText}
            </span>
          </td>
          <td>
            <span style="font-family:monospace; color:#38bdf8;">${r.totalDuration || 'Recording...'}</span>
          </td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-xs" onclick="App.trackTripLive('${cleanRef}')">
                Track
              </button>
              <button type="button" class="btn btn-gold btn-xs" onclick="App.advanceRide('in_progress')">
                Pick Up
              </button>
              <button type="button" class="btn btn-navy btn-xs" onclick="App.advanceRide('dropped_off')">
                Drop Off
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function setupDriverTrackingListeners() {
    window.addEventListener('ongoing_ride:updated', (e) => {
      const ride = e.detail && e.detail.ride;
      if (ride) {
        state.ongoingRide = ride;
      }
    });
    window.addEventListener('ongoing_ride:completed', () => {
      state.ongoingRide = null;
    });
  }

  // App Master Initializer
  function init() {
    setupDriverTrackingListeners();

    // Set default date input to 3 days from now
    const today = new Date();
    today.setDate(today.getDate() + 3);
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const defaultDateStr = `${yyyy}-${mm}-${dd}`;

    const dateInput = document.getElementById('widgetDate');
    if (dateInput) {
      dateInput.value = defaultDateStr;
      dateInput.min = new Date().toISOString().split('T')[0];
      state.booking.date = defaultDateStr;
    }

    // Card formatting input
    const cardInput = document.getElementById('cardNumber');
    if (cardInput) {
      cardInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').substring(0, 16);
        let formatted = v.match(/.{1,4}/g)?.join(' ') || v;
        e.target.value = formatted;
      });
    }

    // Card expiry formatting
    const expiryInput = document.getElementById('cardExpiry');
    if (expiryInput) {
      expiryInput.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (v.length > 2) {
          e.target.value = `${v.substring(0, 2)}/${v.substring(2)}`;
        } else {
          e.target.value = v;
        }
      });
    }

    // Mobile Hamburger & Drawer Navigation
    const menuBtn = document.getElementById('mobileMenuToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', () => {
        drawer.classList.toggle('open');
      });

      // Auto-close drawer on link click and navigate
      drawer.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
          const page = link.getAttribute('data-page');
          if (page) {
            navigateTo(page);
          }
          drawer.classList.remove('open');
        });
      });
    }

    // Hash routing listener
    window.addEventListener('hashchange', () => {
      const rawHash = window.location.hash.replace('#', '') || 'home';
      const baseHash = rawHash.split('/')[0].split('?')[0];
      const validViews = ['home', 'signin', 'airports', 'select-vehicle', 'fleet', 'passenger-details', 'payment', 'pay-link', 'dashboard', 'contact', 'admin', 'track', 'driver'];
      if (validViews.includes(baseHash)) {
        navigateTo(rawHash);
        if (baseHash === 'dashboard') {
          loadDashboardFromSupabase();
        } else if (baseHash === 'signin') {
          updateSignInPageView();
        }
      }
    });

    // Check initial hash (ignoring OAuth access token fragments)
    let initialHash = window.location.hash.replace('#', '') || 'home';
    if (initialHash.includes('access_token=') || initialHash.includes('error=')) {
      const redirectTarget = sessionStorage.getItem('jos_auth_redirect') || 'select-vehicle';
      sessionStorage.removeItem('jos_auth_redirect');
      initialHash = redirectTarget;
      // Clean URL hash so user does not see raw token in address bar
      setTimeout(() => {
        if (window.location.hash.includes('access_token=')) {
          window.history.replaceState(null, null, window.location.pathname + '#' + redirectTarget);
        }
      }, 400);
    }
    // Apply inbound route prefill from any of the 7 UK regional marketing websites OR shared Payment Link (?pay_link=1&...)
    let inboundVehicle = null;
    let inboundPayLinkData = null;
    try {
      if (typeof URLSearchParams !== 'undefined' && window.location && window.location.search) {
        const inbound = new URLSearchParams(window.location.search);
        const qGateway = inbound.get('gateway')?.trim().toLowerCase();
        if (qGateway === 'stripe' || qGateway === 'sumup') {
          state.paymentGateway = qGateway;
        }
        if (inbound.get('pay_link') === '1') {
          inboundPayLinkData = {
            ref: inbound.get('ref')?.trim() || '',
            amount: Number(inbound.get('amount') || 0) || null,
            vehicle: inbound.get('vehicle')?.trim() || '',
            pickup: inbound.get('pickup')?.trim() || '',
            dropoff: inbound.get('dropoff')?.trim() || '',
            date: inbound.get('date')?.trim() || '',
            time: inbound.get('time')?.trim() || '',
            name: inbound.get('name')?.trim() || '',
            email: inbound.get('email')?.trim() || '',
            phone: inbound.get('phone')?.trim() || ''
          };
          initialHash = 'pay-link';
        }
        const qPickup = inbound.get('pickup')?.trim();
        const qDropoff = inbound.get('dropoff')?.trim();
        const qPassengers = inbound.get('passengers')?.trim();
        const qVehicle = inbound.get('vehicle')?.trim().toLowerCase();
        if (qPickup) {
          state.booking.pickup = qPickup;
          const wp = document.getElementById('widgetPickup');
          const fp = document.getElementById('fleetPickupInput');
          if (wp) wp.value = qPickup;
          if (fp) fp.value = qPickup;
        }
        if (qDropoff) {
          state.booking.dropoff = qDropoff;
          const wd = document.getElementById('widgetDropoff');
          const fd = document.getElementById('fleetDropoffInput');
          if (wd) wd.value = qDropoff;
          if (fd) fd.value = qDropoff;
        }
        if (qPassengers) {
          state.booking.passengers = qPassengers;
          const wPass = document.getElementById('widgetPassengers');
          if (wPass) wPass.value = qPassengers;
        }
        if (qVehicle && state.vehicles[qVehicle]) {
          inboundVehicle = qVehicle;
        }
        if (qPickup || qDropoff) {
          state.booking.confirmedRouteSignature = null;
          state.booking.bookingType = isOutOfAreaOrAirportLocation(state.booking.dropoff) ? 'airport' : 'local';
        }
      }
    } catch (_) {
      // Ignore malformed inbound query strings
    }

    navigateTo(initialHash);

    // Initialize authenticated user header & badges and dynamic fuel/region quotes
    recalculateDynamicFares(state.booking.pickup, state.booking.dropoff);
    if (inboundVehicle) {
      selectVehicle(inboundVehicle);
    }
    if (inboundPayLinkData) {
      syncPayLinkView(inboundPayLinkData);
    }
    updateBookingModeAndCallUI();
    updateUserUI();

    // Run Supabase health check and load real bookings
    initSupabase();
    syncPaymentGatewayUI();
    refreshSumUpStatusBanner();
    refreshStripeStatusBanner();
    handleSumUpCheckoutReturn();
    handleStripeCheckoutReturn();
  }

  // Run on DOM loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  return {
    navigateTo,
    startBookingFlow,
    focusBookingWidget,
    handleHeroSearch,
    setBookingMode,
    onHeroWidgetRouteChanged,
    updateBookingModeAndCallUI,
    bookLocalTaxi,
    isLocalTaxiJourney,
    quickSelectAirport,
    bookAirportTransfer,
    filterAirports,
    selectVehicle,
    confirmVehicleSelection,
    selectVehicleAndProceed,
    syncFleetRouteInputs,
    setFleetPickupLocation,
    setFleetDropoffAirport,
    swapFleetRouteLocations,
    clearFleetInput,
    openRouteSuggestions,
    closeAllRouteSuggestions,
    selectRouteSuggestion,
    onFleetRouteInputChanged,
    requestFleetChauffeur,
    acceptDriverDispatch,
    proceedAfterDriverAcceptance,
    cancelFleetDriverDispatch,
    dismissDriverNotification,
    updateAllocatedChauffeurUI,
    toggleRequestChip,
    handlePassengerSubmit,
    handlePaymentSubmit,
    generateBookingPaymentLink,
    copyBookingPaymentLink,
    syncPayLinkView,
    syncPayLinkButtonAmount,
    generateStandalonePaymentLink,
    copyStandalonePaymentLink,
    submitPaymentLinkCheckout,
    closeSuccessModal,
    goToDashboardAfterBooking,
    rebookTrip,
    rebookLastTrip,
    showDashboardTab,
    openProfileModal,
    closeProfileModal,
    handleProfileSave,
    openPaymentsModal,
    closePaymentsModal,
    viewReceipt,
    closeReceiptModal,
    showManageTripModal,
    closeManageTripModal,
    handleManageTripSave,
    openLiveSupport,
    closeLiveSupportModal,
    showSavedRoutes,
    filterBookingStatus,
    filterBookingHistory,
    showAllBookings,
    toggleAccordion,
    handleContactSubmit,
    createAccountMock,
    guestCheckoutMock,
    showToast,
    loadDashboardFromSupabase,
    checkSupabaseHealth,
    // Passenger Auth & Sign In Page Public API
    openSignInPage,
    togglePasswordVisibility,
    openAuthModal,
    closeAuthModal,
    switchAuthTab,
    handleSignIn,
    handleSignUp,
    handleForgotPassword,
    handleSignOut,
    updateUserUI,
    updateSignInPageView,
    switchSignInPageTab,
    handleSignInPageSubmit,
    handleSignUpPageSubmit,
    quickSignInAs,
    proceedToNextBookingStep,
    // Google Integration & SSO Public API
    handleGoogleSignIn,
    openGoogleAccountChooser,
    closeGoogleAccountChooser,
    selectGoogleAccount,
    handleCustomGoogleSignIn,
    toggleGoogleSetupInstructions,
    // Normal Ride Tracking & Journey Recorder Public API
    initCustomerTrackingView,
    advanceRide,
    toggleTripSimulation,
    recenterTrackingMap,
    handleConfirmRouteTrack,
    openReceiptForActiveTrip,
    renderAdminOngoingRides,
    copyTrackingLink,
    trackTripLive,
    trackTripFromModal,
    initDriverPortalView,
    driverStartTracking,
    driverPauseTracking,
    driverResumeTracking,
    driverStopTracking,
    handleDriverSelectTrip,
    acceptAssignedTripFromDriver,
    initAdminFleetView,
    focusAdminDriver,
    refreshAdminFleetMap,
    // Admin & Dispatch Public API
    loadAdminDashboard,
    updateAdminKpis,
    updateAdminOverview,
    switchAdminTab,
    switchFleetSubTab,
    renderAdminPayments,
    filterAdminPayments,
    searchAdminPayments,
    openRecordPaymentModal,
    closeRecordPaymentModal,
    handleRecordPaymentSubmit,
    markPaymentStatusFromAdmin,
    deletePaymentFromAdmin,
    renderAdminNotifications,
    markAdminNotificationRead,
    removeAdminNotification,
    exportAdminDatabase,
    searchAdminGlobally,
    toggleAdminSidebar,
    toggleRadarMode,
    renderAdminBookings,
    filterAdminBookings,
    searchAdminBookings,
    updateBookingStatusFromAdmin,
    completeRideFromAdmin,
    assignDriverFromAdmin,
    deleteBookingFromAdmin,
    renderAdminUsers,
    filterAdminUsers,
    searchAdminUsers,
    toggleUserStatus,
    changeUserTier,
    deleteUser,
    dispatchForUser,
    openAddUserModal,
    closeAddUserModal,
    handleAddUserSubmit,
    renderAdminCars,
    filterAdminCars,
    toggleCarStatus,
    deleteCarFromFleet,
    renderAdminDrivers,
    filterAdminDrivers,
    toggleDriverDutyStatus,
    changeDriverStatus,
    changeDriverCar,
    changeCarDriver,
    dispatchForDriver,
    deleteDriver,
    openAddVehicleModal,
    openEditVehicleModal,
    closeAddVehicleModal,
    handleAddVehicleSubmit,
    openAddDriverModal,
    openEditDriverModal,
    closeAddDriverModal,
    handleAddDriverSubmit,
    syncPublicFleetFromSupabase,
    openDriverDocsModal,
    closeDriverDocsModal,
    openManualBookingModal,
    closeManualBookingModal,
    handleManualBookingSubmit,
    saveSystemRates,
    calculateRouteMetrics,
    calculateVehicleQuote,
    recalculateDynamicFares,
    renderBookingRouteMapAndCalculation,
    syncRouteConfirmationGateUI,
    confirmRouteAndUnlockRide,
    isCurrentRouteConfirmed,
    scrollToRouteMap,
    toggleSystemSetting,
    syncAdminWithSupabase,
    exportBookingsCsv,
    copySupabaseSql,
    openAdminPinModal,
    closeAdminPinModal,
    handleAdminPinSubmit,
    lockAdminSession,
    isAuthorizedAdminSession,
    isAdminPanelUnlocked,
    completeLocalStripeSandbox,
    setPaymentGateway,
    refreshSumUpStatusBanner,
    handleSumUpCheckoutReturn,
    refreshStripeStatusBanner,
    handleStripeCheckoutReturn,
    finalizeConfirmedBooking
  };
})();

window.App = App;

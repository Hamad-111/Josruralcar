import { createClient } from '@supabase/supabase-js';

const getEnv = (key) => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return import.meta.env[key];
    }
  } catch (e) {}
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {}
  return undefined;
};

const supabaseUrl = 
  getEnv('VITE_SUPABASE_URL') || 
  getEnv('NEXT_PUBLIC_SUPABASE_URL') || 
  'https://thwamlzdialhwwsyqiyd.supabase.co';

const supabaseAnonKey = 
  getEnv('VITE_SUPABASE_ANON_KEY') || 
  getEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') || 
  'sb_publishable_1kclmq-EVFPWTW_7lh9qIA_vOvECE_T';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Health check connection to Supabase
 */
export async function checkSupabaseHealth() {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('id')
      .limit(1);

    if (error) {
      console.warn('Supabase health check warning:', error.message);
      return { connected: false, error: error.message };
    }
    return { connected: true, data };
  } catch (err) {
    console.error('Supabase connection error:', err);
    return { connected: false, error: err.message };
  }
}

/* ============================================================== */
/* 1. BOOKINGS CRUD OPERATIONS                                    */
/* ============================================================== */

export async function fetchBookings() {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookings:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Fetch bookings exception:', err);
    return null;
  }
}

export async function fetchUserBookings(customerEmail, customerPhone) {
  try {
    let query = supabase.from('bookings').select('*');
    if (customerEmail && customerPhone) {
      query = query.or(`customer_email.eq.${customerEmail},customer_phone.eq.${customerPhone}`);
    } else if (customerEmail) {
      query = query.eq('customer_email', customerEmail);
    } else if (customerPhone) {
      query = query.eq('customer_phone', customerPhone);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching user bookings:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Fetch user bookings exception:', err);
    return null;
  }
}

export async function insertBooking(bookingRecord) {
  try {
    const allowedKeys = [
      'ref', 'customer_name', 'customer_email', 'customer_phone',
      'pickup', 'dropoff', 'date', 'time', 'passengers', 'luggage',
      'vehicle', 'amount', 'status', 'payment_status', 'payment_method',
      'assigned_driver', 'flight_number', 'special_requests', 'admin_notes', 'active'
    ];
    const cleanRecord = {};
    allowedKeys.forEach((k) => {
      if (bookingRecord && bookingRecord[k] !== undefined) {
        cleanRecord[k] = bookingRecord[k];
      }
    });

    const { data, error } = await supabase
      .from('bookings')
      .insert([cleanRecord])
      .select()
      .single();

    if (error) {
      // Handle duplicate booking ref gracefully by updating existing booking
      if (error.code === '23505' && cleanRecord.ref) {
        const upd = await updateBooking(cleanRecord.ref, cleanRecord);
        if (upd.success) {
          return { success: true, data: Array.isArray(upd.data) ? upd.data[0] : upd.data, updatedExisting: true };
        }
      }
      console.error('Error saving booking to Supabase:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.error('Insert booking exception:', err);
    return { success: false, error: err.message };
  }
}

export async function updateBooking(identifier, updates) {
  try {
    const allowedUpdateKeys = [
      'customer_name', 'customer_email', 'customer_phone',
      'pickup', 'dropoff', 'date', 'time', 'passengers', 'luggage',
      'vehicle', 'amount', 'status', 'payment_status', 'payment_method',
      'assigned_driver', 'flight_number', 'special_requests', 'admin_notes', 'active'
    ];
    const cleanUpdates = {};
    allowedUpdateKeys.forEach((k) => {
      if (updates && updates[k] !== undefined) {
        cleanUpdates[k] = updates[k];
      }
    });

    let query = supabase.from('bookings').update({ ...cleanUpdates, updated_at: new Date().toISOString() });
    const isUuid = typeof identifier === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(identifier);
    if (isUuid || (typeof identifier === 'number') || (!isNaN(identifier) && !String(identifier).startsWith('#'))) {
      query = query.eq('id', identifier);
    } else {
      query = query.eq('ref', identifier);
    }

    const { data, error } = await query.select();
    if (error) {
      console.error('Error updating booking:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.error('Update booking exception:', err);
    return { success: false, error: err.message };
  }
}

export async function deleteBooking(identifier) {
  try {
    let query = supabase.from('bookings').delete();
    const isUuid = typeof identifier === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(identifier);
    if (isUuid || typeof identifier === 'number' || (!isNaN(identifier) && !String(identifier).startsWith('#'))) {
      query = query.eq('id', identifier);
    } else {
      query = query.eq('ref', identifier);
    }

    const { data, error } = await query.select();
    if (error) {
      console.error('Error deleting booking:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.error('Delete booking exception:', err);
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 2. PROFILES & CUSTOMERS CRUD OPERATIONS                        */
/* ============================================================== */

export async function fetchProfiles() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching profiles:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Fetch profiles exception:', err);
    return null;
  }
}

export async function fetchProfileByEmail(email) {
  try {
    if (!email) return null;
    const cleanEmail = String(email).trim();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('email', cleanEmail)
      .limit(1)
      .maybeSingle();

    if (error) {
      console.warn('fetchProfileByEmail warning:', error.message);
      return null;
    }
    return data;
  } catch (err) {
    return null;
  }
}

function normalizeProfilePayload(raw = {}) {
  const payload = {};
  if (raw.user_id !== undefined) payload.user_id = raw.user_id;
  if (raw.name !== undefined) payload.name = String(raw.name || '').trim();
  if (raw.email !== undefined) payload.email = String(raw.email || '').trim().toLowerCase();
  if (raw.phone !== undefined) payload.phone = String(raw.phone || '').trim();
  if (raw.role !== undefined) payload.role = raw.role;
  if (raw.tier !== undefined) payload.tier = raw.tier;
  if (raw.address !== undefined || raw.location !== undefined) {
    payload.address = String(raw.address ?? raw.location ?? '').trim();
  }
  if (raw.total_spent !== undefined || raw.spent !== undefined) {
    payload.total_spent = Number(raw.total_spent ?? raw.spent ?? 0);
  }
  if (raw.trips_count !== undefined || raw.rides !== undefined) {
    payload.trips_count = parseInt(raw.trips_count ?? raw.rides ?? 0, 10) || 0;
  }
  if (raw.status !== undefined) payload.status = raw.status;
  if (raw.notes !== undefined) payload.notes = raw.notes;
  return payload;
}

export async function insertProfile(profileRecord) {
  try {
    const clean = normalizeProfilePayload(profileRecord);
    if (!clean.user_id) {
      clean.user_id = `USR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    }
    if (!clean.role) clean.role = 'customer';
    if (!clean.tier) clean.tier = 'Standard';
    if (!clean.status) clean.status = 'Active';

    const { data, error } = await supabase
      .from('profiles')
      .insert([clean])
      .select()
      .single();

    if (error) {
      console.error('Error inserting profile:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function upsertProfileByEmail(profileRecord, options = {}) {
  try {
    const cleanEmail = String(profileRecord?.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Valid email is required for profile upsert.' };
    }
    const existing = await fetchProfileByEmail(cleanEmail);
    if (existing && existing.id) {
      const updates = {};
      if (profileRecord.name && String(profileRecord.name).trim()) updates.name = String(profileRecord.name).trim();
      if (profileRecord.phone && String(profileRecord.phone).trim()) updates.phone = String(profileRecord.phone).trim();
      if (profileRecord.address || profileRecord.location) updates.address = String(profileRecord.address || profileRecord.location).trim();
      if (profileRecord.tier) updates.tier = profileRecord.tier;
      if (profileRecord.status) updates.status = profileRecord.status;
      if (profileRecord.notes) updates.notes = profileRecord.notes;
      if (options.incrementTrips) {
        updates.trips_count = (parseInt(existing.trips_count || 0, 10) || 0) + Number(options.incrementTrips);
      }
      if (options.addSpent) {
        updates.total_spent = Number((Number(existing.total_spent || 0) + Number(options.addSpent)).toFixed(2));
      }
      const res = await updateProfile(existing.id, updates);
      return { success: res.success, data: Array.isArray(res.data) ? res.data[0] : existing, updated: true };
    }
    return await insertProfile({
      ...profileRecord,
      email: cleanEmail,
      trips_count: options.incrementTrips ? Number(options.incrementTrips) : (profileRecord.trips_count ?? profileRecord.rides ?? 0),
      total_spent: options.addSpent ? Number(Number(options.addSpent).toFixed(2)) : (profileRecord.total_spent ?? profileRecord.spent ?? 0)
    });
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updateProfile(id, updates) {
  try {
    const clean = normalizeProfilePayload(updates);
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...clean, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteProfile(id) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting profile:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 3. FLEET & CHAUFFEURS CRUD OPERATIONS                          */
/* ============================================================== */

export async function fetchFleet() {
  try {
    const { data, error } = await supabase
      .from('fleet')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching fleet:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Fetch fleet exception:', err);
    return null;
  }
}

export async function insertFleetMember(fleetRecord) {
  try {
    const clean = { ...fleetRecord };
    if (clean.email !== undefined) {
      const trimmed = String(clean.email || '').trim();
      clean.email = trimmed ? trimmed : null;
    }
    const { data, error } = await supabase
      .from('fleet')
      .insert([clean])
      .select()
      .single();

    if (error) {
      console.error('Error inserting fleet member:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updateFleetMember(id, updates) {
  try {
    const clean = { ...updates };
    if (clean.email !== undefined) {
      const trimmed = String(clean.email || '').trim();
      clean.email = trimmed ? trimmed : null;
    }
    const { data, error } = await supabase
      .from('fleet')
      .update({ ...clean, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating fleet member:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteFleetMember(id) {
  try {
    const { data, error } = await supabase
      .from('fleet')
      .delete()
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error deleting fleet member:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 3B. VEHICLES (CARS) CRUD OPERATIONS                            */
/* ============================================================== */

function normalizeVehiclePayload(vehicleRecord = {}) {
  const payload = {};
  if (vehicleRecord.vehicle_code !== undefined) payload.vehicle_code = String(vehicleRecord.vehicle_code).trim();
  if (vehicleRecord.name !== undefined || vehicleRecord.vehicle !== undefined) {
    payload.name = String(vehicleRecord.name || vehicleRecord.vehicle || '4 Seater').trim();
  }
  if (vehicleRecord.plate !== undefined) payload.plate = String(vehicleRecord.plate || 'JosRuralCars').trim() || 'JosRuralCars';
  if (vehicleRecord.category !== undefined || vehicleRecord.vehicle_category !== undefined) {
    payload.category = String(vehicleRecord.category || vehicleRecord.vehicle_category || 'Sedan').trim();
  }
  if (vehicleRecord.passengers !== undefined) payload.passengers = Math.max(1, parseInt(vehicleRecord.passengers, 10) || 4);
  if (vehicleRecord.luggage !== undefined) payload.luggage = Math.max(0, parseInt(vehicleRecord.luggage, 10) || 2);
  if (vehicleRecord.base_price !== undefined || vehicleRecord.basePrice !== undefined) {
    payload.base_price = Number(vehicleRecord.base_price ?? vehicleRecord.basePrice ?? 120) || 120;
  }
  if (vehicleRecord.mpg !== undefined) payload.mpg = Math.max(10, parseInt(vehicleRecord.mpg, 10) || 40);
  if (vehicleRecord.is_executive !== undefined || vehicleRecord.isExecutive !== undefined) {
    payload.is_executive = Boolean(vehicleRecord.is_executive ?? vehicleRecord.isExecutive);
  }
  if (vehicleRecord.exec_surcharge !== undefined || vehicleRecord.execSurcharge !== undefined) {
    payload.exec_surcharge = Number(vehicleRecord.exec_surcharge ?? vehicleRecord.execSurcharge ?? 0) || 0;
  }
  if (vehicleRecord.assigned_driver !== undefined || vehicleRecord.driver_name !== undefined || vehicleRecord.driver !== undefined) {
    payload.assigned_driver = String(vehicleRecord.assigned_driver ?? vehicleRecord.driver_name ?? vehicleRecord.driver ?? '').trim();
  }
  if (vehicleRecord.status !== undefined) payload.status = String(vehicleRecord.status || 'Available').trim();
  if (vehicleRecord.img !== undefined) payload.img = String(vehicleRecord.img || './assets/images/car_sedan.jpg').trim();
  if (vehicleRecord.show_on_website !== undefined || vehicleRecord.showOnWebsite !== undefined) {
    payload.show_on_website = Boolean(vehicleRecord.show_on_website ?? vehicleRecord.showOnWebsite);
  }
  return payload;
}

export async function fetchVehicles() {
  try {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching vehicles:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('Fetch vehicles exception:', err);
    return null;
  }
}

export async function insertVehicle(vehicleRecord) {
  try {
    const clean = normalizeVehiclePayload(vehicleRecord);
    if (!clean.vehicle_code) {
      clean.vehicle_code = `VEH-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
    }
    if (!clean.name) clean.name = '4 Seater';
    if (!clean.plate) clean.plate = 'JosRuralCars';
    if (!clean.category) clean.category = 'Sedan';
    if (clean.show_on_website === undefined) clean.show_on_website = true;

    const { data, error } = await supabase
      .from('vehicles')
      .insert([clean])
      .select()
      .single();

    if (error) {
      console.error('Error inserting vehicle:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updateVehicle(id, updates) {
  try {
    const clean = normalizeVehiclePayload(updates);
    const { data, error } = await supabase
      .from('vehicles')
      .update({ ...clean, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating vehicle:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteVehicle(id) {
  try {
    const { data, error } = await supabase
      .from('vehicles')
      .delete()
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error deleting vehicle:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 4. SYSTEM SETTINGS & RATES                                     */
/* ============================================================== */

export async function fetchSystemSettings() {
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching system settings:', error);
      return null;
    }
    return data;
  } catch (err) {
    return null;
  }
}

export async function updateSystemSettings(updates) {
  try {
    const clean = {};
    const mapping = {
      radar_announcement: updates.radar_announcement,
      base_rate_per_mile: updates.base_rate_per_mile ?? updates.per_mile_rate,
      airport_drop_fee: updates.airport_drop_fee,
      night_surcharge_rate: updates.night_surcharge_rate,
      waiting_charge_per_minute: updates.waiting_charge_per_minute,
      emergency_phone: updates.emergency_phone,
      dispatch_email: updates.dispatch_email,
      vat_reg: updates.vat_reg,
      pho_license: updates.pho_license,
      promo_codes: updates.promo_codes
    };
    Object.keys(mapping).forEach((k) => {
      if (mapping[k] !== undefined) clean[k] = mapping[k];
    });

    const { data, error } = await supabase
      .from('system_settings')
      .update({ ...clean, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select();

    if (error) {
      console.error('Error updating system settings:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 5. PAYMENTS & TRANSACTIONS CRUD                                */
/* ============================================================== */

export async function fetchPayments(bookingRef) {
  try {
    let query = supabase.from('payments').select('*');
    if (bookingRef) {
      query = query.eq('booking_ref', bookingRef);
    }
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching payments:', error);
      return null;
    }
    return data;
  } catch (err) {
    return null;
  }
}

export async function insertPayment(paymentRecord) {
  try {
    const now = new Date();
    const cleanRef = String(paymentRecord.booking_ref || paymentRecord.ref || '').trim();
    const refDigits = cleanRef.replace(/[^A-Za-z0-9]/g, '').slice(-6) || String(Date.now()).slice(-6);
    const formattedDate = paymentRecord.date || now.toLocaleString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const desiredStatus = String(paymentRecord.status || 'Paid').trim();

    // Prevent duplicate Paid/Pending rows for the same booking_ref when settling a pending payment
    if (cleanRef && paymentRecord.allowDuplicate !== true) {
      const existing = await fetchPayments(cleanRef);
      if (Array.isArray(existing) && existing.length > 0) {
        const existingPaid = existing.find((p) => ['paid', 'confirmed'].includes(String(p.status || '').toLowerCase()));
        if (existingPaid && ['paid', 'confirmed'].includes(desiredStatus.toLowerCase())) {
          return { success: true, data: existingPaid, alreadyRecorded: true };
        }
        const existingPending = existing.find((p) => String(p.status || '').toLowerCase() === 'pending');
        if (existingPending) {
          const upd = await updatePayment(existingPending.id, {
            customer_name: String(paymentRecord.customer_name || existingPending.customer_name || 'Online Passenger').trim(),
            customer_email: String(paymentRecord.customer_email || existingPending.customer_email || '').trim(),
            amount: Number(paymentRecord.amount ?? existingPending.amount ?? 0),
            method: String(paymentRecord.method || paymentRecord.payment_method || existingPending.method || 'SumUp Checkout').trim(),
            status: desiredStatus,
            date: formattedDate,
            route: paymentRecord.route || existingPending.route || null,
            notes: paymentRecord.notes || existingPending.notes || null
          });
          if (upd.success) {
            return { success: true, data: Array.isArray(upd.data) ? upd.data[0] : existingPending, updatedPending: true };
          }
        }
      }
    }

    const payload = {
      txn_id: paymentRecord.txn_id || `TXN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`,
      booking_ref: cleanRef || `#JR-PAY-${Date.now().toString().slice(-4)}`,
      customer_name: String(paymentRecord.customer_name || 'Online Passenger').trim(),
      customer_email: String(paymentRecord.customer_email || '').trim(),
      amount: Number(paymentRecord.amount || 0),
      method: String(paymentRecord.method || paymentRecord.payment_method || 'SumUp Checkout').trim(),
      status: desiredStatus,
      date: formattedDate,
      receipt_ref: paymentRecord.receipt_ref || `RCPT-${now.getFullYear()}-${refDigits}`,
      auth_code: paymentRecord.auth_code || `AUTH_${refDigits}`
    };
    if (paymentRecord.route) payload.route = String(paymentRecord.route).trim();
    if (paymentRecord.notes) payload.notes = String(paymentRecord.notes).trim();

    let { data, error } = await supabase
      .from('payments')
      .insert([payload])
      .select()
      .single();

    if (error && (error.code === 'PGRST204' || /Could not find the '([^']+)' column/i.test(error.message || ''))) {
      const colMatch = (error.message || '').match(/Could not find the '([^']+)' column/i);
      if (colMatch && colMatch[1] && Object.prototype.hasOwnProperty.call(payload, colMatch[1])) {
        delete payload[colMatch[1]];
      }
      const retry = await supabase
        .from('payments')
        .insert([payload])
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error('Error inserting payment:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function updatePayment(id, updates) {
  try {
    const allowed = ['booking_ref', 'customer_name', 'customer_email', 'amount', 'method', 'status', 'date', 'receipt_ref', 'auth_code', 'route', 'notes'];
    const clean = {};
    allowed.forEach((k) => {
      if (updates && updates[k] !== undefined) clean[k] = updates[k];
    });
    if (updates && updates.payment_method !== undefined && clean.method === undefined) {
      clean.method = updates.payment_method;
    }

    const { data, error } = await supabase
      .from('payments')
      .update(clean)
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error updating payment:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deletePayment(id) {
  try {
    const { data, error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id)
      .select();

    if (error) {
      console.error('Error deleting payment:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 6. NOTIFICATIONS & INQUIRIES                                   */
/* ============================================================== */

export async function fetchNotifications() {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching notifications:', error);
      return null;
    }
    return data;
  } catch (err) {
    return null;
  }
}

export async function insertNotification(notificationRecord) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert([notificationRecord])
      .select()
      .single();

    if (error) {
      console.error('Error inserting notification:', error);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function markNotificationRead(id) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
      .select();

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function deleteNotification(id) {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id);

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ============================================================== */
/* 6B. LIVE REALTIME SUBSCRIPTION FOR ADMIN PANEL                 */
/* ============================================================== */

export function subscribeToAdminRealtime(onEvent, onStatus) {
  try {
    const tables = ['bookings', 'payments', 'profiles', 'fleet', 'vehicles', 'notifications', 'system_settings'];
    let channel = supabase.channel(`admin_live_command_${Date.now()}`);
    tables.forEach((table) => {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        (payload) => {
          if (typeof onEvent === 'function') {
            onEvent({
              table,
              eventType: payload.eventType,
              newRow: payload.new || null,
              oldRow: payload.old || null
            });
          }
        }
      );
    });

    channel.subscribe((status) => {
      if (typeof onStatus === 'function') {
        onStatus(status);
      }
    });

    return () => {
      try {
        supabase.removeChannel(channel);
      } catch (_) {}
    };
  } catch (err) {
    console.warn('Admin realtime subscription unavailable:', err?.message || err);
    return () => {};
  }
}

/* ============================================================== */
/* 7. LEGACY / COMPATIBILITY ALIASES                              */
/* ============================================================== */

export async function fetchDriversFromSupabase() {
  try {
    const { data, error } = await supabase.from('drivers').select('*').order('name');
    if (!error && data && data.length > 0) return data;
  } catch (e) {}
  return fetchFleet();
}

export async function insertDriverToSupabase(driverRecord) {
  const cleanEmail = String(driverRecord.email || '').trim();
  const fleetPayload = {
    driver_id: driverRecord.driver_id || `DRV-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
    name: String(driverRecord.name || '').trim(),
    email: cleanEmail ? cleanEmail : null,
    phone: String(driverRecord.phone || '').trim(),
    role: driverRecord.role || 'Licensed Private Hire Driver',
    vehicle: driverRecord.vehicle || driverRecord.assigned_car || 'Unassigned',
    vehicle_category: driverRecord.vehicle_category || '4 Seater',
    plate: driverRecord.plate || 'JosRuralCars',
    rating: Number(driverRecord.rating || 5.0),
    trips_completed: parseInt(driverRecord.trips_completed ?? driverRecord.rides ?? 0, 10) || 0,
    status: driverRecord.status || 'Available',
    mot_expires: driverRecord.mot_expires || driverRecord.badgeExpiry || '',
    pho_badge: driverRecord.pho_badge || driverRecord.badge || '',
    badge_authority: driverRecord.badge_authority || driverRecord.badgeAuthority || '',
    licence_no: driverRecord.licence_no || driverRecord.licenceNo || '',
    licence_expiry: driverRecord.licence_expiry || driverRecord.licenceExpiry || '',
    address: driverRecord.address || '',
    photo_url: driverRecord.photo_url || driverRecord.photo || null,
    docs: driverRecord.docs || null,
    lat: Number(driverRecord.lat ?? 52.0858),
    lng: Number(driverRecord.lng ?? -0.2646)
  };
  return insertFleetMember(fleetPayload);
}

export async function fetchVehiclesFromSupabase() {
  return fetchVehicles();
}

export async function insertVehicleToSupabase(vehicleRecord) {
  return insertVehicle(vehicleRecord);
}

/* ============================================================== */
/* 8. DRIVER LIVE LOCATION & TRACKING CRUD                        */
/* ============================================================== */

export async function upsertDriverLocationToSupabase(locationRecord) {
  try {
    const payload = {
      driver_id: String(locationRecord.driverId || locationRecord.driver_id || ''),
      trip_id: String(locationRecord.tripId || locationRecord.trip_id || '').replace('#', ''),
      latitude: parseFloat(locationRecord.latitude),
      longitude: parseFloat(locationRecord.longitude),
      accuracy: locationRecord.accuracy != null ? parseFloat(locationRecord.accuracy) : null,
      heading: locationRecord.heading != null ? parseFloat(locationRecord.heading) : null,
      speed: locationRecord.speed != null ? parseFloat(locationRecord.speed) : null,
      tracking_status: locationRecord.trackingStatus || locationRecord.tracking_status || 'live',
      timestamp: locationRecord.timestamp || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('driver_locations')
      .upsert([payload], { onConflict: 'trip_id' })
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function fetchDriverLocationFromSupabase(tripId) {
  try {
    const cleanTripId = String(tripId).replace('#', '');
    const { data, error } = await supabase
      .from('driver_locations')
      .select('*')
      .eq('trip_id', cleanTripId)
      .limit(1)
      .single();

    if (error) return null;
    return data;
  } catch (err) {
    return null;
  }
}

export async function fetchAllActiveDriverLocationsFromSupabase() {
  try {
    const { data, error } = await supabase
      .from('driver_locations')
      .select('*')
      .in('tracking_status', ['live', 'paused'])
      .order('updated_at', { ascending: false });

    if (error) return null;
    return data;
  } catch (err) {
    return null;
  }
}

export function subscribeToTripLocationRealtime(tripId, onUpdate) {
  try {
    const cleanTripId = String(tripId).replace('#', '');
    const channel = supabase
      .channel(`tracking_${cleanTripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'driver_locations',
          filter: `trip_id=eq.${cleanTripId}`
        },
        (payload) => {
          if (onUpdate && payload.new) {
            onUpdate(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  } catch (err) {
    return () => {};
  }
}

/* ============================================================== */
/* 8. GOOGLE OAUTH & SUPABASE AUTH INTEGRATION                    */
/* ============================================================== */

/**
 * Check if Google OAuth provider is actively enabled in Supabase project dashboard
 */
export async function isGoogleOAuthEnabledOnSupabase() {
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    const settingsUrl = `${supabaseUrl}/auth/v1/settings`;
    const res = await fetch(settingsUrl, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Origin': origin
      }
    });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.external?.google);
  } catch (err) {
    console.warn('Could not inspect Supabase auth settings:', err);
    return false;
  }
}

/**
 * Sign in using Google OAuth via Supabase
 */
export async function signInWithGoogleOAuth(redirectPath = '') {
  try {
    const isEnabled = await isGoogleOAuthEnabledOnSupabase();
    if (!isEnabled) {
      console.warn('Google provider is not enabled in Supabase project dashboard. Fallback to interactive Google sign-in.');
      return {
        success: false,
        providerNotEnabled: true,
        error: 'Unsupported provider: provider is not enabled'
      };
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
    // OAuth 2.0 RFC 6749 requires redirect_uri to have no fragment '#'
    const cleanPath = (redirectPath || '').split('#')[0].split('?')[0];
    const path = cleanPath ? (cleanPath.startsWith('/') ? cleanPath : '/' + cleanPath) : currentPath;
    const redirectUrl = origin + (path || '/');

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account'
        }
      }
    });

    if (error) {
      console.warn('Supabase Google OAuth warning:', error.message);
      return { success: false, error: error.message };
    }
    return { success: true, data };
  } catch (err) {
    console.warn('Supabase Google OAuth exception:', err);
    return { success: false, error: err.message };
  }
}

/**
 * Get active Supabase session
 */
export async function getSupabaseAuthSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return data.session;
  } catch (err) {
    return null;
  }
}

/**
 * Sign out from Supabase Auth
 */
export async function signOutSupabaseAuth() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.warn('Supabase sign-out error:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * Listen for Supabase Auth state changes
 */
export function onSupabaseAuthStateChange(callback) {
  try {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (callback) callback(event, session);
    });
    return subscription;
  } catch (err) {
    return null;
  }
}

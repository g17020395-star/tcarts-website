import { createClient } from '@supabase/supabase-js';

// ── Supabase Credentials ─────────────────────────────
const SUPABASE_URL = 'https://eokhqskieycjqiuyybxm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVva2hxc2tpZXljanFpdXl5YnhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQxNTE5NjQsImV4cCI6MjA4OTcyNzk2NH0._v6ZAX7fSZwg28deN5Dd0RaCFBMjmjijqt7qxsDYogE';

let supabase = null;
let isConfigured = false;

try {
  if (SUPABASE_URL && SUPABASE_URL.startsWith('http')) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    isConfigured = true;
    console.log('✅ Supabase connected');
  }
} catch (e) {
  console.warn('⚠️ Supabase not configured:', e.message);
}

export { supabase, isConfigured };

// ══════════════════════════════════════════════════════
//  ENQUIRIES / ORDERS (Simple form: name, phone, product, message)
// ══════════════════════════════════════════════════════

// Submit enquiry from the booking/contact form
export async function submitEnquiry(enquiry) {
  if (!isConfigured) {
    console.error('Supabase not configured');
    return { data: null, error: 'Not configured' };
  }
  const { data, error } = await supabase
    .from('enquiries')
    .insert([{
      name: enquiry.name,
      phone: enquiry.phone,
      product: enquiry.product || '',
      message: enquiry.message || '',
    }])
    .select();
  if (error) console.error('❌ Error submitting enquiry:', error);
  else console.log('✅ Enquiry submitted:', data);
  return { data, error };
}

// Fetch all enquiries (admin panel)
export async function getEnquiries() {
  if (!isConfigured) return [];
  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) console.error('❌ Error fetching enquiries:', error);
  return data || [];
}

// Delete an enquiry
export async function deleteEnquiry(id) {
  if (!isConfigured) return { error: 'Not configured' };
  const { error } = await supabase.from('enquiries').delete().eq('id', id);
  if (error) console.error('❌ Error deleting enquiry:', error);
  return { error };
}

// ── Realtime subscription for new enquiries ──────────
export function subscribeToEnquiries(callback) {
  if (!isConfigured) return null;
  const channel = supabase
    .channel('enquiries-realtime')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'enquiries' },
      (payload) => {
        console.log('🔔 New enquiry received:', payload.new);
        callback(payload.new);
      }
    )
    .subscribe((status) => {
      console.log('Realtime status:', status);
    });
  return channel;
}

// ══════════════════════════════════════════════════════
//  ORDERS (Full booking system)
// ══════════════════════════════════════════════════════

export async function createOrder(order) {
  if (!isConfigured) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase.from('orders').insert([order]).select();
  if (error) console.error('❌ Error creating order:', error);
  return { data, error };
}

export async function getOrders() {
  if (!isConfigured) return [];
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) console.error('❌ Error fetching orders:', error);
  return data || [];
}

export async function getOrder(id) {
  if (!isConfigured) return null;
  const { data, error } = await supabase.from('orders').select('*').eq('id', id).single();
  if (error) console.error('Error fetching order:', error);
  return data;
}

export async function updateOrder(id, updates) {
  if (!isConfigured) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase.from('orders').update(updates).eq('id', id).select();
  if (error) console.error('Error updating order:', error);
  return { data, error };
}

// ── Realtime subscription for new orders ─────────────
export function subscribeToOrders(callback) {
  if (!isConfigured) return null;
  const channel = supabase
    .channel('orders-realtime')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'orders' },
      (payload) => {
        console.log('🔔 New order received:', payload.new);
        callback(payload.new);
      }
    )
    .subscribe();
  return channel;
}

// ══════════════════════════════════════════════════════
//  PRODUCTS
// ══════════════════════════════════════════════════════

export async function getProducts(category = null) {
  if (!isConfigured) return [];
  let query = supabase.from('products').select('*').order('created_at', { ascending: false });
  if (category) query = query.eq('category', category);
  const { data, error } = await query;
  if (error) console.error('Error fetching products:', error);
  return data || [];
}

export async function getProduct(id) {
  if (!isConfigured) return null;
  const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
  if (error) console.error('Error fetching product:', error);
  return data;
}

export async function addProduct(product) {
  if (!isConfigured) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase.from('products').insert([product]).select();
  if (error) console.error('Error adding product:', error);
  return { data, error };
}

export async function updateProduct(id, updates) {
  if (!isConfigured) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase.from('products').update(updates).eq('id', id).select();
  if (error) console.error('Error updating product:', error);
  return { data, error };
}

export async function deleteProduct(id) {
  if (!isConfigured) return { error: 'Not configured' };
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) console.error('Error deleting product:', error);
  return { error };
}

// ══════════════════════════════════════════════════════
//  FEEDBACK
// ══════════════════════════════════════════════════════

export async function submitFeedback(fb) {
  if (!isConfigured) return { data: null, error: 'Not configured' };
  const { data, error } = await supabase.from('feedback').insert([fb]).select();
  if (error) console.error('Error submitting feedback:', error);
  return { data, error };
}

export async function getFeedback() {
  if (!isConfigured) return [];
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) console.error('Error fetching feedback:', error);
  return data || [];
}

// ══════════════════════════════════════════════════════
//  STATS
// ══════════════════════════════════════════════════════

export async function getStats() {
  const [orders, enquiries] = await Promise.all([getOrders(), getEnquiries()]);
  const totalOrders = orders.length;
  const totalEnquiries = enquiries.length;
  const revenue = orders.reduce((sum, o) => sum + Number(o.paid_amount || 0), 0);
  const pending = orders.filter(o => o.order_status === 'pending').length;
  return { totalOrders, totalEnquiries, revenue, pending, orders, enquiries };
}

// ══════════════════════════════════════════════════════
//  FILE UPLOAD
// ══════════════════════════════════════════════════════

export async function uploadFile(bucket, filePath, file) {
  if (!isConfigured) return null;
  const { data, error } = await supabase.storage.from(bucket).upload(filePath, file);
  if (error) console.error('Upload error:', error);
  if (data) {
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return urlData.publicUrl;
  }
  return null;
}

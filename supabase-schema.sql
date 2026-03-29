-- ============================================
-- TC Arts – Supabase Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- ══════════════════════════════════════════════
-- 1. ENQUIRIES TABLE (name, phone, product, message)
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS enquiries (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  product TEXT DEFAULT '',
  message TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ══════════════════════════════════════════════
-- 2. PRODUCTS TABLE
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC NOT NULL,
  image_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ══════════════════════════════════════════════
-- 3. ORDERS TABLE (full booking system)
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  product TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  total_price NUMERIC NOT NULL DEFAULT 0,
  paid_amount NUMERIC DEFAULT 0,
  remaining_amount NUMERIC DEFAULT 0,
  payment_type TEXT DEFAULT 'full',
  payment_status TEXT DEFAULT 'pending',
  order_status TEXT DEFAULT 'pending',
  cancel_status BOOLEAN DEFAULT false,
  refund_amount NUMERIC DEFAULT 0,
  file_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ══════════════════════════════════════════════
-- 4. FEEDBACK TABLE
-- ══════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  review TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ══════════════════════════════════════════════
-- 5. ENABLE RLS + ALLOW ALL OPERATIONS (anon key)
-- ══════════════════════════════════════════════

-- Enable RLS on all tables
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- ENQUIRIES: Anyone can insert (submit form), anyone can read (admin uses anon key)
CREATE POLICY "Allow public insert on enquiries" ON enquiries
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public select on enquiries" ON enquiries
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public delete on enquiries" ON enquiries
  FOR DELETE TO anon USING (true);

-- PRODUCTS: Anyone can read, anyone can insert/update/delete (admin uses anon key)
CREATE POLICY "Allow public read on products" ON products
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public insert on products" ON products
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public update on products" ON products
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow public delete on products" ON products
  FOR DELETE TO anon USING (true);

-- ORDERS: Anyone can insert, anyone can read/update (admin uses anon key)
CREATE POLICY "Allow public insert on orders" ON orders
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public select on orders" ON orders
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public update on orders" ON orders
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- FEEDBACK: Anyone can insert, anyone can read
CREATE POLICY "Allow public insert on feedback" ON feedback
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public select on feedback" ON feedback
  FOR SELECT TO anon USING (true);

-- ══════════════════════════════════════════════
-- 6. ENABLE REALTIME for enquiries and orders
-- ══════════════════════════════════════════════

-- Enable realtime replication on the tables
ALTER PUBLICATION supabase_realtime ADD TABLE enquiries;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

-- ══════════════════════════════════════════════
-- 7. SAMPLE PRODUCTS (optional, run once)
-- ══════════════════════════════════════════════
-- INSERT INTO products (name, category, price, image_url, description) VALUES
--   ('Flex Banner 3x4', 'flex_banner', 450, 'https://images.unsplash.com/photo-1588420343618-6141b3784bce?w=400', 'High quality flex banner printing'),
--   ('Classic Photo Frame 8x10', 'photo_frame', 350, 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', 'Elegant classic photo frame'),
--   ('LED Board Small', 'led_board', 2500, 'https://images.unsplash.com/photo-1563305145-6c0b82df6587?w=400', 'Compact LED display board'),
--   ('Social Media Post Design', 'social_media', 199, 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400', 'Professional social media design'),
--   ('Instagram Reel Editing', 'video_editing', 499, 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400', 'Trending reel editing');

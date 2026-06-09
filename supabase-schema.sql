-- ============================================
-- CNM's Bread and Meat — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Menu items table
CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT,
  price TEXT,
  "imageUrl" TEXT,
  description TEXT
);

-- Cafe settings table
CREATE TABLE IF NOT EXISTS cafe_settings (
  id TEXT PRIMARY KEY DEFAULT 'main',
  address TEXT,
  phone TEXT,
  hours TEXT
);

-- Enable real-time for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE menu_items;
ALTER PUBLICATION supabase_realtime ADD TABLE cafe_settings;

-- Allow public read access (anon key)
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafe_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read on menu_items" ON menu_items
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on menu_items" ON menu_items
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on menu_items" ON menu_items
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete on menu_items" ON menu_items
  FOR DELETE USING (true);

CREATE POLICY "Allow public read on cafe_settings" ON cafe_settings
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert on cafe_settings" ON cafe_settings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update on cafe_settings" ON cafe_settings
  FOR UPDATE USING (true);

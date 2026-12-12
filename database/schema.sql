-- ============================================================
-- MCP Mall — Database Schema (MySQL 8+)
-- Run with: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS mcp_mall CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mcp_mall;

-- ---------------------------------------------------------------
-- Categories (Food, Fashion, Electronics, Beauty, Entertainment...)
-- ---------------------------------------------------------------
CREATE TABLE categories (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL UNIQUE,
  slug          VARCHAR(100) NOT NULL UNIQUE,
  icon          VARCHAR(50)  DEFAULT NULL, -- optional icon key for UI
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------
-- Tenants (stores / restaurants inside the mall)
-- ---------------------------------------------------------------
CREATE TABLE tenants (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  slug           VARCHAR(150) NOT NULL UNIQUE,
  category_id    INT NOT NULL,
  logo_url       VARCHAR(255) DEFAULT NULL,
  cover_url      VARCHAR(255) DEFAULT NULL,
  description    TEXT,
  floor          VARCHAR(50)  DEFAULT NULL,      -- e.g. "Ground Floor", "2F"
  unit_number    VARCHAR(50)  DEFAULT NULL,      -- e.g. "G-12"
  opening_hours  VARCHAR(150) DEFAULT NULL,      -- e.g. "10:00 - 22:00 Daily"
  phone          VARCHAR(50)  DEFAULT NULL,
  is_featured    BOOLEAN DEFAULT FALSE,
  rating         DECIMAL(2,1) DEFAULT 4.5,       -- static rating 0.0 - 5.0
  status         ENUM('active','inactive') DEFAULT 'active',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_tenant_category (category_id),
  FULLTEXT INDEX idx_tenant_search (name, description)
);

-- ---------------------------------------------------------------
-- Promotions (linked to a tenant, or mall-wide if tenant_id is NULL)
-- ---------------------------------------------------------------
CREATE TABLE promotions (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  tenant_id    INT DEFAULT NULL,
  title        VARCHAR(150) NOT NULL,
  description  TEXT,
  discount     VARCHAR(50) DEFAULT NULL,   -- e.g. "20% OFF", "Buy 1 Get 1"
  banner_url   VARCHAR(255) DEFAULT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
  INDEX idx_promo_tenant (tenant_id)
);

-- ---------------------------------------------------------------
-- Events (mall-wide events, e.g. concerts, sales, exhibitions)
-- ---------------------------------------------------------------
CREATE TABLE events (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  slug         VARCHAR(150) NOT NULL UNIQUE,
  description  TEXT,
  banner_url   VARCHAR(255) DEFAULT NULL,
  location     VARCHAR(150) DEFAULT NULL,   -- e.g. "Center Court, Ground Floor"
  start_date   DATETIME NOT NULL,
  end_date     DATETIME NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------
-- Admin users (simple CMS auth)
-- ---------------------------------------------------------------
CREATE TABLE admin_users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('super_admin','editor') DEFAULT 'editor',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------
-- Admin login history (tracks who last logged in)
-- ---------------------------------------------------------------
CREATE TABLE admin_login_history (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  admin_id     INT NOT NULL,
  admin_name   VARCHAR(100) NOT NULL,
  admin_email  VARCHAR(150) NOT NULL,
  admin_role   VARCHAR(50) NOT NULL,
  ip_address   VARCHAR(64) DEFAULT NULL,
  user_agent   VARCHAR(255) DEFAULT NULL,
  logged_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE,
  INDEX idx_login_history_logged_in_at (logged_in_at)
);

-- ---------------------------------------------------------------
-- Contact form submissions
-- ---------------------------------------------------------------
CREATE TABLE contact_messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  phone       VARCHAR(50)  DEFAULT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------
INSERT INTO categories (name, slug, icon) VALUES
 ('Food & Beverage', 'food', 'utensils'),
 ('Fashion', 'fashion', 'shirt'),
 ('Electronics', 'electronics', 'cpu'),
 ('Beauty & Health', 'beauty', 'sparkles'),
 ('Entertainment', 'entertainment', 'ticket'),
 ('Groceries', 'groceries', 'shopping-cart');

INSERT INTO tenants (name, slug, category_id, logo_url, cover_url, description, floor, unit_number, opening_hours, phone, is_featured, rating) VALUES
 ('Sakura Ramen House', 'sakura-ramen-house', 1, '/uploads/logos/sakura.png', '/uploads/covers/sakura-cover.jpg', 'Authentic Japanese ramen and donburi bowls made fresh daily.', 'Ground Floor', 'G-14', '10:00 - 22:00 Daily', '+62 812-0000-0001', TRUE, 4.7),
 ('Nova Fashion', 'nova-fashion', 2, '/uploads/logos/nova.png', '/uploads/covers/nova-cover.jpg', 'Contemporary streetwear and everyday essentials for men and women.', '1st Floor', '1-08', '10:00 - 21:00 Daily', '+62 812-0000-0002', TRUE, 4.4),
 ('ByteHub Electronics', 'bytehub-electronics', 3, '/uploads/logos/bytehub.png', '/uploads/covers/bytehub-cover.jpg', 'The latest gadgets, laptops, and smart home devices.', '2nd Floor', '2-01', '10:00 - 21:00 Daily', '+62 812-0000-0003', TRUE, 4.6),
 ('Glow Beauty Bar', 'glow-beauty-bar', 4, '/uploads/logos/glow.png', '/uploads/covers/glow-cover.jpg', 'Skincare, cosmetics, and quick beauty treatments.', '1st Floor', '1-22', '10:00 - 21:00 Daily', '+62 812-0000-0004', FALSE, 4.3),
 ('CineStar Cinemas', 'cinestar-cinemas', 5, '/uploads/logos/cinestar.png', '/uploads/covers/cinestar-cover.jpg', 'Premium movie experience with Dolby Atmos sound.', '3rd Floor', '3-01', '10:00 - 23:30 Daily', '+62 812-0000-0005', TRUE, 4.8),
 ('Fresh Mart', 'fresh-mart', 6, '/uploads/logos/freshmart.png', '/uploads/covers/freshmart-cover.jpg', 'Daily groceries, fresh produce, and household needs.', 'Ground Floor', 'G-01', '08:00 - 22:00 Daily', '+62 812-0000-0006', FALSE, 4.2);

INSERT INTO promotions (tenant_id, title, description, discount, start_date, end_date) VALUES
 (1, 'Ramen Weekday Special', 'Get a free side dish with any ramen bowl, Monday to Friday.', '20% OFF', '2026-07-01', '2026-07-31'),
 (2, 'Mid-Year Wardrobe Refresh', 'Storewide discount on the new summer collection.', '30% OFF', '2026-07-01', '2026-07-20'),
 (3, 'Gadget Upgrade Days', 'Trade in your old phone for extra discount on new devices.', 'Up to 15% OFF', '2026-07-05', '2026-07-15');

INSERT INTO events (title, slug, description, location, start_date, end_date) VALUES
 ('MCP Mall Anniversary Fair', 'anniversary-fair', 'A week-long celebration with live music, tenant discounts, and prize draws.', 'Center Court, Ground Floor', '2026-07-15 10:00:00', '2026-07-22 21:00:00'),
 ('Kids Art Workshop', 'kids-art-workshop', 'A free weekend art class for children aged 5-12, materials provided.', 'Community Hall, 2nd Floor', '2026-07-11 13:00:00', '2026-07-11 16:00:00');

-- Default admin account.
-- IMPORTANT: the password_hash placeholder below must be replaced before use.
-- After running `npm install` in /backend, generate a real hash with:
--   node scripts/hash-password.js "YourChosenPassword"
-- then paste the printed hash in place of REPLACE_WITH_GENERATED_HASH.
INSERT INTO admin_users (name, email, password_hash, role) VALUES
 ('Mall Admin', 'admin@mcpmall.com', 'REPLACE_WITH_GENERATED_HASH', 'super_admin');

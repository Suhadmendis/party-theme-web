-- Database schema for the party-theme-web backend (MySQL 5.7+ / MariaDB 10.3+).
--
-- Written on 2027-01-01 from what the code in server/ reads and writes. It
-- has not been compared with the live database yet, so use it to build a
-- local copy, not to change the live one. Column sizes are best guesses.
--
-- Local setup:
--   mysql -u root -e "CREATE DATABASE party_theme_db CHARACTER SET utf8mb4"
--   mysql -u root party_theme_db < database/schema.sql
--   then copy server/config.local.example.php to server/config.local.php

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS company (
  id                      INT PRIMARY KEY,
  company_name            VARCHAR(255),
  tagline                 VARCHAR(255),
  description             TEXT,
  about_text              TEXT,
  address_line1           VARCHAR(255),
  address_line2           VARCHAR(255),
  city                    VARCHAR(100),
  state                   VARCHAR(100),
  postal_code             VARCHAR(20),
  country                 VARCHAR(2),
  phone                   VARCHAR(50),
  email                   VARCHAR(254),
  website                 VARCHAR(255),
  service_area            VARCHAR(255),
  logo_url                VARCHAR(255),
  latest_quotation_number INT NOT NULL DEFAULT 0   -- internal, never sent to the browser
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sellers (
  id             CHAR(36) PRIMARY KEY,
  name           VARCHAR(255),
  username       VARCHAR(100),
  email          VARCHAR(254) NOT NULL UNIQUE,
  password_hash  VARCHAR(255),                      -- password_hash() output
  role           VARCHAR(50) NOT NULL DEFAULT 'seller',
  status         VARCHAR(20) NOT NULL DEFAULT 'active', -- 'active' or anything else = blocked
  last_login_at  DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- token holds the SHA-256 hash of the login token, never the token itself.
CREATE TABLE IF NOT EXISTS seller_tokens (
  token       CHAR(64) PRIMARY KEY,
  seller_id   CHAR(36) NOT NULL,
  expires_at  DATETIME NOT NULL,
  KEY idx_seller_tokens_expires (expires_at),
  CONSTRAINT fk_tokens_seller FOREIGN KEY (seller_id) REFERENCES sellers (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS quotations (
  id              CHAR(36) PRIMARY KEY,
  seller_id       CHAR(36) NOT NULL,
  reference       VARCHAR(20) NOT NULL UNIQUE,      -- QT-00000001
  customer_name   VARCHAR(255),
  customer_email  VARCHAR(254),
  item_count      INT NOT NULL DEFAULT 0,
  subtotal        DECIMAL(12,2) NOT NULL DEFAULT 0,
  grand_total     DECIMAL(12,2) NOT NULL DEFAULT 0,
  status          VARCHAR(20) NOT NULL DEFAULT 'saved',
  cloned_from     VARCHAR(20),
  last_sent_at    DATETIME NULL,
  last_sent_to    VARCHAR(254),
  created_at      DATETIME NOT NULL,
  updated_at      DATETIME NOT NULL,
  KEY idx_quotations_seller_created (seller_id, created_at),
  CONSTRAINT fk_quotations_seller FOREIGN KEY (seller_id) REFERENCES sellers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS quotation_items (
  id                  CHAR(36) PRIMARY KEY,
  quotation_id        CHAR(36) NOT NULL,
  asset_id            VARCHAR(64),                  -- Cloudinary asset id, NULL for manual items
  item_name           VARCHAR(255) NOT NULL,
  original_item_name  VARCHAR(255),
  quantity            DECIMAL(10,2) NOT NULL,
  unit_price          DECIMAL(12,2) NOT NULL,
  subtotal            DECIMAL(12,2) NOT NULL,
  sort_order          INT NOT NULL DEFAULT 0,
  created_at          DATETIME NOT NULL,
  KEY idx_items_quotation (quotation_id, sort_order),
  CONSTRAINT fk_items_quotation FOREIGN KEY (quotation_id) REFERENCES quotations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS quotation_emails (
  id             CHAR(36) PRIMARY KEY,
  quotation_id   CHAR(36) NOT NULL,
  sent_to        VARCHAR(254) NOT NULL,
  status         VARCHAR(20) NOT NULL,              -- 'sent' or 'failed'
  error_message  TEXT,
  sent_at        DATETIME NOT NULL,
  KEY idx_emails_quotation (quotation_id, sent_at),
  CONSTRAINT fk_emails_quotation FOREIGN KEY (quotation_id) REFERENCES quotations (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One company row is required (quotation numbers are counted on it).
INSERT IGNORE INTO company (id, company_name, state, country, latest_quotation_number)
VALUES (1, 'Chasing Dreams Events', 'NY', 'US', 0);

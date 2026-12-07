-- Exotica Agonda — MySQL schema (Hostinger)
-- Import once via hPanel → Databases → phpMyAdmin → Import.

SET NAMES utf8mb4;
SET time_zone = '+05:30';

CREATE TABLE IF NOT EXISTS rooms (
  id    INT UNSIGNED NOT NULL PRIMARY KEY,
  name  VARCHAR(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Room ids must match src/lib/rooms.js. Rates, number of rooms and max guests
-- are set in api/config.php ('rooms').
INSERT IGNORE INTO rooms (id, name) VALUES
  (1, 'Deluxe Garden & Pool View Room'),
  (2, 'Superior King Room with Pool View');

CREATE TABLE IF NOT EXISTS users (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(120) NOT NULL,
  email          VARCHAR(190) NOT NULL UNIQUE,
  phone          VARCHAR(30)  NULL,
  password_hash  VARCHAR(255) NOT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reference            VARCHAR(20)  NOT NULL UNIQUE,
  user_id              INT UNSIGNED NULL,
  room_id              INT UNSIGNED NOT NULL,
  check_in             DATE NOT NULL,
  check_out            DATE NOT NULL,
  nights               INT UNSIGNED NOT NULL,
  adults               INT UNSIGNED NOT NULL DEFAULT 1,
  children             INT UNSIGNED NOT NULL DEFAULT 0,
  guest_name           VARCHAR(120) NOT NULL,
  guest_email          VARCHAR(190) NOT NULL,
  guest_phone          VARCHAR(30)  NOT NULL,
  special_requests     TEXT NULL,
  rate_per_night       DECIMAL(10,2) NOT NULL,
  subtotal             DECIMAL(10,2) NOT NULL,
  tax                  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total                DECIMAL(10,2) NOT NULL,
  currency             CHAR(3) NOT NULL DEFAULT 'INR',
  status               ENUM('pending','confirmed','cancelled','expired','conflict') NOT NULL DEFAULT 'pending',
  payment_status       ENUM('unpaid','paid','refunded','failed') NOT NULL DEFAULT 'unpaid',
  razorpay_order_id    VARCHAR(64) NULL UNIQUE,
  razorpay_payment_id  VARCHAR(64) NULL,
  hold_expires_at      DATETIME NULL,
  paid_at              DATETIME NULL,
  note                 TEXT NULL,
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_room_dates (room_id, check_in, check_out),
  KEY idx_status (status),
  KEY idx_user (user_id),
  KEY idx_email (guest_email),
  CONSTRAINT fk_booking_room FOREIGN KEY (room_id) REFERENCES rooms(id),
  CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(190) NOT NULL,
  phone       VARCHAR(30)  NULL,
  subject     VARCHAR(200) NULL,
  message     TEXT NOT NULL,
  is_read     TINYINT(1) NOT NULL DEFAULT 0,
  ip          VARCHAR(45) NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  scope       VARCHAR(20)  NOT NULL,
  identifier  VARCHAR(190) NOT NULL,
  ip          VARCHAR(45)  NOT NULL,
  created_at  DATETIME NOT NULL,
  KEY idx_lookup (scope, identifier, created_at),
  KEY idx_ip (scope, ip, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

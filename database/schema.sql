CREATE DATABASE IF NOT EXISTS foodshare;
USE foodshare;

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('donor', 'ngo', 'admin') NOT NULL DEFAULT 'donor',
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ngos (
  ngo_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  organization_name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  contact_person VARCHAR(100) NOT NULL,
  verification_status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE donations (
  donation_id INT AUTO_INCREMENT PRIMARY KEY,
  donor_id INT NOT NULL,
  food_name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  quantity VARCHAR(80) NOT NULL,
  pickup_location VARCHAR(255) NOT NULL,
  available_until DATETIME NOT NULL,
  status ENUM('available', 'reserved', 'completed', 'removed') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE donation_requests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  donation_id INT NOT NULL,
  ngo_id INT NOT NULL,
  request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  message TEXT,
  request_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  UNIQUE KEY unique_donation_ngo (donation_id, ngo_id),
  FOREIGN KEY (donation_id) REFERENCES donations(donation_id) ON DELETE CASCADE,
  FOREIGN KEY (ngo_id) REFERENCES ngos(ngo_id) ON DELETE CASCADE
);

CREATE TABLE pickup_records (
  pickup_id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL UNIQUE,
  pickup_time DATETIME NULL,
  pickup_status ENUM('pending', 'approved', 'ready_for_pickup', 'picked_up', 'completed') NOT NULL DEFAULT 'pending',
  confirmation_note TEXT,
  FOREIGN KEY (request_id) REFERENCES donation_requests(request_id) ON DELETE CASCADE
);

CREATE TABLE admin_logs (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  action VARCHAR(120) NOT NULL,
  action_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  details TEXT,
  FOREIGN KEY (admin_id) REFERENCES users(user_id) ON DELETE CASCADE
);
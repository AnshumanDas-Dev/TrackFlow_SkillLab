-- TrackFlow - Logistics Shipment and Delivery Tracking System
-- MySQL 8.0+ Database Schema
-- Exactly 5 primary persistent business entities:
--   1. customers
--   2. drivers
--   3. hubs
--   4. shipments
--   5. tracking_events

CREATE DATABASE IF NOT EXISTS trackflow_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE trackflow_db;

-- 1. Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(25) NOT NULL,
    company_name VARCHAR(150),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Drivers Table
CREATE TABLE IF NOT EXISTS drivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(25) NOT NULL UNIQUE,
    license_number VARCHAR(50) NOT NULL UNIQUE,
    vehicle_type VARCHAR(60) NOT NULL,
    vehicle_plate VARCHAR(30) NOT NULL UNIQUE,
    status ENUM('AVAILABLE', 'ON_ROUTE', 'OFF_DUTY') NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Hubs Table
CREATE TABLE IF NOT EXISTS hubs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hub_code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    city VARCHAR(80) NOT NULL,
    address VARCHAR(255) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    manager_name VARCHAR(120) NOT NULL,
    contact_phone VARCHAR(25) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Shipments Table
CREATE TABLE IF NOT EXISTS shipments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tracking_number VARCHAR(40) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    driver_id BIGINT NULL,
    origin_hub_id BIGINT NOT NULL,
    destination_hub_id BIGINT NOT NULL,
    recipient_name VARCHAR(120) NOT NULL,
    recipient_phone VARCHAR(25) NOT NULL,
    delivery_address VARCHAR(255) NOT NULL,
    weight_kg DECIMAL(10, 2) NOT NULL CHECK (weight_kg > 0),
    priority ENUM('STANDARD', 'EXPRESS', 'CRITICAL') NOT NULL DEFAULT 'STANDARD',
    status ENUM('CREATED', 'IN_TRANSIT', 'AT_HUB', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED', 'CANCELLED') NOT NULL DEFAULT 'CREATED',
    estimated_delivery_date DATE NOT NULL,
    actual_delivery_date DATETIME NULL,
    notes VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_shipment_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
    CONSTRAINT fk_shipment_origin_hub FOREIGN KEY (origin_hub_id) REFERENCES hubs(id) ON DELETE RESTRICT,
    CONSTRAINT fk_shipment_dest_hub FOREIGN KEY (destination_hub_id) REFERENCES hubs(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Tracking Events Table
CREATE TABLE IF NOT EXISTS tracking_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shipment_id BIGINT NOT NULL,
    hub_id BIGINT NULL,
    status ENUM('CREATED', 'IN_TRANSIT', 'AT_HUB', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED', 'CANCELLED') NOT NULL,
    location VARCHAR(150) NOT NULL,
    remarks VARCHAR(500),
    event_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_shipment FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    CONSTRAINT fk_event_hub FOREIGN KEY (hub_id) REFERENCES hubs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Helpful Indexes for Search & Filtering
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_priority ON shipments(priority);
CREATE INDEX idx_shipments_est_date ON shipments(estimated_delivery_date);
CREATE INDEX idx_tracking_events_shipment ON tracking_events(shipment_id, event_time DESC);

-- TenderEase Database Schema
-- Run this entire script in phpMyAdmin SQL tab

-- First, make sure the database exists
CREATE DATABASE IF NOT EXISTS tender_ease CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE tender_ease;

-- Documents table
CREATE TABLE IF NOT EXISTS `documents` (
    `id` VARCHAR(36) PRIMARY KEY,
    `user_id` VARCHAR(255),
    `filename` VARCHAR(500),
    `document_type` VARCHAR(100),
    `file_key` VARCHAR(500),
    `file_size` BIGINT,
    `status` VARCHAR(50) DEFAULT 'uploaded',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (`user_id`),
    INDEX idx_status (`status`),
    INDEX idx_created_at (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Document analyses table
CREATE TABLE IF NOT EXISTS `document_analyses` (
    `id` VARCHAR(36) PRIMARY KEY,
    `document_id` VARCHAR(36),
    `user_id` VARCHAR(255),
    `extracted_data` JSON,
    `key_points` JSON,
    `summary` TEXT,
    `compliance_score` INT DEFAULT 0,
    `ai_model` VARCHAR(100),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    INDEX idx_document_id (`document_id`),
    INDEX idx_user_id (`user_id`),
    INDEX idx_compliance_score (`compliance_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Evaluations table
CREATE TABLE IF NOT EXISTS `evaluations` (
    `id` VARCHAR(36) PRIMARY KEY,
    `document_id` VARCHAR(36),
    `evaluator_id` VARCHAR(255),
    `criteria` JSON,
    `scores` JSON,
    `overall_score` DOUBLE DEFAULT 0,
    `strengths` JSON,
    `weaknesses` JSON,
    `recommendations` TEXT,
    `ai_confidence` DOUBLE DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    INDEX idx_document_id (`document_id`),
    INDEX idx_evaluator_id (`evaluator_id`),
    INDEX idx_overall_score (`overall_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id` VARCHAR(36) PRIMARY KEY,
    `user_id` VARCHAR(255),
    `action_type` VARCHAR(100),
    `document_id` VARCHAR(36) NULL,
    `details` JSON,
    `ip_address` VARCHAR(45),
    `user_agent` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (`user_id`),
    INDEX idx_action_type (`action_type`),
    INDEX idx_created_at (`created_at`),
    INDEX idx_document_id (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(36) PRIMARY KEY,
    `email` VARCHAR(255) UNIQUE NOT NULL,
    `password_hash` VARCHAR(255),
    `full_name` VARCHAR(255),
    `role` VARCHAR(50) DEFAULT 'user',
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `last_login` TIMESTAMP NULL,
    INDEX idx_email (`email`),
    INDEX idx_role (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Grant permissions to scraper-dashboard user
GRANT ALL PRIVILEGES ON tender_ease.* TO 'scraper-dashboard'@'localhost';
FLUSH PRIVILEGES;

-- Verify tables were created
SHOW TABLES;

-- Show table structures
DESCRIBE documents;
DESCRIBE document_analyses;
DESCRIBE evaluations;
DESCRIBE audit_logs;
DESCRIBE users;

-- Verify user permissions
SHOW GRANTS FOR 'scraper-dashboard'@'localhost';

-- Show database info
SELECT 
    TABLE_NAME as 'Table',
    TABLE_ROWS as 'Rows',
    ROUND(((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024), 2) as 'Size (MB)'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'tender_ease'
ORDER BY TABLE_NAME;


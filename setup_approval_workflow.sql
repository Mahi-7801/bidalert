-- Add approval workflow columns to documents table
USE tender_ease;

-- Add approval_status column to documents table
ALTER TABLE `documents` 
ADD COLUMN IF NOT EXISTS `approval_status` VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, submitted_for_approval, approved, rejected',
ADD COLUMN IF NOT EXISTS `submitted_by` VARCHAR(255) NULL COMMENT 'Officer who submitted for approval',
ADD COLUMN IF NOT EXISTS `submitted_at` TIMESTAMP NULL COMMENT 'When submitted for admin approval',
ADD COLUMN IF NOT EXISTS `approved_by` VARCHAR(255) NULL COMMENT 'Admin who approved',
ADD COLUMN IF NOT EXISTS `approved_at` TIMESTAMP NULL COMMENT 'When approved by admin',
ADD COLUMN IF NOT EXISTS `rejection_reason` TEXT NULL COMMENT 'Reason if rejected';

-- Add approval_status column to audit_logs table
ALTER TABLE `audit_logs`
ADD COLUMN IF NOT EXISTS `approval_status` VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, submitted_for_approval, approved, rejected',
ADD COLUMN IF NOT EXISTS `submitted_by` VARCHAR(255) NULL COMMENT 'Officer who submitted',
ADD COLUMN IF NOT EXISTS `approved_by` VARCHAR(255) NULL COMMENT 'Admin who approved';

-- Create approvals table to track approval workflow
CREATE TABLE IF NOT EXISTS `approvals` (
    `id` VARCHAR(36) PRIMARY KEY,
    `document_id` VARCHAR(36),
    `audit_log_id` VARCHAR(36) NULL,
    `submitted_by` VARCHAR(255) NOT NULL COMMENT 'Officer user_id',
    `submitted_by_name` VARCHAR(255) NULL,
    `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `approval_status` VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, approved, rejected',
    `approved_by` VARCHAR(255) NULL COMMENT 'Admin user_id',
    `approved_by_name` VARCHAR(255) NULL,
    `approved_at` TIMESTAMP NULL,
    `rejection_reason` TEXT NULL,
    `user_email` VARCHAR(255) NULL COMMENT 'End user email for notification',
    `user_name` VARCHAR(255) NULL COMMENT 'End user name',
    `action_type` VARCHAR(100) NULL,
    `details` JSON NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    INDEX idx_submitted_by (`submitted_by`),
    INDEX idx_approved_by (`approved_by`),
    INDEX idx_approval_status (`approval_status`),
    INDEX idx_document_id (`document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Verify changes
SHOW COLUMNS FROM `documents` LIKE 'approval_status';
SHOW COLUMNS FROM `audit_logs` LIKE 'approval_status';
SHOW TABLES LIKE 'approvals';

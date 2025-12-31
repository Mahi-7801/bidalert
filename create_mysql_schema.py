"""
Create MySQL Database Schema for TenderEase
Creates all necessary tables in local MySQL database
"""

import pymysql

# MySQL Configuration
MYSQL_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': 'scraper-dashboard12@#!@#',
    'database': 'tender_ease',
    'charset': 'utf8mb4'
}

def create_tables():
    """Create all necessary tables"""
    conn = pymysql.connect(**MYSQL_CONFIG)
    cursor = conn.cursor()
    
    print("\n" + "="*60)
    print("🚀 Creating TenderEase Database Schema")
    print("="*60)
    
    # Documents table
    print("\n📄 Creating 'documents' table...")
    cursor.execute("""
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'documents' table")
    
    # Document analyses table
    print("\n📊 Creating 'document_analyses' table...")
    cursor.execute("""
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'document_analyses' table")
    
    # Evaluations table
    print("\n⭐ Creating 'evaluations' table...")
    cursor.execute("""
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
            `status` VARCHAR(50) DEFAULT 'Pending',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
            INDEX idx_document_id (`document_id`),
            INDEX idx_evaluator_id (`evaluator_id`),
            INDEX idx_overall_score (`overall_score`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'evaluations' table")
    
    # Audit logs table
    print("\n🔒 Creating 'audit_logs' table...")
    cursor.execute("""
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'audit_logs' table")
    
    # Users table (for authentication)
    print("\n👤 Creating 'users' table...")
    cursor.execute("""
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'users' table")
    
    # Tender drafts table
    print("\n📝 Creating 'tender_drafts' table...")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS `tender_drafts` (
            `id` VARCHAR(36) PRIMARY KEY,
            `user_id` VARCHAR(255),
            `project_title` VARCHAR(500),
            `tender_category` VARCHAR(100),
            `content` LONGTEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_user_id (`user_id`),
            INDEX idx_project_title (`project_title`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'tender_drafts' table")

    # Comparisons table
    print("\n⚖️ Creating 'comparisons' table...")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS `comparisons` (
            `id` VARCHAR(36) PRIMARY KEY,
            `user_id` VARCHAR(255),
            `title` VARCHAR(500),
            `vendors_data` JSON,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_user_id (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'comparisons' table")

    # Bid evaluation flows table
    print("\n🌊 Creating 'bid_evaluation_flows' table...")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS `bid_evaluation_flows` (
            `id` VARCHAR(36) PRIMARY KEY,
            `user_id` VARCHAR(255),
            `user_email` VARCHAR(255),
            `bidder_name` VARCHAR(255),
            `offer_details` JSON,
            `evaluation_score` DOUBLE DEFAULT 0,
            `approval_status` VARCHAR(50) DEFAULT 'Pending',
            `qualification_status` VARCHAR(50) DEFAULT 'Pending',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_user_id (`user_id`),
            INDEX idx_user_email (`user_email`),
            INDEX idx_approval_status (`approval_status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'bid_evaluation_flows' table")

    # Financial Bids table
    print("\n💰 Creating 'financial_bids' table...")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS `financial_bids` (
            `id` VARCHAR(36) PRIMARY KEY,
            `financial_eval_id` VARCHAR(36),
            `bidder_name` VARCHAR(255),
            `register_type` VARCHAR(100),
            `bid_id` VARCHAR(100),
            `tender_id` VARCHAR(100),
            `base_quote` DOUBLE DEFAULT 0,
            `gst_rate` DOUBLE DEFAULT 0,
            `tds_rate` DOUBLE DEFAULT 0,
            `cess_rate` DOUBLE DEFAULT 0,
            `net_value` DOUBLE DEFAULT 0,
            `rank` INT DEFAULT 0,
            `status` VARCHAR(50) DEFAULT 'Draft',
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_financial_eval_id (`financial_eval_id`),
            INDEX idx_bidder_name (`bidder_name`),
            INDEX idx_status (`status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """)
    print("   ✅ Created 'financial_bids' table")
    
    conn.commit()
    conn.close()
    
    print("\n" + "="*60)
    print("✅ Database Schema Created Successfully!")
    print("="*60)
    print("\n📋 Tables created:")
    print("   • documents")
    print("   • document_analyses")
    print("   • evaluations")
    print("   • audit_logs")
    print("   • users")
    print("   • tender_drafts")
    print("   • comparisons")
    print("   • bid_evaluation_flows")
    print("\n")

if __name__ == "__main__":
    create_tables()

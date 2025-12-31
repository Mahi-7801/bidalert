"""
Grant MySQL Permissions Script
Run this with root/admin MySQL credentials to grant access
"""

import pymysql

print("\n" + "="*60)
print("🔐 MySQL Permission Setup")
print("="*60)
print("\nPlease run these SQL commands in phpMyAdmin or MySQL CLI:")
print("\n" + "-"*60)

sql_commands = """
-- Create user if not exists
CREATE USER IF NOT EXISTS 'tender_ease'@'localhost' IDENTIFIED BY 'scraper-dashboard12@#!@#';

-- Grant all privileges on tender_ease database to tender_ease user
GRANT ALL PRIVILEGES ON tender_ease.* TO 'tender_ease'@'localhost';

-- If the database doesn't exist, create it first:
CREATE DATABASE IF NOT EXISTS tender_ease CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Then grant privileges again
GRANT ALL PRIVILEGES ON tender_ease.* TO 'tender_ease'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;
"""

print(sql_commands)
print("-"*60)
print("\n✅ After running these commands, run: python create_mysql_schema.py")
print("\n")

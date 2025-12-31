-- Run this in phpMyAdmin SQL tab to reset root password
-- This ensures the application can connect

ALTER USER 'root'@'localhost' IDENTIFIED BY 'scraper-dashboard12@#!';
FLUSH PRIVILEGES;

-- Grant all privileges to be sure
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost' WITH GRANT OPTION;
FLUSH PRIVILEGES;

-- ============================================
-- FIX: Add user_id to bid_evaluation_flows
-- This enables proper user tracking and access control
-- ============================================

-- Step 1: Add user_id column to bid_evaluation_flows table
ALTER TABLE bid_evaluation_flows 
ADD COLUMN user_id VARCHAR(36) AFTER id,
ADD COLUMN user_email VARCHAR(255) AFTER user_id,
ADD INDEX idx_user_id (user_id),
ADD INDEX idx_user_email (user_email);

-- Step 2: Update existing records with a default user (optional - for existing data)
-- You can skip this if you want to start fresh
UPDATE bid_evaluation_flows 
SET user_id = 'legacy-user', 
    user_email = 'legacy@example.com' 
WHERE user_id IS NULL;

-- Step 3: Verify the changes
SELECT * FROM bid_evaluation_flows LIMIT 5;

-- Step 4: Show table structure
DESCRIBE bid_evaluation_flows;

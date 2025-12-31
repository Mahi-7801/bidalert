
CREATE TABLE IF NOT EXISTS bid_evaluation_flows (
    id VARCHAR(36) PRIMARY KEY,
    bidder_name VARCHAR(255) NOT NULL,
    offer_details TEXT,
    evaluation_score FLOAT,
    approval_status VARCHAR(50) DEFAULT 'Pending',
    qualification_status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

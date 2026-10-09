-- Create test users for CAMARD AI
-- Run this in pgAdmin 4 or psql

-- Delete existing test users if any
DELETE FROM users WHERE email IN ('admin@camardai.com', 'manager@camardai.com', 'user@camardai.com');

-- Create Admin User
INSERT INTO users (username, email, password, role, created_at, updated_at)
VALUES ('admin', 'admin@camardai.com', 'Admin@123', 'ADMIN', NOW(), NOW());

-- Create Manager User
INSERT INTO users (username, email, password, role, created_at, updated_at)
VALUES ('manager', 'manager@camardai.com', 'Manager@123', 'MANAGER', NOW(), NOW());

-- Create Regular User
INSERT INTO users (username, email, password, role, created_at, updated_at)
VALUES ('user', 'user@camardai.com', 'User@123', 'USER', NOW(), NOW());

-- Verify users created
SELECT id, username, email, role, created_at FROM users;

-- ============================================
-- Camard AI Database Setup Script
-- ============================================
-- Run this script in PostgreSQL to create the database

-- Create Database
CREATE DATABASE camard_ai_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'English_United States.1252'
    LC_CTYPE = 'English_United States.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Connect to the database
\c camard_ai_db

-- The tables will be auto-created by Hibernate on first run
-- No need to manually create tables

-- Optional: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_camera_status ON cameras(status);
CREATE INDEX IF NOT EXISTS idx_camera_location ON cameras(location);
CREATE INDEX IF NOT EXISTS idx_incident_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incident_risk ON incidents(risk_level);
CREATE INDEX IF NOT EXISTS idx_incident_date ON incidents(detected_at);
CREATE INDEX IF NOT EXISTS idx_report_type ON reports(report_type);
CREATE INDEX IF NOT EXISTS idx_report_date ON reports(generated_at);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics(date);
CREATE INDEX IF NOT EXISTS idx_notification_status ON notifications(status);

-- Grant all privileges to postgres user
GRANT ALL PRIVILEGES ON DATABASE camard_ai_db TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Display success message
SELECT 'Camard AI Database created successfully!' AS message;

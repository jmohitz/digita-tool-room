-- Mock ProLeiS MES Database Schema
-- Simulates the core tables from Tebis ProLeiS system

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    customer_id VARCHAR(50) PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tools (Werkzeuge) table - Main entity
CREATE TABLE IF NOT EXISTS tools (
    tool_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) REFERENCES customers(customer_id),
    tool_name VARCHAR(255) NOT NULL,
    tool_type VARCHAR(100), -- e.g., 'Injection Mold', 'Die Casting Tool'
    order_number VARCHAR(100),
    order_date DATE,
    planned_delivery_date DATE,
    actual_delivery_date DATE,
    current_process VARCHAR(100), -- e.g., 'Design', 'Milling', 'EDM', 'Assembly'
    completion_percentage INTEGER DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
    status VARCHAR(50) DEFAULT 'In Production', -- 'In Production', 'Delivered', 'In Maintenance'
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Manufacturing processes tracking
CREATE TABLE IF NOT EXISTS processes (
    process_id SERIAL PRIMARY KEY,
    tool_id VARCHAR(50) REFERENCES tools(tool_id),
    process_name VARCHAR(100) NOT NULL, -- e.g., 'CAD Design', 'CNC Milling', 'EDM', 'Polishing'
    process_order INTEGER, -- Sequence in manufacturing
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'In Progress', 'Completed'
    operator VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Technical specifications
CREATE TABLE IF NOT EXISTS technical_specs (
    spec_id SERIAL PRIMARY KEY,
    tool_id VARCHAR(50) REFERENCES tools(tool_id),
    spec_name VARCHAR(100) NOT NULL,
    spec_value VARCHAR(255),
    spec_unit VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents and files
CREATE TABLE IF NOT EXISTS documents (
    document_id SERIAL PRIMARY KEY,
    tool_id VARCHAR(50) REFERENCES tools(tool_id),
    document_type VARCHAR(100), -- e.g., 'CAD File', 'Certificate', 'Manual', 'Status Report'
    document_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500),
    file_size_kb INTEGER,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    uploaded_by VARCHAR(100)
);

-- Service requests and maintenance logs
CREATE TABLE IF NOT EXISTS service_requests (
    request_id SERIAL PRIMARY KEY,
    tool_id VARCHAR(50) REFERENCES tools(tool_id),
    request_type VARCHAR(100), -- e.g., 'Repair', 'Maintenance', 'Modification'
    description TEXT,
    urgency VARCHAR(50) DEFAULT 'Normal', -- 'Low', 'Normal', 'High', 'Critical'
    status VARCHAR(50) DEFAULT 'Open', -- 'Open', 'In Progress', 'Resolved', 'Closed'
    submitted_by VARCHAR(100), -- Customer contact
    submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_date TIMESTAMP,
    resolution_notes TEXT,
    image_path VARCHAR(500)
);

-- Create indexes for performance
CREATE INDEX idx_tools_customer ON tools(customer_id);
CREATE INDEX idx_tools_status ON tools(status);
CREATE INDEX idx_processes_tool ON processes(tool_id);
CREATE INDEX idx_documents_tool ON documents(tool_id);
CREATE INDEX idx_service_requests_tool ON service_requests(tool_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tools table
CREATE TRIGGER update_tools_updated_at BEFORE UPDATE ON tools
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Seed data for Mock ProLeiS Database
-- Realistic sample data for demonstration

-- Insert customers
INSERT INTO customers (customer_id, company_name, contact_email, contact_phone) VALUES
('CUST-001', 'Automotive Solutions GmbH', 'procurement@autosolutions.de', '+49 711 123456'),
('CUST-002', 'Electronics Manufacturing AG', 'orders@electronics-ag.com', '+49 89 987654'),
('CUST-003', 'Precision Parts International', 'contact@precisionparts.com', '+1 555 0123');

-- Insert tools
INSERT INTO tools (tool_id, customer_id, tool_name, tool_type, order_number, order_date, planned_delivery_date, current_process, completion_percentage, status) VALUES
('WZB-2025-001', 'CUST-001', 'Injection Mold - Dashboard Component', 'Injection Mold', 'ORD-2025-0042', '2025-01-15', '2025-04-30', 'CNC Milling', 65, 'In Production'),
('WZB-2025-002', 'CUST-002', 'Die Casting Tool - Housing', 'Die Casting Tool', 'ORD-2025-0038', '2025-01-10', '2025-03-20', 'EDM Processing', 45, 'In Production'),
('WZB-2024-087', 'CUST-001', 'Injection Mold - Connector Housing', 'Injection Mold', 'ORD-2024-0312', '2024-10-05', '2024-12-15', 'Delivered', 100, 'Delivered'),
('WZB-2024-091', 'CUST-003', 'Stamping Die - Bracket', 'Stamping Die', 'ORD-2024-0325', '2024-11-01', '2025-02-28', 'Assembly', 80, 'In Production');

-- Insert manufacturing processes for WZB-2025-001
INSERT INTO processes (tool_id, process_name, process_order, start_date, end_date, status, operator) VALUES
('WZB-2025-001', 'CAD Design', 1, '2025-01-16 08:00:00', '2025-01-25 17:00:00', 'Completed', 'M. Schmidt'),
('WZB-2025-001', 'Material Procurement', 2, '2025-01-20 09:00:00', '2025-02-05 14:00:00', 'Completed', 'Purchasing Dept'),
('WZB-2025-001', 'Rough Milling', 3, '2025-02-06 07:00:00', '2025-02-20 16:00:00', 'Completed', 'J. Müller'),
('WZB-2025-001', 'Heat Treatment', 4, '2025-02-21 08:00:00', '2025-02-28 12:00:00', 'Completed', 'External Partner'),
('WZB-2025-001', 'CNC Milling', 5, '2025-03-01 07:00:00', NULL, 'In Progress', 'T. Weber'),
('WZB-2025-001', 'EDM Processing', 6, NULL, NULL, 'Pending', NULL),
('WZB-2025-001', 'Polishing', 7, NULL, NULL, 'Pending', NULL),
('WZB-2025-001', 'Assembly', 8, NULL, NULL, 'Pending', NULL),
('WZB-2025-001', 'Quality Inspection', 9, NULL, NULL, 'Pending', NULL),
('WZB-2025-001', 'T1 Sampling', 10, NULL, NULL, 'Pending', NULL);

-- Insert processes for WZB-2025-002
INSERT INTO processes (tool_id, process_name, process_order, start_date, end_date, status, operator) VALUES
('WZB-2025-002', 'CAD Design', 1, '2025-01-11 08:00:00', '2025-01-22 17:00:00', 'Completed', 'A. Fischer'),
('WZB-2025-002', 'Material Procurement', 2, '2025-01-18 09:00:00', '2025-02-01 14:00:00', 'Completed', 'Purchasing Dept'),
('WZB-2025-002', 'Rough Milling', 3, '2025-02-03 07:00:00', '2025-02-15 16:00:00', 'Completed', 'K. Bauer'),
('WZB-2025-002', 'EDM Processing', 4, '2025-02-16 08:00:00', NULL, 'In Progress', 'S. Wagner'),
('WZB-2025-002', 'Polishing', 5, NULL, NULL, 'Pending', NULL),
('WZB-2025-002', 'Assembly', 6, NULL, NULL, 'Pending', NULL);

-- Insert technical specifications
INSERT INTO technical_specs (tool_id, spec_name, spec_value, spec_unit) VALUES
('WZB-2025-001', 'Overall Length', '850', 'mm'),
('WZB-2025-001', 'Overall Width', '650', 'mm'),
('WZB-2025-001', 'Overall Height', '420', 'mm'),
('WZB-2025-001', 'Weight', '1850', 'kg'),
('WZB-2025-001', 'Steel Grade', '1.2343 (X37CrMoV5-1)', NULL),
('WZB-2025-001', 'Hardness', '48-52', 'HRC'),
('WZB-2025-001', 'Cavity Count', '2', 'cavities'),
('WZB-2025-002', 'Overall Length', '720', 'mm'),
('WZB-2025-002', 'Overall Width', '580', 'mm'),
('WZB-2025-002', 'Weight', '1420', 'kg'),
('WZB-2025-002', 'Steel Grade', '1.2344 (X40CrMoV5-1)', NULL);

-- Insert documents
INSERT INTO documents (tool_id, document_type, document_name, file_path, file_size_kb, uploaded_by) VALUES
('WZB-2025-001', 'CAD File', 'WZB-2025-001_Assembly.step', '/documents/WZB-2025-001/CAD/Assembly.step', 15420, 'M. Schmidt'),
('WZB-2025-001', 'Certificate', 'Steel_Certificate_1.2343.pdf', '/documents/WZB-2025-001/Certificates/Steel_Cert.pdf', 245, 'Purchasing Dept'),
('WZB-2025-001', 'Drawing', 'Technical_Drawing_Rev_A.pdf', '/documents/WZB-2025-001/Drawings/Tech_Drawing_A.pdf', 1820, 'M. Schmidt'),
('WZB-2025-001', 'Status Report', 'Status_Report_2025-02-28.pdf', '/documents/WZB-2025-001/Reports/Status_Feb28.pdf', 580, 'Project Manager'),
('WZB-2025-002', 'CAD File', 'WZB-2025-002_Housing.step', '/documents/WZB-2025-002/CAD/Housing.step', 12300, 'A. Fischer'),
('WZB-2025-002', 'Certificate', 'Steel_Certificate_1.2344.pdf', '/documents/WZB-2025-002/Certificates/Steel_Cert.pdf', 238, 'Purchasing Dept'),
('WZB-2024-087', 'Manual', 'Operation_Manual.pdf', '/documents/WZB-2024-087/Manuals/Operation.pdf', 3420, 'Documentation Dept'),
('WZB-2024-087', 'Certificate', 'CE_Certificate.pdf', '/documents/WZB-2024-087/Certificates/CE_Cert.pdf', 156, 'Quality Dept');

-- Insert service requests (for delivered tool)
INSERT INTO service_requests (tool_id, request_type, description, urgency, status, submitted_by, submitted_date, resolved_date, resolution_notes) VALUES
('WZB-2024-087', 'Maintenance', 'Regular 6-month maintenance check', 'Normal', 'Resolved', 'Hans Mueller (CUST-001)', '2025-06-15 10:30:00', '2025-06-20 14:00:00', 'Maintenance completed. All systems functioning normally. Replaced wear parts as per schedule.'),
('WZB-2024-087', 'Repair', 'Ejector pin showing signs of wear', 'High', 'Open', 'Hans Mueller (CUST-001)', '2025-11-28 09:15:00', NULL, NULL);

-- Update last_updated timestamps to current time for active tools
UPDATE tools SET last_updated = CURRENT_TIMESTAMP WHERE status = 'In Production';

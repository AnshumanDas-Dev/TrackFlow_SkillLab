-- TrackFlow Sample Seed Data
USE trackflow_db;

INSERT INTO customers (name, email, phone, company_name, address, city) VALUES
('Aarav Mehta', 'aarav.mehta@apexretail.in', '+91-9820112233', 'Apex Retail Pvt Ltd', '42 MG Road, Indiranagar', 'Bengaluru'),
('Priya Nair', 'priya.nair@medicareplus.in', '+91-9845098765', 'Medicare Plus', '18 Anna Salai, Teynampet', 'Chennai'),
('Rohan Kulkarni', 'rohan@kulkarnitraders.com', '+91-9765432109', 'Kulkarni Traders', '105 FC Road, Shivajinagar', 'Pune'),
('Sneha Verma', 'sneha.verma@techparts.in', '+91-9811223344', 'TechParts India', '77 Connaught Place', 'New Delhi');

INSERT INTO drivers (full_name, phone, license_number, vehicle_type, vehicle_plate, status) VALUES
('Vikram Singh', '+91-9900112233', 'KA01-2019004512', 'Box Truck (3.5T)', 'KA-01-AB-4521', 'ON_ROUTE'),
('Suresh Babu', '+91-9900223344', 'TN09-2018007821', 'Cargo Van', 'TN-09-CD-8832', 'AVAILABLE'),
('Manoj Patil', '+91-9900334455', 'MH12-2020001190', 'Heavy Trailer', 'MH-12-EF-1904', 'ON_ROUTE'),
('Deepak Sharma', '+91-9900445566', 'DL04-2017009934', 'Delivery Van', 'DL-04-GH-7710', 'OFF_DUTY');

INSERT INTO hubs (hub_code, name, city, address, capacity, manager_name, contact_phone) VALUES
('BLR-HUB-01', 'Bengaluru Central Sortation Hub', 'Bengaluru', 'Plot 14, Peenya Industrial Area', 5000, 'Karthik Rao', '+91-80-28391100'),
('MAA-HUB-02', 'Chennai Port Logistics Hub', 'Chennai', '88 Ambattur Industrial Estate', 4200, 'Lakshmi Sundaram', '+91-44-26253300'),
('PNQ-HUB-03', 'Pune West Distribution Hub', 'Pune', '22 Chakan MIDC Phase II', 3500, 'Amitabh Joshi', '+91-20-27894400'),
('DEL-HUB-04', 'Delhi NCR Express Hub', 'New Delhi', 'Plot 9, Okhla Phase III', 6000, 'Rajesh Khanna', '+91-11-26385500');

INSERT INTO shipments (
    tracking_number, customer_id, driver_id, origin_hub_id, destination_hub_id,
    recipient_name, recipient_phone, delivery_address, weight_kg, priority, status,
    estimated_delivery_date, actual_delivery_date, notes
) VALUES
('TF-2026-1001', 1, 1, 1, 2, 'Ananya Krishnan', '+91-9840111222', '12 Besant Nagar, Chennai', 14.50, 'EXPRESS', 'IN_TRANSIT', DATE_ADD(CURDATE(), INTERVAL 1 DAY), NULL, 'Fragile electronics - handle with care'),
('TF-2026-1002', 2, 2, 2, 1, 'Dr. Vivek Menon', '+91-9880222333', '55 Koramangala 4th Block, Bengaluru', 6.20, 'CRITICAL', 'OUT_FOR_DELIVERY', CURDATE(), NULL, 'Temperature sensitive medical supplies'),
('TF-2026-1003', 3, 3, 3, 4, 'Neha Gupta', '+91-9810333444', '902 Sector 18, Noida', 42.00, 'STANDARD', 'DELAYED', DATE_SUB(CURDATE(), INTERVAL 2 DAY), NULL, 'Delayed due to highway maintenance'),
('TF-2026-1004', 4, NULL, 4, 3, 'Siddharth Jain', '+91-9766444555', '31 Kothrud, Pune', 9.80, 'STANDARD', 'DELIVERED', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NOW(), 'Delivered and signed at reception');

INSERT INTO tracking_events (shipment_id, hub_id, status, location, remarks) VALUES
(1, 1, 'CREATED', 'Bengaluru Central Sortation Hub', 'Shipment registered and label generated'),
(1, 1, 'IN_TRANSIT', 'Hosur Highway Checkpoint', 'Departed Bengaluru hub toward Chennai'),
(2, 2, 'CREATED', 'Chennai Port Logistics Hub', 'Priority medical dispatch created'),
(2, 1, 'AT_HUB', 'Bengaluru Central Sortation Hub', 'Arrived at destination sortation hub'),
(2, 1, 'OUT_FOR_DELIVERY', 'Koramangala Local Dispatch', 'Assigned to driver Suresh Babu'),
(3, 3, 'CREATED', 'Pune West Distribution Hub', 'Heavy freight booked'),
(3, 3, 'DELAYED', 'NH-48 Corridor', 'Transit delayed due to road closure'),
(4, 4, 'CREATED', 'Delhi NCR Express Hub', 'Shipment picked up'),
(4, 3, 'DELIVERED', 'Kothrud, Pune', 'Package delivered to recipient');

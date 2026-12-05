# TrackFlow REST API Documentation

Base URL: `http://localhost:8080/api`

## Dashboard
- `GET /dashboard/stats` — Returns live counts for shipments, overdue shipments, customers, drivers, and hubs.

## Customers (`/api/customers`)
- `GET /customers?search=` — List/search customers.
- `GET /customers/{id}` — Get customer by ID.
- `POST /customers` — Create customer.
- `PUT /customers/{id}` — Update customer.
- `DELETE /customers/{id}` — Delete customer.

## Drivers (`/api/drivers`)
- `GET /drivers?search=&status=` — List/filter drivers.
- `GET /drivers/{id}` — Get driver by ID.
- `POST /drivers` — Create driver.
- `PUT /drivers/{id}` — Update driver.
- `DELETE /drivers/{id}` — Delete driver.

## Hubs (`/api/hubs`)
- `GET /hubs?search=` — List/search hubs.
- `GET /hubs/{id}` — Get hub by ID.
- `POST /hubs` — Create hub.
- `PUT /hubs/{id}` — Update hub.
- `DELETE /hubs/{id}` — Delete hub.

## Shipments (`/api/shipments`)
- `GET /shipments?search=&status=&priority=` — List/filter shipments.
- `GET /shipments/overdue` — List overdue shipments.
- `GET /shipments/{id}` — Get shipment by ID.
- `GET /shipments/track/{trackingNumber}` — Lookup shipment by tracking number.
- `POST /shipments` — Register new shipment (auto-generates tracking number and initial `CREATED` event).
- `PUT /shipments/{id}` — Update shipment.
- `DELETE /shipments/{id}` — Delete shipment.
- `GET /shipments/export/csv` — Download all shipments as CSV.

## Tracking Events (`/api/tracking-events`)
- `GET /tracking-events/shipment/{shipmentId}` — Get chronological tracking timeline for a shipment.
- `POST /tracking-events` — Add tracking event and automatically synchronize `Shipment.status`.
- `DELETE /tracking-events/{id}` — Delete tracking event.

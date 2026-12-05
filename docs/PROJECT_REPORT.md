# TrackFlow — Logistics Shipment and Delivery Tracking System
**Student Project Submission Report**

---

## 1. Student and Project Details
| Field | Details |
|---|---|
| **Student Name** | [Enter full name] |
| **Student ID / Register Number** | [Enter ID] |
| **Project Title** | TrackFlow — Logistics Shipment and Delivery Tracking System |
| **Course / Lab / Batch** | [Enter details] |
| **Submission Date** | [DD-MM-YYYY] |

---

## 2. Problem Statement and Proposed Solution

### Problem Statement
Small and mid-sized logistics teams often rely on spreadsheets, phone calls, and disconnected tools to manage customers, drivers, regional hubs, and shipment statuses. This leads to delayed exception detection, manual status updates, and no unified way to trace a parcel's journey from origin to delivery.

### Proposed Solution
**TrackFlow** is a full-stack web application built with **Angular**, **Spring Boot**, and **MySQL** that centralizes logistics operations:
- **Live Operations Dashboard**: Displays total shipments, in-transit counts, delivery completion rate, overdue/delayed alerts, and fleet availability.
- **Master Data Management**: Full CRUD for **Customers**, **Drivers**, and **Hubs** with search and status filtering.
- **Shipment Lifecycle & Tracking**: Registers shipments with auto-generated tracking numbers (`TF-YYYY-XXXXXX`), assigns drivers and origin/destination hubs, records chronological **TrackingEvents** that automatically synchronize `Shipment.status`, detects overdue shipments, exports CSV reports, and prints shipment receipts.

---

## 3. Webpage Design and Frontend Implementation

| Technology | Role in TrackFlow |
|---|---|
| **HTML** | Defines semantic structure for the sidebar navigation, top header, KPI cards, data tables, reactive forms, and printable receipt layout. |
| **CSS** | Custom enterprise design system in `src/styles.css` (dark navy `#0b1120` sidebar, `#f8fafc` workspace, `Inter` typography, status badge dots, timeline connectors, and `@media print` rules). |
| **TypeScript** | Strongly-typed models (`trackflow.models.ts`) and services (`TrackFlowApiService`) for compile-time safety. |
| **Angular** | Standalone components (`DashboardComponent`, `ShipmentsComponent`, `ShipmentDetailComponent`, `TrackingLookupComponent`, `CustomersComponent`, `DriversComponent`, `HubsComponent`), Angular Router, Reactive Forms with validation, and `HttpClient`. |
| **Bootstrap 5** | Responsive grid (`row`, `col-*`), form controls, tables, progress bars, and modal dialogs. |
| **Lucide Icons** | Crisp vector icons (`lucide-angular`) for navigation, KPI cards, and action buttons. |
| **Spring Boot** | Backend REST APIs, Jakarta Validation, business rules, JPA/Hibernate persistence, and CSV export. |

---

## 4. Entities, Tables, and CRUD Operations

| Entity / Module | Key Fields | Create | Read / List | Update / Delete |
|---|---|---|---|---|
| **Customer** | `id`, `name`, `email`, `phone`, `companyName`, `address`, `city` | Add customer form | Searchable customer table | Edit customer / Delete with confirmation |
| **Driver** | `id`, `fullName`, `phone`, `licenseNumber`, `vehicleType`, `vehiclePlate`, `status` | Add driver form | Search & status filter table | Edit driver / Delete with confirmation |
| **Hub** | `id`, `hubCode`, `name`, `city`, `address`, `capacity`, `managerName`, `contactPhone` | Add hub form | Searchable hub table | Edit hub / Delete with confirmation |
| **Shipment** | `id`, `trackingNumber`, `customerId`, `driverId`, `originHubId`, `destinationHubId`, `weightKg`, `priority`, `status`, `estimatedDeliveryDate` | Register shipment (auto-generates tracking #) | Filterable table + overdue detection + CSV export | Edit shipment / Delete with confirmation |
| **TrackingEvent** | `id`, `shipmentId`, `hubId`, `status`, `location`, `remarks`, `eventTime` | Add checkpoint event (syncs `Shipment.status`) | Chronological timeline on Detail & Track pages | Delete event (API) |

*(See [ER_DIAGRAM.md](file:///c:/Users/DELL/Documents/TrackFlow/docs/ER_DIAGRAM.md) for the full entity-relationship diagram.)*

---

## 5. Frontend, Backend, Database, and Connectivity

| Layer | Technology & Role |
|---|---|
| **Frontend** | Angular 17 standalone components + Reactive Forms + `TrackFlowApiService` (`HttpClient`). |
| **Connectivity / API Layer** | RESTful HTTP/JSON requests (`GET`, `POST`, `PUT`, `DELETE`) to `http://localhost:8080/api/*` with CORS enabled. |
| **Backend** | Spring Boot 3.2.5 (`@RestController`, `@Service`, `@Repository`), Jakarta Validation, and `GlobalExceptionHandler`. |
| **Database** | MySQL 8.0+ (`trackflow_db`) with 5 InnoDB tables (`customers`, `drivers`, `hubs`, `shipments`, `tracking_events`). |
| **Development Tools** | VS Code / Antigravity, Maven, Node.js / npm, MySQL CLI. |

---

## 6. Screenshots: Step-by-Step Evidence

- **Screenshot 1 – Project setup**: Folder structure (`backend/`, `frontend/`, `database/`, `docs/`).  
  `[Insert screenshot here]`
- **Screenshot 2 – Home page / Dashboard**: Operations Command Center with live KPIs and overdue alerts.  
  `[Insert screenshot here]`
- **Screenshot 3 – Add / Create operation**: Registering a new shipment and viewing the generated tracking number.  
  `[Insert screenshot here]`
- **Screenshot 4 – Read / List operation**: Shipments table with search, status/priority filters, and overdue badges.  
  `[Insert screenshot here]`
- **Screenshot 5 – Update operation**: Editing a record or adding a Tracking Event to update `Shipment.status`.  
  `[Insert screenshot here]`
- **Screenshot 6 – Delete operation**: Confirmation modal and updated list after deletion.  
  `[Insert screenshot here]`
- **Screenshot 7 – API / backend evidence**: `mvn test` output or browser Network tab showing `200 OK` / `201 Created`.  
  `[Insert screenshot here]`
- **Screenshot 8 – Database evidence**: `SELECT * FROM shipments;` in MySQL showing persisted rows.  
  `[Insert screenshot here]`

---

## 7. Source Code and Setup Instructions
See [README.md](file:///c:/Users/DELL/Documents/TrackFlow/README.md) for exact MySQL, Spring Boot, and Angular setup and run commands.

---

## 8. Testing and Results

| Test Case | Steps / Input | Expected Result | Actual Result |
|---|---|---|---|
| Automated Backend Integration (`mvn test`) | Run `TrackFlowIntegrationTest` | Shipment created, tracking event updates status to `DELIVERED` | **Pass** (2/2 tests passed) |
| Angular Production Build (`npm run build`) | Run `ng build` in `frontend/` | Zero TypeScript/template errors, `dist/` generated | **Pass** |
| Live MySQL + UI CRUD Verification | Start `mvn spring-boot:run` & `npm start`, test all 6 screens | Records persist in MySQL and reflect in UI | *[Run locally & mark Pass]* |

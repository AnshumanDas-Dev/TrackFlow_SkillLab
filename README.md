# TrackFlow — Logistics Shipment and Delivery Tracking System

A full-stack logistics management application built with **Angular**, **Spring Boot**, and **MySQL**.

**Live Demo**: https://trackflowskilllab-production.up.railway.app

## Technology Stack
- **Frontend**: Angular 17 (Standalone Components, Reactive Forms, Router, HttpClient), TypeScript, Bootstrap 5, Custom CSS, Lucide Icons, Leaflet + OpenStreetMap
- **Backend**: Java 17, Spring Boot 3.2.5, Spring Web, Spring Data JPA, Hibernate, Jakarta Validation, Maven
- **Database**: MySQL 8.0+ (MySQL Workbench compatible)

## Core Entities
1. `Customer` — Shippers / business accounts
2. `Driver` — Delivery personnel & vehicles
3. `Hub` — Regional sortation & distribution centers (plotted on an interactive Hub Network Map)
4. `Shipment` — Core parcel/freight records with auto-generated tracking numbers, overdue detection, CSV export, and printable receipts
5. `TrackingEvent` — Chronological checkpoints that synchronize `Shipment.status`

## Key Features
- **Operations Command Center**: Live KPIs, fulfillment distribution, overdue shipments queue, and recent shipments.
- **Interactive Maps (Leaflet + OpenStreetMap)**: Hub Network Map with clickable markers, Shipment Route Map (OSRM), and Delivery Address Autocomplete (Nominatim).
- **Business Rules**: Prevents deleting shipments with existing tracking history; automatically synchronizes `Shipment.status` on new tracking events.

## Prerequisites
- JDK 17+
- Apache Maven 3.8+
- Node.js 18+ (LTS) & npm (only needed if modifying the frontend)
- MySQL Server 8.0+

## Setup & Run Instructions

### 1. Database Setup (MySQL)
*(Optional — `DataSeeder` automatically seeds sample data if the database is empty.)*
```powershell
Get-Content database\schema.sql | mysql -u root -p
Get-Content database\seed.sql | mysql -u root -p
```

### 2. Run Locally (Backend + Frontend Together)
Spring Boot serves the compiled Angular app from `backend/src/main/resources/static/`:
```powershell
cd backend
mvn test
mvn spring-boot:run
```
Open **`http://localhost:8080`** in your browser.

### 3. Frontend Development Mode (Optional)
```powershell
cd frontend
npm install
npm start
```
Runs Angular dev server at `http://localhost:4200`.

## Production Build
```powershell
cd frontend
npm run build
```

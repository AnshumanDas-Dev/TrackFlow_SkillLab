# TrackFlow — Logistics Shipment and Delivery Tracking System

A full-stack logistics management application built with **Angular**, **Spring Boot**, and **MySQL**.

## Technology Stack
- **Frontend**: Angular 17 (Standalone Components, Reactive Forms, Router, HttpClient), TypeScript, Bootstrap 5, Custom CSS, Lucide Icons
- **Backend**: Java 17, Spring Boot 3.2.5, Spring Web, Spring Data JPA, Hibernate, Jakarta Validation, Maven
- **Database**: MySQL 8.0+ (MySQL Workbench compatible)

## Core Entities
1. `Customer` — Shippers / business accounts
2. `Driver` — Delivery personnel & vehicles
3. `Hub` — Regional sortation & distribution centers
4. `Shipment` — Core parcel/freight records with auto-generated tracking numbers & overdue detection
5. `TrackingEvent` — Chronological checkpoints that synchronize `Shipment.status`

## Prerequisites
- JDK 17+
- Apache Maven 3.8+
- Node.js 18+ (LTS) & npm
- MySQL Server 8.0+

## Setup & Run Instructions

### 1. Database Setup (MySQL)
Run the schema and seed scripts in MySQL Workbench or CLI:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Backend Setup (Spring Boot)
Configure `backend/src/main/resources/application.properties` (or set environment variables from `backend/.env.example`):
```bash
cd backend
mvn test
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`.

### 3. Frontend Setup (Angular)
```bash
cd frontend
npm install
npm start
```
Frontend runs at `http://localhost:4200`.

## Production Build
```bash
cd frontend
npm run build
```

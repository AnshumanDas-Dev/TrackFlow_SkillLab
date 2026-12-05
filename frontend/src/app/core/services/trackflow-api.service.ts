import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Customer,
  DashboardStats,
  Driver,
  DriverStatus,
  Hub,
  PriorityLevel,
  Shipment,
  ShipmentRequest,
  ShipmentStatus,
  TrackingEvent,
  TrackingEventRequest
} from '../models/trackflow.models';

@Injectable({ providedIn: 'root' })
export class TrackFlowApiService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  // Customers
  getCustomers(search?: string): Observable<Customer[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`, { params });
  }

  createCustomer(customer: Customer): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, customer);
  }

  updateCustomer(id: number, customer: Customer): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, customer);
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/customers/${id}`);
  }

  // Drivers
  getDrivers(search?: string, status?: DriverStatus | ''): Observable<Driver[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    return this.http.get<Driver[]>(`${this.baseUrl}/drivers`, { params });
  }

  createDriver(driver: Driver): Observable<Driver> {
    return this.http.post<Driver>(`${this.baseUrl}/drivers`, driver);
  }

  updateDriver(id: number, driver: Driver): Observable<Driver> {
    return this.http.put<Driver>(`${this.baseUrl}/drivers/${id}`, driver);
  }

  deleteDriver(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/drivers/${id}`);
  }

  // Hubs
  getHubs(search?: string): Observable<Hub[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Hub[]>(`${this.baseUrl}/hubs`, { params });
  }

  createHub(hub: Hub): Observable<Hub> {
    return this.http.post<Hub>(`${this.baseUrl}/hubs`, hub);
  }

  updateHub(id: number, hub: Hub): Observable<Hub> {
    return this.http.put<Hub>(`${this.baseUrl}/hubs/${id}`, hub);
  }

  deleteHub(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/hubs/${id}`);
  }

  // Shipments
  getShipments(
    search?: string,
    status?: ShipmentStatus | '',
    priority?: PriorityLevel | ''
  ): Observable<Shipment[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);
    if (priority) params = params.set('priority', priority);
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments`, { params });
  }

  getOverdueShipments(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.baseUrl}/shipments/overdue`);
  }

  getShipmentById(id: number): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/${id}`);
  }

  trackByNumber(trackingNumber: string): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.baseUrl}/shipments/track/${encodeURIComponent(trackingNumber)}`);
  }

  createShipment(request: ShipmentRequest): Observable<Shipment> {
    return this.http.post<Shipment>(`${this.baseUrl}/shipments`, request);
  }

  updateShipment(id: number, request: ShipmentRequest): Observable<Shipment> {
    return this.http.put<Shipment>(`${this.baseUrl}/shipments/${id}`, request);
  }

  deleteShipment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/shipments/${id}`);
  }

  exportShipmentsCsv(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/shipments/export/csv`, { responseType: 'blob' });
  }

  // Tracking Events
  getTrackingEvents(shipmentId: number): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(`${this.baseUrl}/tracking-events/shipment/${shipmentId}`);
  }

  addTrackingEvent(request: TrackingEventRequest): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(`${this.baseUrl}/tracking-events`, request);
  }
}

export type DriverStatus = 'AVAILABLE' | 'ON_ROUTE' | 'OFF_DUTY';
export type PriorityLevel = 'STANDARD' | 'EXPRESS' | 'CRITICAL';
export type ShipmentStatus =
  | 'CREATED'
  | 'IN_TRANSIT'
  | 'AT_HUB'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'DELAYED'
  | 'CANCELLED';

export interface Customer {
  id?: number;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  address: string;
  city: string;
  createdAt?: string;
}

export interface Driver {
  id?: number;
  fullName: string;
  phone: string;
  licenseNumber: string;
  vehicleType: string;
  vehiclePlate: string;
  status: DriverStatus;
  createdAt?: string;
}

export interface Hub {
  id?: number;
  hubCode: string;
  name: string;
  city: string;
  address: string;
  capacity: number;
  managerName: string;
  contactPhone: string;
  createdAt?: string;
}

export interface Shipment {
  id?: number;
  trackingNumber: string;
  customer: Customer;
  driver?: Driver | null;
  originHub: Hub;
  destinationHub: Hub;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  weightKg: number;
  priority: PriorityLevel;
  status: ShipmentStatus;
  estimatedDeliveryDate: string;
  actualDeliveryDate?: string | null;
  notes?: string;
  overdue?: boolean;
  createdAt?: string;
}

export interface ShipmentRequest {
  customerId: number;
  driverId?: number | null;
  originHubId: number;
  destinationHubId: number;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  weightKg: number;
  priority: PriorityLevel;
  status?: ShipmentStatus;
  estimatedDeliveryDate: string;
  notes?: string;
}

export interface TrackingEvent {
  id?: number;
  shipment?: Shipment;
  hub?: Hub | null;
  status: ShipmentStatus;
  location: string;
  remarks?: string;
  eventTime: string;
}

export interface TrackingEventRequest {
  shipmentId: number;
  hubId?: number | null;
  status: ShipmentStatus;
  location: string;
  remarks?: string;
}

export interface DashboardStats {
  totalShipments: number;
  inTransitShipments: number;
  deliveredShipments: number;
  delayedShipments: number;
  overdueShipments: number;
  totalCustomers: number;
  totalDrivers: number;
  availableDrivers: number;
  totalHubs: number;
}

import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CustomersComponent } from './features/customers/customers.component';
import { DriversComponent } from './features/drivers/drivers.component';
import { HubsComponent } from './features/hubs/hubs.component';
import { ShipmentsComponent } from './features/shipments/shipments.component';
import { ShipmentDetailComponent } from './features/shipments/shipment-detail.component';
import { TrackingLookupComponent } from './features/tracking/tracking-lookup.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'shipments', component: ShipmentsComponent },
  { path: 'shipments/:id', component: ShipmentDetailComponent },
  { path: 'tracking', component: TrackingLookupComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'drivers', component: DriversComponent },
  { path: 'hubs', component: HubsComponent },
  { path: '**', redirectTo: 'dashboard' }
];

import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import {
  LucideAngularModule,
  LayoutDashboard,
  Package,
  Users,
  Truck,
  Building2,
  MapPin,
  Plus,
  Search,
  Download,
  Printer,
  Trash2,
  Pencil,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-angular';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    importProvidersFrom(
      LucideAngularModule.pick({
        LayoutDashboard,
        Package,
        Users,
        Truck,
        Building2,
        MapPin,
        Plus,
        Search,
        Download,
        Printer,
        Trash2,
        Pencil,
        AlertTriangle,
        CheckCircle2,
        Clock,
        ArrowRight
      })
    )
  ]
};

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface GeoPoint {
  lat: number;
  lon: number;
  displayName?: string;
}

export interface AddressSuggestion {
  displayName: string;
  lat: number;
  lon: number;
}

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly nominatimUrl = 'https://nominatim.openstreetmap.org/search';
  private readonly osrmUrl = 'https://router.project-osrm.org/route/v1/driving';
  private readonly geocodeCache = new Map<string, GeoPoint | null>();

  constructor(private http: HttpClient) {}

  geocode(query: string): Observable<GeoPoint | null> {
    if (!query || !query.trim()) {
      return of(null);
    }
    const key = query.trim().toLowerCase();
    if (this.geocodeCache.has(key)) {
      return of(this.geocodeCache.get(key) ?? null);
    }
    return this.http
      .get<any[]>(this.nominatimUrl, {
        params: { q: query.trim(), format: 'json', limit: '1' }
      })
      .pipe(
        map((results) => {
          const point =
            results && results.length > 0
              ? {
                  lat: parseFloat(results[0].lat),
                  lon: parseFloat(results[0].lon),
                  displayName: results[0].display_name
                }
              : null;
          this.geocodeCache.set(key, point);
          return point;
        }),
        catchError(() => of(null))
      );
  }

  suggestAddresses(query: string): Observable<AddressSuggestion[]> {
    if (!query || query.trim().length < 3) {
      return of([]);
    }
    return this.http
      .get<any[]>(this.nominatimUrl, {
        params: { q: query.trim(), format: 'json', limit: '5' }
      })
      .pipe(
        map((results) =>
          (results || []).map((r) => ({
            displayName: r.display_name,
            lat: parseFloat(r.lat),
            lon: parseFloat(r.lon)
          }))
        ),
        catchError(() => of([]))
      );
  }

  getRoute(origin: GeoPoint, destination: GeoPoint): Observable<[number, number][]> {
    const url = `${this.osrmUrl}/${origin.lon},${origin.lat};${destination.lon},${destination.lat}?overview=full&geometries=geojson`;
    return this.http.get<any>(url).pipe(
      map((res) => {
        const coords = res?.routes?.[0]?.geometry?.coordinates;
        if (Array.isArray(coords)) {
          return coords.map((c: [number, number]) => [c[1], c[0]] as [number, number]);
        }
        return [];
      }),
      catchError(() => of([]))
    );
  }
}

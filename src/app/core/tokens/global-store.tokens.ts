import { InjectionToken, signal } from "@angular/core";

export const GLOBAL_STORE = new InjectionToken('GLOBAL_STORE', {
  providedIn: 'root',
  factory: () => signal<Record<string, any>>({})
});
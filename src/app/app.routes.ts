import { Routes } from '@angular/router';
import { ClientComponent } from './pages/client/client.component';
import { ConfirmComponent } from './pages/confirm/confirm.component';

export const routes: Routes = [
    { path: '', redirectTo: 'store', pathMatch: 'full' },
    { path: 'store', component: ClientComponent },
    { path: 'confirm', component: ConfirmComponent },
];

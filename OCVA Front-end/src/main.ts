import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline, logOutOutline, musicalNotesOutline } from 'ionicons/icons';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { autenticacaoInterceptor } from './app/services/autenticacao.interceptor';

bootstrapApplication(AppComponent, {
  providers: [
    // Register specific Ionicons used in the app to avoid runtime icon load errors
    // (ensures icon SVG data is available to the ion-icon web component)
    (() => { addIcons({ 'log-out-outline': logOutOutline, 'eye-outline': eyeOutline, 'eye-off-outline': eyeOffOutline, 'musical-notes-outline': musicalNotesOutline }); return []; })(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    // Manda o token de acesso em todas as chamadas à API
    provideHttpClient(withInterceptors([autenticacaoInterceptor])),
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});

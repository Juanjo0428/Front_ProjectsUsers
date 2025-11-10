import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';
// NO importar módulos lazy aquí - se cargan mediante routing
// import { LayoutModule } from './layout/layout.module';
// import { AuthModule } from './micro-frontends/auth-mf/auth.module';
// import { ProjectModule } from './micro-frontends/project-mf/project.module';
// import { AnalyticsModule } from './micro-frontends/analytics-mf/analytics.module';

import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';
import { environment } from '../environments/environment';
import { appReducer } from './store/app.reducer';
import { AuthEffects } from './store/auth/auth.effects';
import { ProjectEffects } from './store/project/project.effects';

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    CoreModule,
    SharedModule,
    // NO importar módulos lazy aquí - se cargan mediante routing
    // LayoutModule,
    // AuthModule,
    // ProjectModule,
    // AnalyticsModule,
    StoreModule.forRoot(appReducer),
    EffectsModule.forRoot([AuthEffects, ProjectEffects]),
    StoreDevtoolsModule.instrument({
      maxAge: 25,
      logOnly: environment.production
    })
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }


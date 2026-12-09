import { NgModule, inject, provideAppInitializer } from '@angular/core';
import {
  BrowserModule,
  DomSanitizer,
  provideClientHydration,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { MatIconRegistry } from '@angular/material/icon';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { registerIcons } from './shared/icons';
import { ZeplinkoBarComponent } from './shared/components/zeplinko-bar/zeplinko-bar.component';
import { ProjectHeaderComponent } from './shared/components/project-header/project-header.component';
import { ProjectFooterComponent } from './shared/components/project-footer/project-footer.component';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ZeplinkoBarComponent,
    ProjectHeaderComponent,
    ProjectFooterComponent,
  ],
  providers: [
    provideClientHydration(withNoIncrementalHydration()),
    provideHttpClient(withFetch()),
    provideAppInitializer(() =>
      registerIcons(inject(MatIconRegistry), inject(DomSanitizer)),
    ),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

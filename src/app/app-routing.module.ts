import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./home/home.component').then((m) => m.HomeComponent),
    data: {
      title: 'Home',
      description:
        'Result, Try, Either, Nullable and Retryable for Java 8 and later. Small types that let your method signatures say what can go wrong.',
    },
  },
  // Keep last so dynamic routes can handle URLs without prerendered HTML.
  {
    path: '**',
    loadComponent: () =>
      import('./not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
    data: {
      title: 'Page not found',
      description: 'The requested page could not be found.',
      noindex: true,
    },
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'top',
      anchorScrolling: 'enabled',
      // The router scrolls to #fragments itself and ignores CSS
      // scroll-margin, so leave room above the target heading here.
      scrollOffset: [0, 24],
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}

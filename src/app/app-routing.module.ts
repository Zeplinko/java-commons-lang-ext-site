import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { apiMatcher } from './shared/utils/api-routes';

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
  // The guides, built from docs/*.md. /docs is the Introduction.
  {
    path: 'docs',
    loadComponent: () =>
      import('./docs/guide-page/guide-page.component').then(
        (m) => m.GuidePageComponent,
      ),
    data: { layout: 'docs' },
  },
  {
    path: 'docs/:slug',
    loadComponent: () =>
      import('./docs/guide-page/guide-page.component').then(
        (m) => m.GuidePageComponent,
      ),
    data: { layout: 'docs' },
  },
  // The API reference for every release, built from the Javadoc jars. The
  // page sets its own title and description; unknown pages show the 404.
  {
    matcher: apiMatcher,
    loadComponent: () =>
      import('./api/api-page.component').then((m) => m.ApiPageComponent),
    data: { layout: 'docs' },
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

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'articles',
    loadComponent: () =>
      import('./ui/articles/articles.component').then(
        (m) => m.ArticlesComponent
      ),
  },
  {
    path: 'articles/:id',
    loadComponent: () =>
      import('./ui/article-details/article-details.component').then(
        (m) => m.ArticleDetailsComponent
      ),
  },
  {
    path: '',
    redirectTo: '/articles',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/articles',
  },
];

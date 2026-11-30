import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'p-details/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'c-details/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'b-details/:id',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
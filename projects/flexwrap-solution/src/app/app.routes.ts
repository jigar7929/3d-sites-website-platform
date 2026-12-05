import type { Routes } from '@angular/router';
import { flexwrapSiteConfig } from './config/site-config';
import { HomePage } from './presentation/corporate/pages/home-page';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomePage,
    title: flexwrapSiteConfig.seoByPath['/'].title,
  },
];

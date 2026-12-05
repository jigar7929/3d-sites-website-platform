import type { Routes } from '@angular/router';
import { flexwrapSiteConfig } from './config/site-config';
import { CataloguePage } from './presentation/corporate/pages/catalogue-page';
import { HomePage } from './presentation/corporate/pages/home-page';
import { InformationPage } from './presentation/corporate/pages/information-page';
import { NotFoundPage } from './presentation/corporate/pages/not-found-page';

const brand = flexwrapSiteConfig.company.name;
const notFound = { component: NotFoundPage, title: `Page not found | ${brand}` };

const informationPages = [
  [
    'about',
    'About Us',
    'Meet FlexWrap Solution, an Ahmedabad-based supplier of flexible packaging and surface protection solutions.',
  ],
  [
    'industries',
    'Industries We Serve',
    'Explore the industries served by FlexWrap Solution packaging and surface protection products.',
  ],
  [
    'export',
    'Export & Supply',
    'Explore domestic and international supply options from FlexWrap Solution.',
  ],
  [
    'contact',
    'Contact Us',
    'Find the FlexWrap Solution office and contact details in Ahmedabad, Gujarat.',
  ],
  [
    'request-a-quote',
    'Request a Quote',
    'Contact FlexWrap Solution about product availability and your packaging requirements.',
  ],
] as const;

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomePage,
    title: flexwrapSiteConfig.seoByPath['/'].title,
  },
  {
    path: 'products',
    component: CataloguePage,
    title: `Products | ${brand}`,
    data: {
      description:
        'Explore Surface Protection Film, Stretch Film, Shrink Film and BOPP Self-Adhesive Tape from FlexWrap Solution.',
    },
  },
  ...flexwrapSiteConfig.productCategories.flatMap((category): Routes => {
    const path = `products/${category.slug}`;
    const products = category.products ?? [];
    return [
      {
        path,
        component: CataloguePage,
        title: `${category.name} | ${brand}`,
        data: { category, description: category.description },
      },
      ...products.map((product) =>
        product.slug === category.slug
          ? { path: `${path}/${product.slug}`, pathMatch: 'full' as const, redirectTo: `/${path}` }
          : {
              path: `${path}/${product.slug}`,
              component: CataloguePage,
              title: `${product.name} | ${brand}`,
              data: {
                product,
                category,
                description: `Discuss availability and specifications for ${product.name} from ${brand}.`,
              },
            },
      ),
    ];
  }),
  ...informationPages.map(([path, heading, description]) => ({
    path,
    component: InformationPage,
    title: `${heading} | ${brand}`,
    data: { page: path, heading, description },
  })),
  { path: '404', ...notFound },
  { path: '**', ...notFound },
];

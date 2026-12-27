import type { Routes } from '@angular/router';
import type { PageLink, SeoPageData } from './config/seo-page-data';
import { flexwrapSiteConfig } from './config/site-config';
import { innerPageImages } from './content/inner-page-images';
import { productSeoMetadata } from './content/product-seo';
import { CataloguePage } from './presentation/corporate/pages/catalogue-page';
import { HomePage } from './presentation/corporate/pages/home-page';
import { InformationPage } from './presentation/corporate/pages/information-page';
import { NotFoundPage } from './presentation/corporate/pages/not-found-page';

const brand = flexwrapSiteConfig.company.name;
const notFound = { component: NotFoundPage, title: `Page not found | ${brand}` };
const productsPage: PageLink = { path: '/products', name: 'Products' };

function pageSeo(
  name: string,
  { title = name, description }: { title?: string; description: string | undefined },
  parents?: readonly PageLink[],
  items?: readonly PageLink[],
): SeoPageData {
  return { name, metadata: { title: `${title} | ${brand}`, description }, parents, items };
}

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
    data: {
      seo: { name: 'Home', metadata: flexwrapSiteConfig.seoByPath['/'] } satisfies SeoPageData,
    },
  },
  {
    path: 'products',
    component: CataloguePage,
    data: {
      hero: innerPageImages['products'],
      seo: pageSeo(
        productsPage.name,
        {
          description:
            'Explore Surface Protection Film, Stretch Film, Shrink Film and BOPP Self-Adhesive Tape from FlexWrap Solution.',
        },
        undefined,
        flexwrapSiteConfig.productCategories.map(({ slug, name }) => ({
          path: `/products/${slug}`,
          name,
        })),
      ),
    },
  },
  ...flexwrapSiteConfig.productCategories.flatMap((category): Routes => {
    const path = `products/${category.slug}`;
    const products = category.products ?? [];
    const categoryPage = { path: `/${path}`, name: category.name };
    return [
      {
        path,
        component: CataloguePage,
        data: {
          category,
          hero: innerPageImages[category.slug],
          seo: pageSeo(
            category.name,
            productSeoMetadata[category.slug] ?? { description: category.description },
            [productsPage],
            products.length > 1
              ? products.map(({ slug, name }) => ({ path: `/${path}/${slug}`, name }))
              : undefined,
          ),
        },
      },
      ...products.map((product) =>
        product.slug === category.slug
          ? { path: `${path}/${product.slug}`, pathMatch: 'full' as const, redirectTo: `/${path}` }
          : {
              path: `${path}/${product.slug}`,
              component: CataloguePage,
              data: {
                product,
                category,
                hero: innerPageImages[product.slug],
                seo: pageSeo(
                  product.name,
                  productSeoMetadata[product.slug] ?? { description: product.description },
                  [productsPage, categoryPage],
                ),
              },
            },
      ),
    ];
  }),
  ...informationPages.map(([path, heading, description]) => ({
    path,
    component: InformationPage,
    data: {
      page: path,
      heading,
      hero: innerPageImages[path],
      seo: pageSeo(heading, { description }),
    },
  })),
  { path: '404', ...notFound },
  { path: '**', ...notFound },
];

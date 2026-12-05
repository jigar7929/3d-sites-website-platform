import { flexwrapContent, flexwrapSiteConfig } from './site-config';

describe('FlexWrap client content', () => {
  it('keeps the approved categories and products with stable IDs and route-safe slugs', () => {
    const categories = flexwrapSiteConfig.productCategories;
    expect(categories.map(({ slug, products }) => [slug, products?.length])).toEqual([
      ['surface-protection-film', 4],
      ['stretch-film', 6],
      ['shrink-film', 1],
      ['bopp-self-adhesive-tape', 6],
    ]);
    expect(categories.find(({ slug }) => slug === 'shrink-film')?.products).toEqual([
      { id: 'shrink-standard', slug: 'shrink-film', name: 'Shrink Film' },
    ]);

    const entries = categories.flatMap((category) => [category, ...(category.products ?? [])]);
    expect(entries).toHaveLength(21);
    expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length);
    expect(entries.every(({ slug }) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))).toBe(true);
    expect(new Set(categories.map(({ slug }) => slug)).size).toBe(categories.length);

    for (const category of categories) {
      const products = category.products ?? [];
      expect(new Set(products.map(({ slug }) => slug)).size).toBe(products.length);
      expect(category.indicativeSpecifications?.length).toBeGreaterThan(0);
      expect(products.every(({ specifications, images }) => !specifications && !images)).toBe(true);
    }
  });

  it('prepares category navigation and the six mandatory quote fields', () => {
    const productsMenu = flexwrapSiteConfig.navigation.find(({ href }) => href === '/products');
    expect(productsMenu?.children?.map(({ href }) => href)).toEqual(
      flexwrapSiteConfig.productCategories.map(({ slug }) => `/products/${slug}`),
    );
    expect(
      flexwrapContent.quoteFields.filter(({ required }) => required).map(({ name }) => name),
    ).toEqual([
      'companyName',
      'contactPerson',
      'mobileNumber',
      'emailAddress',
      'country',
      'additionalMessage',
    ]);
  });
});

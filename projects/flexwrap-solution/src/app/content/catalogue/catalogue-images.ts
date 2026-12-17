import type { NavigationCardImage } from 'website-kit';

function illustration(slug: string): NavigationCardImage {
  return {
    src: `/images/catalogue/${slug}.webp`,
    width: 640,
    height: 416,
    credit: 'AI illustration',
  };
}

export const categoryImages: Readonly<Partial<Record<string, NavigationCardImage>>> = {
  '/products/surface-protection-film': illustration('surface-protection-film'),
  '/products/stretch-film': illustration('stretch-film'),
  '/products/shrink-film': illustration('shrink-film'),
  '/products/bopp-self-adhesive-tape': illustration('bopp-self-adhesive-tape'),
};

export const productImages: Readonly<Partial<Record<string, NavigationCardImage>>> = {
  'transparent-surface-protection-film': illustration('transparent-surface-protection-film'),
  'blue-surface-protection-film': illustration('blue-surface-protection-film'),
  'black-white-surface-protection-film': illustration('black-white-surface-protection-film'),
  'printed-surface-protection-film': illustration('printed-surface-protection-film'),
  'hand-stretch-film': illustration('hand-stretch-film'),
  'machine-stretch-film': illustration('machine-stretch-film'),
  'mini-stretch-film': illustration('mini-stretch-film'),
  'jumbo-stretch-film': illustration('jumbo-stretch-film'),
  'black-stretch-film': illustration('black-stretch-film'),
  'transparent-stretch-film': illustration('transparent-stretch-film'),
  'transparent-bopp-tape': illustration('transparent-bopp-tape'),
  'brown-bopp-tape': illustration('brown-bopp-tape'),
  'white-bopp-tape': illustration('white-bopp-tape'),
  'colored-bopp-tape': illustration('colored-bopp-tape'),
  'printed-bopp-tape': illustration('printed-bopp-tape'),
  'jumbo-bopp-rolls': illustration('jumbo-bopp-rolls'),
};

export const productsOverviewImage = illustration('products');

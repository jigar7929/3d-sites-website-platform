export interface InnerPageImage {
  readonly src: string;
  readonly illustrative: boolean;
}

const illustratedPages = [
  'about',
  'products',
  'industries',
  'export',
  'contact',
  'request-a-quote',
  'surface-protection-film',
  'transparent-surface-protection-film',
  'blue-surface-protection-film',
  'black-white-surface-protection-film',
  'printed-surface-protection-film',
  'stretch-film',
  'hand-stretch-film',
  'machine-stretch-film',
  'mini-stretch-film',
  'jumbo-stretch-film',
  'black-stretch-film',
  'transparent-stretch-film',
  'shrink-film',
  'bopp-self-adhesive-tape',
  'transparent-bopp-tape',
  'brown-bopp-tape',
  'white-bopp-tape',
  'colored-bopp-tape',
  'printed-bopp-tape',
  'jumbo-bopp-rolls',
];

export const innerPageImages: Readonly<Record<string, InnerPageImage>> = Object.fromEntries(
  illustratedPages.map((slug) => [slug, { src: `/images/hero/${slug}.webp`, illustrative: true }]),
);

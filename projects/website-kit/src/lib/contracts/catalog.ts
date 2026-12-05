import type { ImageAsset } from './image-asset';

export interface ProductSpecification {
  readonly label: string;
  readonly value: string | number;
  readonly unit?: string;
}

export interface ProductCategory {
  /** Stable identifier that can be retained when the name or slug changes. */
  readonly id: string;
  /** URL-friendly path segment. */
  readonly slug: string;
  readonly name: string;
  readonly description?: string;
  readonly applications?: readonly string[];
  /** Category guidance only. Individual product specifications are defined separately. */
  readonly indicativeSpecifications?: readonly ProductSpecification[];
  readonly products?: readonly Product[];
}

export interface Product {
  /** Stable identifier that can be retained when the name or slug changes. */
  readonly id: string;
  /** URL-friendly path segment within the category. */
  readonly slug: string;
  readonly name: string;
  readonly description?: string;
  readonly applications?: readonly string[];
  readonly images?: readonly ImageAsset[];
  readonly specifications?: readonly ProductSpecification[];
}

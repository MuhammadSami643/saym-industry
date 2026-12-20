import type { ProductDetailPage } from '../productDetailTypes';
import { HOODIES_PRODUCTS } from './hoodies';
import { FITNESS_PRODUCTS } from './fitness';
import { SPORTSWEAR_PRODUCTS } from './sportswear';
import { BOXING_PRODUCTS } from './boxing';
import { MMA_PRODUCTS } from './mma';
import { COMPRESSION_PRODUCTS } from './compression';
import { TRACKSUITS_PRODUCTS } from './tracksuits';
import { JEANS_PRODUCTS } from './jeans';
import { STREETWEAR_PRODUCTS } from './streetwear';
import { PRIVATE_LABEL_PRODUCTS } from './privateLabel';

export const ALL_PRODUCT_DETAILS: ProductDetailPage[] = [
  ...HOODIES_PRODUCTS,
  ...FITNESS_PRODUCTS,
  ...SPORTSWEAR_PRODUCTS,
  ...BOXING_PRODUCTS,
  ...MMA_PRODUCTS,
  ...COMPRESSION_PRODUCTS,
  ...TRACKSUITS_PRODUCTS,
  ...JEANS_PRODUCTS,
  ...STREETWEAR_PRODUCTS,
  ...PRIVATE_LABEL_PRODUCTS,
];

export {
  HOODIES_PRODUCTS,
  FITNESS_PRODUCTS,
  SPORTSWEAR_PRODUCTS,
  BOXING_PRODUCTS,
  MMA_PRODUCTS,
  COMPRESSION_PRODUCTS,
  TRACKSUITS_PRODUCTS,
  JEANS_PRODUCTS,
  STREETWEAR_PRODUCTS,
  PRIVATE_LABEL_PRODUCTS,
};

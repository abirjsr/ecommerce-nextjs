import { Injectable } from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import { slugify } from '../common/utils/slugify';

export interface Category {
  name: string;
  slug: string;
  productCount: number;
}

@Injectable()
export class CategoriesService {
  constructor(private readonly productsService: ProductsService) {}

  findAll(): Category[] {
    const counts = new Map<string, number>();
    for (const product of this.productsService.getAllRaw()) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, productCount]) => ({ name, slug: slugify(name), productCount }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
}

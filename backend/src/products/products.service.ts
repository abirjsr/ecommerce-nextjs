import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { slugify } from '../common/utils/slugify';
import seed from '../data/products.seed.json';

@Injectable()
export class ProductsService {
  private products: Product[] = (seed as Product[]).map((p) => ({ ...p }));
  private nextId = this.products.reduce((max, p) => Math.max(max, p.id), 0) + 1;

  findAll(query: QueryProductDto) {
    const { search, category, minPrice, maxPrice, sortBy = 'id', order = 'asc', page = 1, limit = 12 } = query;

    let items = [...this.products];

    if (search) {
      const term = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          (p.descripTion ?? '').toLowerCase().includes(term),
      );
    }

    if (category) {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (minPrice !== undefined) {
      items = items.filter((p) => parseFloat(p.price) >= minPrice);
    }

    if (maxPrice !== undefined) {
      items = items.filter((p) => parseFloat(p.price) <= maxPrice);
    }

    items.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'price') cmp = parseFloat(a.price) - parseFloat(b.price);
      else if (sortBy === 'title') cmp = a.title.localeCompare(b.title);
      else cmp = a.id - b.id;
      return order === 'asc' ? cmp : -cmp;
    });

    const total = items.length;
    const start = (page - 1) * limit;
    const data = items.slice(start, start + limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  findOne(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException(`Product #${id} not found`);
    return product;
  }

  findBySlug(slug: string): Product {
    const product = this.products.find((p) => p.slug === slug);
    if (!product) throw new NotFoundException(`Product "${slug}" not found`);
    return product;
  }

  create(dto: CreateProductDto): Product {
    const product: Product = {
      id: this.nextId++,
      slug: dto.slug?.trim() || slugify(dto.title),
      image: dto.image ?? '',
      bannerImg: dto.bannerImg ?? dto.image ?? '',
      category: dto.category,
      title: dto.title,
      author: dto.author ?? 'Admin',
      publishedDate:
        dto.publishedDate ??
        new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }),
      price: dto.price,
      descripTion: dto.descripTion ?? '',
    };
    this.products.push(product);
    return product;
  }

  update(id: number, dto: UpdateProductDto): Product {
    const product = this.findOne(id);
    Object.assign(product, dto);
    if (dto.title && !dto.slug) {
      product.slug = slugify(dto.title);
    }
    return product;
  }

  remove(id: number): { deleted: true; id: number } {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) throw new NotFoundException(`Product #${id} not found`);
    this.products.splice(index, 1);
    return { deleted: true, id };
  }

  // Used by the categories module to derive categories from products.
  getAllRaw(): Product[] {
    return this.products;
  }
}

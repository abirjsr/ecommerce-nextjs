import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductsService } from '../products/products.service';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart-item.dto';

export interface CartLine {
  productId: number;
  slug: string;
  title: string;
  image: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

@Injectable()
export class CartService {
  // userId -> Map<productId, quantity>
  private carts = new Map<string, Map<number, number>>();

  constructor(private readonly productsService: ProductsService) {}

  private getRaw(userId: string): Map<number, number> {
    if (!this.carts.has(userId)) this.carts.set(userId, new Map());
    return this.carts.get(userId)!;
  }

  getCart(userId: string) {
    const raw = this.getRaw(userId);
    const lines: CartLine[] = [];
    for (const [productId, quantity] of raw.entries()) {
      const product = this.productsService.findOne(productId);
      const price = parseFloat(product.price);
      lines.push({
        productId,
        slug: product.slug,
        title: product.title,
        image: product.image,
        price,
        quantity,
        lineTotal: +(price * quantity).toFixed(2),
      });
    }
    lines.sort((a, b) => a.productId - b.productId);
    const subtotal = +lines.reduce((sum, l) => sum + l.lineTotal, 0).toFixed(2);
    const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
    return { items: lines, subtotal, itemCount };
  }

  addItem(userId: string, dto: AddCartItemDto) {
    // Validate the product exists first
    this.productsService.findOne(dto.productId);
    const raw = this.getRaw(userId);
    raw.set(dto.productId, (raw.get(dto.productId) ?? 0) + dto.quantity);
    return this.getCart(userId);
  }

  updateItem(userId: string, productId: number, dto: UpdateCartItemDto) {
    const raw = this.getRaw(userId);
    if (!raw.has(productId)) throw new NotFoundException('Item not in cart');
    raw.set(productId, dto.quantity);
    return this.getCart(userId);
  }

  removeItem(userId: string, productId: number) {
    const raw = this.getRaw(userId);
    if (!raw.delete(productId)) throw new NotFoundException('Item not in cart');
    return this.getCart(userId);
  }

  clear(userId: string) {
    this.carts.set(userId, new Map());
    return this.getCart(userId);
  }
}

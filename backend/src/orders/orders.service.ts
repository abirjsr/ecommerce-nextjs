import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderStatus } from './entities/order.entity';

const FLAT_SHIPPING = 10;
const TAX_RATE = 0.08;

@Injectable()
export class OrdersService {
  private orders: Order[] = [];

  constructor(private readonly cartService: CartService) {}

  create(userId: string, dto: CreateOrderDto): Order {
    const cart = this.cartService.getCart(userId);
    if (cart.items.length === 0) {
      throw new BadRequestException('Cannot place an order with an empty cart');
    }

    const subtotal = cart.subtotal;
    const shipping = FLAT_SHIPPING;
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const total = +(subtotal + shipping + tax).toFixed(2);

    const order: Order = {
      id: uuid(),
      orderNumber: this.generateOrderNumber(),
      userId,
      items: cart.items,
      subtotal,
      shipping,
      tax,
      total,
      status: 'pending',
      shippingAddress: dto.shippingAddress,
      paymentMethod: dto.paymentMethod ?? 'card',
      createdAt: new Date().toISOString(),
    };

    this.orders.push(order);
    // Empty the cart after a successful checkout
    this.cartService.clear(userId);
    return order;
  }

  findAllForUser(userId: string): Order[] {
    return this.orders
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findOneForUser(userId: string, id: string): Order {
    const order = this.orders.find((o) => o.id === id && o.userId === userId);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  updateStatus(userId: string, id: string, status: OrderStatus): Order {
    const order = this.findOneForUser(userId, id);
    order.status = status;
    return order;
  }

  private generateOrderNumber(): string {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `ORD-${ts}-${rand}`;
  }
}

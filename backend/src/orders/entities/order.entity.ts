import { CartLine } from '../../cart/cart.service';
import { ShippingAddressDto } from '../dto/create-order.dto';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  items: CartLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  shippingAddress: ShippingAddressDto;
  paymentMethod: string;
  createdAt: string;
}

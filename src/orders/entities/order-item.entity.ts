import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() orderId: string;
  @Column() productId: string;
  @Column() quantity: number;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) unitPrice: number;
  @ManyToOne(() => Order, (o) => o.items) @JoinColumn({ name: 'orderId' }) order: Order;
  @ManyToOne(() => Product, (p) => p.orderItems) @JoinColumn({ name: 'productId' }) product: Product;
}

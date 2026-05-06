import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { CartItem } from '../../cart/entities/cart-item.entity';
import { OrderItem } from '../../orders/entities/order-item.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) price: number;
  @Column({ default: 0 }) stock: number;
  @Column({ type: 'simple-array', default: '' }) images: string[];
  @Column({ nullable: true }) categoryId: string;
  @Column({ default: true }) isActive: boolean;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
  @ManyToOne(() => Category, (c) => c.products, { nullable: true }) @JoinColumn({ name: 'categoryId' }) category: Category;
  @OneToMany(() => CartItem, (ci) => ci.product) cartItems: CartItem[];
  @OneToMany(() => OrderItem, (oi) => oi.product) orderItems: OrderItem[];
}

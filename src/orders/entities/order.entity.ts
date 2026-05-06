import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() userId: string;
  @Column({ type: 'enum', enum: ['pending','paid','processing','shipped','delivered','cancelled'], default: 'pending' }) status: string;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) totalAmount: number;
  @Column({ nullable: true }) stripePaymentIntentId: string;
  @Column({ type: 'jsonb', nullable: true }) shippingAddress: any;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
  @ManyToOne(() => User, (u) => u.orders) @JoinColumn({ name: 'userId' }) user: User;
  @OneToMany(() => OrderItem, (oi) => oi.order, { cascade: true }) items: OrderItem[];
}

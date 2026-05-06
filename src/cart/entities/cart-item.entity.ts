import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Cart } from './cart.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('cart_items')
@Unique(['cartId', 'productId'])
export class CartItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() cartId: string;
  @Column() productId: string;
  @Column() quantity: number;
  @ManyToOne(() => Cart, (c) => c.items, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'cartId' }) cart: Cart;
  @ManyToOne(() => Product, (p) => p.cartItems) @JoinColumn({ name: 'productId' }) product: Product;
}

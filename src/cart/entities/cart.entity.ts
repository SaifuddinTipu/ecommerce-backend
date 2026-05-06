import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { CartItem } from './cart-item.entity';

@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) userId: string;
  @UpdateDateColumn() updatedAt: Date;
  @OneToOne(() => User) @JoinColumn({ name: 'userId' }) user: User;
  @OneToMany(() => CartItem, (ci) => ci.cart, { cascade: true }) items: CartItem[];
}

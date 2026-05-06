import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, OneToMany } from 'typeorm';
import { Product } from '../../products/entities/product.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) name: string;
  @Index() @Column({ unique: true }) slug: string;
  @Column({ nullable: true }) description: string;
  @CreateDateColumn() createdAt: Date;
  @OneToMany(() => Product, (p) => p.category) products: Product[];
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { ProductsService } from '../products/products.service';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem) private readonly itemRepo: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getOrCreateCart(userId: string) {
    let cart = await this.cartRepo.findOne({ where: { userId }, relations: ['items', 'items.product'] });
    if (!cart) cart = await this.cartRepo.save(this.cartRepo.create({ userId }));
    return cart;
  }

  getCart(userId: string) {
    return this.cartRepo.findOne({ where: { userId }, relations: ['items', 'items.product'] });
  }

  async addItem(userId: string, productId: string, quantity: number) {
    const product = await this.productsService.findOne(productId);
    if (!product.isActive) throw new BadRequestException('Product unavailable');
    if (product.stock < quantity) throw new BadRequestException('Insufficient stock');
    const cart = await this.getOrCreateCart(userId);
    let item = await this.itemRepo.findOne({ where: { cartId: cart.id, productId } });
    if (item) { item.quantity += quantity; await this.itemRepo.save(item); }
    else await this.itemRepo.save(this.itemRepo.create({ cartId: cart.id, productId, quantity }));
    return this.getCart(userId);
  }

  async updateItem(userId: string, productId: string, quantity: number) {
    if (quantity <= 0) return this.removeItem(userId, productId);
    const product = await this.productsService.findOne(productId);
    if (product.stock < quantity) throw new BadRequestException('Insufficient stock');
    const cart = await this.getOrCreateCart(userId);
    await this.itemRepo.update({ cartId: cart.id, productId }, { quantity });
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    const cart = await this.getOrCreateCart(userId);
    await this.itemRepo.delete({ cartId: cart.id, productId });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.cartRepo.findOne({ where: { userId } });
    if (cart) await this.itemRepo.delete({ cartId: cart.id });
  }

  calculateTotal(items: CartItem[]) {
    return items.reduce((sum, item) => sum + item.quantity * Number(item.product?.price || 0), 0);
  }
}

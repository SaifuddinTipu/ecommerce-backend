import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly itemRepo: Repository<OrderItem>,
    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
    private readonly dataSource: DataSource,
  ) {}

  async createFromCart(userId: string, shippingAddress: any) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const cart = await this.cartService.getCart(userId);
      if (!cart || !cart.items?.length) throw new BadRequestException('Cart is empty');

      for (const item of cart.items) {
        if (item.product.stock < item.quantity)
          throw new BadRequestException(`Insufficient stock for ${item.product.name}`);
      }

      const totalAmount = this.cartService.calculateTotal(cart.items);
      const order = queryRunner.manager.create(Order, { userId, totalAmount, shippingAddress, status: 'pending' });
      await queryRunner.manager.save(order);

      for (const item of cart.items) {
        await queryRunner.manager.save(queryRunner.manager.create(OrderItem, {
          orderId: order.id, productId: item.productId,
          quantity: item.quantity, unitPrice: item.product.price,
        }));
        await this.productsService.updateStock(item.productId, -item.quantity, queryRunner);
      }

      await this.cartService.clearCart(userId);
      await queryRunner.commitTransaction();
      return this.orderRepo.findOne({ where: { id: order.id }, relations: ['items'] });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  findByUser(userId: string) {
    return this.orderRepo.find({ where: { userId }, relations: ['items', 'items.product'], order: { createdAt: 'DESC' } });
  }

  async findOne(id: string, userId: string) {
    const order = await this.orderRepo.findOne({ where: { id }, relations: ['items', 'items.product'] });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new ForbiddenException();
    return order;
  }

  findAllAdmin(page = 1, limit = 20) {
    return this.orderRepo.findAndCount({ relations: ['user'], order: { createdAt: 'DESC' }, skip: (page - 1) * limit, take: limit });
  }

  async updateStatus(id: string, status: string) {
    await this.orderRepo.update(id, { status });
    return this.orderRepo.findOne({ where: { id } });
  }
}

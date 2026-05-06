import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { OrdersService } from './orders.service';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let cartService: { getCart: jest.Mock; calculateTotal: jest.Mock; clearCart: jest.Mock };
  let productsService: { updateStock: jest.Mock };
  let qr: any;

  beforeEach(async () => {
    qr = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        create: jest.fn((_, data: any) => ({ ...data, id: 'order-1' })),
        save: jest.fn().mockResolvedValue({}),
      },
    };

    cartService = { getCart: jest.fn(), calculateTotal: jest.fn().mockReturnValue(100), clearCart: jest.fn() };
    productsService = { updateStock: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: getRepositoryToken(Order),
          useValue: { findOne: jest.fn().mockResolvedValue({ id: 'order-1', items: [] }) },
        },
        { provide: getRepositoryToken(OrderItem), useValue: {} },
        { provide: CartService, useValue: cartService },
        { provide: ProductsService, useValue: productsService },
        { provide: DataSource, useValue: { createQueryRunner: jest.fn().mockReturnValue(qr) } },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('throws BadRequestException when cart is empty', async () => {
    cartService.getCart.mockResolvedValue({ items: [] });
    await expect(service.createFromCart('user-1', {})).rejects.toThrow(BadRequestException);
    expect(qr.rollbackTransaction).toHaveBeenCalled();
  });

  it('throws BadRequestException when stock is insufficient', async () => {
    cartService.getCart.mockResolvedValue({
      items: [{ productId: 'p1', quantity: 10, product: { name: 'Widget', price: 10, stock: 5 } }],
    });
    await expect(service.createFromCart('user-1', {})).rejects.toThrow(BadRequestException);
    expect(qr.rollbackTransaction).toHaveBeenCalled();
  });

  it('calls updateStock for each cart item', async () => {
    cartService.getCart.mockResolvedValue({
      items: [{ productId: 'p1', quantity: 2, product: { name: 'A', price: 10, stock: 5 } }],
    });
    cartService.clearCart.mockResolvedValue(undefined);
    await service.createFromCart('user-1', {});
    expect(productsService.updateStock).toHaveBeenCalledWith('p1', -2, qr);
  });

  it('rolls back transaction on unexpected error', async () => {
    cartService.getCart.mockRejectedValue(new Error('DB error'));
    await expect(service.createFromCart('user-1', {})).rejects.toThrow('DB error');
    expect(qr.rollbackTransaction).toHaveBeenCalled();
  });
});

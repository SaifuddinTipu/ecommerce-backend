import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';
import { Order } from '../orders/entities/order.entity';
import { NotificationsProducer } from '../notifications/notifications.producer';
import { User } from '../users/entities/user.entity';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly notificationsProducer: NotificationsProducer,
  ) {
    this.stripe = new Stripe(config.get('STRIPE_SECRET_KEY') as string, { apiVersion: '2025-04-30.basil' });
  }

  async createPaymentIntent(orderId: string, userId: string) {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.userId !== userId) throw new BadRequestException('Not your order');
    if (order.status !== 'pending') throw new BadRequestException('Order already processed');

    const pi = await this.stripe.paymentIntents.create({
      amount: Math.round(Number(order.totalAmount) * 100),
      currency: 'usd',
      metadata: { orderId, userId },
    });

    await this.orderRepo.update(orderId, { stripePaymentIntentId: pi.id });
    return { clientSecret: pi.client_secret };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, this.config.get('STRIPE_WEBHOOK_SECRET') as string);
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object as Stripe.PaymentIntent;
      const order = await this.orderRepo.findOne({ where: { stripePaymentIntentId: pi.id }, relations: ['items'] });
      if (order) {
        await this.orderRepo.update(order.id, { status: 'paid' });
        const user = await this.userRepo.findOne({ where: { id: order.userId } });
        if (user) await this.notificationsProducer.addOrderConfirmationJob(order, user);
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object as Stripe.PaymentIntent;
      const order = await this.orderRepo.findOne({ where: { stripePaymentIntentId: pi.id } });
      if (order) await this.orderRepo.update(order.id, { status: 'cancelled' });
    }
  }
}

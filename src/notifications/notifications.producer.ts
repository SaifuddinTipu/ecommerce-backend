import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class NotificationsProducer {
  constructor(@InjectQueue('notifications') private readonly queue: Queue) {}

  addOrderConfirmationJob(order: any, user: any) {
    return this.queue.add('order-confirmation', {
      orderId: order.id,
      userEmail: user.email,
      userName: user.name,
      totalAmount: order.totalAmount,
      orderItems: order.items,
    });
  }
}

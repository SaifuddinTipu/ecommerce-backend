import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import * as nodemailer from 'nodemailer';

@Processor('notifications')
export class NotificationsConsumer extends WorkerHost {
  async process(job: Job) {
    if (job.name !== 'order-confirmation') return;
    const { userEmail, userName, orderId, totalAmount } = job.data;
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: userEmail,
      subject: 'Order Confirmed',
      html: `<h1>Order Confirmed</h1><p>Hi ${userName}, your order #${orderId} for $${totalAmount} has been confirmed.</p>`,
    });
  }
}

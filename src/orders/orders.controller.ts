import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('orders') @ApiOperation({ summary: 'Create order from cart' })
  create(@CurrentUser() user: any, @Body() body: { shippingAddress: any }) {
    return this.ordersService.createFromCart(user.userId, body.shippingAddress);
  }

  @Get('orders') @ApiOperation({ summary: 'My orders' })
  findAll(@CurrentUser() user: any) { return this.ordersService.findByUser(user.userId); }

  @Get('orders/:id') @ApiOperation({ summary: 'Get order' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) { return this.ordersService.findOne(id, user.userId); }

  @Get('admin/orders') @UseGuards(RolesGuard) @Roles('admin') @ApiOperation({ summary: 'All orders (admin)' })
  findAllAdmin(@Query('page') page: number, @Query('limit') limit: number) { return this.ordersService.findAllAdmin(page, limit); }

  @Patch('admin/orders/:id/status') @UseGuards(RolesGuard) @Roles('admin') @ApiOperation({ summary: 'Update order status (admin)' })
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) { return this.ordersService.updateStatus(id, body.status); }
}

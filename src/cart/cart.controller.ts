import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get() @ApiOperation({ summary: 'Get cart' })
  getCart(@CurrentUser() user: any) { return this.cartService.getCart(user.userId); }

  @Post('items') @ApiOperation({ summary: 'Add item' })
  addItem(@CurrentUser() user: any, @Body() body: { productId: string; quantity: number }) {
    return this.cartService.addItem(user.userId, body.productId, body.quantity);
  }

  @Patch('items/:productId') @ApiOperation({ summary: 'Update item quantity' })
  updateItem(@CurrentUser() user: any, @Param('productId') productId: string, @Body() body: { quantity: number }) {
    return this.cartService.updateItem(user.userId, productId, body.quantity);
  }

  @Delete('items/:productId') @ApiOperation({ summary: 'Remove item' })
  removeItem(@CurrentUser() user: any, @Param('productId') productId: string) {
    return this.cartService.removeItem(user.userId, productId);
  }

  @Delete() @ApiOperation({ summary: 'Clear cart' })
  clearCart(@CurrentUser() user: any) { return this.cartService.clearCart(user.userId); }
}

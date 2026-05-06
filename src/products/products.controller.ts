import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get() @ApiOperation({ summary: 'List products' })
  findAll(@Query() query: any) { return this.productsService.findAll(query); }

  @Get(':id') @ApiOperation({ summary: 'Get product' })
  findOne(@Param('id') id: string) { return this.productsService.findOne(id); }

  @Post() @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @ApiBearerAuth() @ApiOperation({ summary: 'Create product (admin)' })
  @UseInterceptors(FilesInterceptor('images', 5))
  create(@Body() dto: CreateProductDto, @UploadedFiles() files: Express.Multer.File[]) {
    return this.productsService.create(dto, files);
  }

  @Patch(':id') @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @ApiBearerAuth() @ApiOperation({ summary: 'Update product (admin)' })
  @UseInterceptors(FilesInterceptor('images', 5))
  update(@Param('id') id: string, @Body() dto: any, @UploadedFiles() files: Express.Multer.File[]) {
    return this.productsService.update(id, dto, files);
  }

  @Delete(':id') @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @ApiBearerAuth() @ApiOperation({ summary: 'Delete product (admin)' })
  remove(@Param('id') id: string) { return this.productsService.remove(id); }
}

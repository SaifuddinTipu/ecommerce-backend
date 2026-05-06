import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { Product } from './entities/product.entity';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
    private readonly storage: StorageService,
  ) {}

  async create(dto: any, files: Express.Multer.File[] = []) {
    const images = await Promise.all(files.map((f) => this.storage.uploadImage(f.buffer, f.originalname)));
    return this.repo.save(this.repo.create({ ...dto, images }));
  }

  async findAll(query: any) {
    const qb = this.repo.createQueryBuilder('p').where('p.isActive = true');
    if (query.categoryId) qb.andWhere('p.categoryId = :cid', { cid: query.categoryId });
    if (query.priceMin) qb.andWhere('p.price >= :min', { min: query.priceMin });
    if (query.priceMax) qb.andWhere('p.price <= :max', { max: query.priceMax });
    if (query.search) qb.andWhere('p.name ILIKE :s', { s: `%${query.search}%` });
    const page = Math.max(1, parseInt(query.page || '1'));
    const limit = Math.min(100, parseInt(query.limit || '20'));
    qb.skip((page - 1) * limit).take(limit).orderBy('p.createdAt', 'DESC');
    const [products, total] = await qb.getManyAndCount();
    return { products, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const p = await this.repo.findOne({ where: { id, isActive: true } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  async update(id: string, dto: any, files: Express.Multer.File[] = []) {
    const product = await this.findOne(id);
    if (files.length) {
      const images = await Promise.all(files.map((f) => this.storage.uploadImage(f.buffer, f.originalname)));
      product.images = images;
    }
    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    product.isActive = false;
    await this.repo.save(product);
  }

  async updateStock(productId: string, delta: number, queryRunner: QueryRunner) {
    await queryRunner.query('UPDATE products SET stock = stock + $1 WHERE id = $2', [delta, productId]);
  }
}

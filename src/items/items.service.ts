import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ItemEntity } from './item.entity';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(ItemEntity)
    private readonly repo: Repository<ItemEntity>,
  ) {}

  findAll() {
    return this.repo.find();
  }

  async findOne(id: string) {
    const item = await this.repo.findOne({ where: { id } });
    if (!item) {
      throw new NotFoundException('Товар не знайдено');
    }
    return item;
  }

  create(dto: CreateItemDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: string, dto: UpdateItemDto) {
    const item = await this.findOne(id);
    return this.repo.save(Object.assign(item, dto));
  }

  async remove(id: string) {
    await this.repo.remove(await this.findOne(id));
  }
}

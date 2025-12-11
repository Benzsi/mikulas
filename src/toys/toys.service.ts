import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateToyDto } from './dto/create-toy.dto';
import { UpdateToyDto } from './dto/update-toy.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class ToysService {
  constructor(private readonly db: PrismaService) {}

  async create(createToyDto: CreateToyDto) {
    return await this.db.toy.create({
      data: createToyDto,
      include: {
        children: true
      }
    });
  }

  async findAll() {
    return await this.db.toy.findMany({
      include: {
        children: true
      }
    });
  }

  async findOne(id: number) {
    const toy = await this.db.toy.findUnique({
      where: { id },
      include: {
        children: true
      }
    });
    
    if (!toy) {
      throw new NotFoundException(`Toy with ID ${id} not found`);
    }
    
    return toy;
  }

  async update(id: number, updateToyDto: UpdateToyDto) {
    const toy = await this.findOne(id);
    
    return await this.db.toy.update({
      where: { id },
      data: updateToyDto,
      include: {
        children: true
      }
    });
  }

  async remove(id: number) {
    const toy = await this.findOne(id);
    
    return await this.db.toy.delete({
      where: { id }
    });
  }

  async assignToyToChild(toyId: number, childId: number) {
    const toy = await this.findOne(toyId);
    
    return await this.db.toy.update({
      where: { id: toyId },
      data: {
        children: {
          connect: { id: childId }
        }
      },
      include: {
        children: true
      }
    });
  }

  async removeToyFromChild(toyId: number, childId: number) {
    const toy = await this.findOne(toyId);
    
    return await this.db.toy.update({
      where: { id: toyId },
      data: {
        children: {
          disconnect: { id: childId }
        }
      },
      include: {
        children: true
      }
    });
  }
}

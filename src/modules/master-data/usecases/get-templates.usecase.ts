import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AssessmentTemplate } from 'src/entities/assessment-template.entity';
import RedisClient from 'src/libraries/redis';

@Injectable()
export class GetTemplatesUseCase {
  private redisClient: RedisClient;

  constructor(
    @InjectRepository(AssessmentTemplate)
    private readonly templateRepo: Repository<AssessmentTemplate>,
  ) {
    this.redisClient = new RedisClient();
  }

  async execute() {
    const cacheKey = 'MASTER_DATA_TEMPLATES';
    
    // 1. Coba ambil dari Redis (dengan fail-safe)
    try {
      const cachedData = await this.redisClient.get(cacheKey);
      if (cachedData) {
        return JSON.parse(cachedData);
      }
    } catch (error) {
      console.warn(`[Redis Cache Error] Failed to get cache for ${cacheKey}, falling back to DB:`, error.message);
    }

    // 2. Jika kosong / Redis error, ambil dari Database
    const templates = await this.templateRepo.find({
      where: { is_active: true },
      select: {
        id: true,
        template_code: true,
        template_name: true,
        product_type: true,
        version: true,
        description: true,
      },
      order: {
        template_name: 'ASC',
      },
    });

    // 3. Simpan ke Redis untuk request selanjutnya (dengan fail-safe)
    try {
      // Cache for 1 hour (3600 seconds)
      await this.redisClient.set(cacheKey, JSON.stringify(templates), 3600);
    } catch (error) {
      console.warn(`[Redis Cache Error] Failed to set cache for ${cacheKey}:`, error.message);
    }

    return templates;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';

import { AuditLog } from '../../entities/audit-log.entity';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>,
  ) {}

  async log(data: Partial<AuditLog>): Promise<void> {
    try {
      const auditLog = this.auditLogRepo.create(data);
      await this.auditLogRepo.save(auditLog);
    } catch (error) {
      console.error('Failed to save audit log:', error);
    }
  }

  async findAll(page: number, limit: number, search: string, action?: string, entity?: string) {
    const skip = (page - 1) * limit;
    
    const query = this.auditLogRepo.createQueryBuilder('log')
      .orderBy('log.created_at', 'DESC');

    if (search) {
      query.andWhere('(log.user_name ILIKE :search OR log.entity_name ILIKE :search)', { search: `%${search}%` });
    }

    if (action) {
      query.andWhere('log.action = :action', { action });
    }

    if (entity) {
      query.andWhere('log.entity_name = :entity', { entity });
    }

    const [data, total] = await query
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        total_page: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const log = await this.auditLogRepo.findOne({ where: { id } });
    if (!log) throw new NotFoundException('Audit log not found');
    return log;
  }
}

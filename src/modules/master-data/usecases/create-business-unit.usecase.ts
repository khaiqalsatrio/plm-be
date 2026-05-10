import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MasterBusinessUnit } from 'src/entities/master-business-unit.entity';

import { BusinessUnitDto } from '../dto/master-data.dto';

@Injectable()
export class CreateBusinessUnitUseCase {
  constructor(
    @InjectRepository(MasterBusinessUnit)
    private readonly businessUnitRepository: Repository<MasterBusinessUnit>,
  ) {}

  async execute(dto: BusinessUnitDto, logged: any) {
    const existing = await this.businessUnitRepository.findOne({
      where: { code: dto.code },
    });

    if (existing) {
      throw new BadRequestException(`Business Unit dengan kode ${dto.code} sudah ada`);
    }

    const businessUnit = this.businessUnitRepository.create({
      code: dto.code,
      name: dto.name,
      description: dto.description,
      is_active: dto.is_active ?? true,
    });

    return await this.businessUnitRepository.save(businessUnit);
  }
}

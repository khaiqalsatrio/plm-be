import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MasterBusinessUnit } from 'src/entities/master-business-unit.entity';

import { BusinessUnitDto } from '../dto/master-data.dto';

@Injectable()
export class UpdateBusinessUnitUseCase {
  constructor(
    @InjectRepository(MasterBusinessUnit)
    private readonly businessUnitRepository: Repository<MasterBusinessUnit>,
  ) {}

  async execute(id: string, dto: BusinessUnitDto, logged: any) {
    const businessUnit = await this.businessUnitRepository.findOne({
      where: { id },
    });

    if (!businessUnit) {
      throw new NotFoundException(`Business Unit dengan ID ${id} tidak ditemukan`);
    }

    businessUnit.code = dto.code;
    businessUnit.name = dto.name;
    businessUnit.description = dto.description ?? businessUnit.description;
    
    if (dto.is_active !== undefined) {
      businessUnit.is_active = dto.is_active;
    }

    return await this.businessUnitRepository.save(businessUnit);
  }
}

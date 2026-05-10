import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MasterBusinessUnit } from 'src/entities/master-business-unit.entity';

@Injectable()
export class DeleteBusinessUnitUseCase {
  constructor(
    @InjectRepository(MasterBusinessUnit)
    private readonly businessUnitRepository: Repository<MasterBusinessUnit>,
  ) {}

  async execute(id: string, logged: any) {
    const businessUnit = await this.businessUnitRepository.findOne({
      where: { id },
    });

    if (!businessUnit) {
      throw new NotFoundException(`Business Unit dengan ID ${id} tidak ditemukan`);
    }

    await this.businessUnitRepository.remove(businessUnit);
    return { id };
  }
}

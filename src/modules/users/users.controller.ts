import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ILike } from 'typeorm';

import { ADMIN, JWT_ACCESS_TOKEN, PRODUCT_OWNER } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { Roles } from 'src/guards/roles.decorator';
import { RolesGuard } from 'src/guards/roles.guard';
import { PaginateDto } from 'src/libraries/common/search.dto';
import logger from 'src/libraries/logger';
import { respond } from 'src/libraries/respond';

import { UserDto, CreateUserDto, UpdateUserDto } from './dto/form.dto';
import { CreateUserUseCase } from './usecases/create-user.usecase';
import { DeleteUserUseCase } from './usecases/delete-user.usecase';
import { GetUserUseCase } from './usecases/get-user.usecase';
import { UpdateUserUseCase } from './usecases/update-user.usecase';
import { User } from '../../entities/user.entity';


@ApiTags('Ruang Kerja Admin (User)')
@ApiBearerAuth(JWT_ACCESS_TOKEN)
@Controller({ version: '1', path: 'users' })
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Tambah User', description: 'Membuat user baru dengan password default' })
  async create(@Res() res, @Body() createUserDto: CreateUserDto): Promise<User> {
    try {
      const logged = res.locals.logged;
      const data : any = await this.createUserUseCase.execute(createUserDto, logged);
      return respond(res, 201, true, MessageHandler.SUC001, data?.data, data?.meta);
    } catch (error) {
      logger.error('[USER] ERROR', error);
      if (error.message) {
        return respond(res, 400, false, error.message);
      }
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Ubah User', description: 'Mengubah informasi profil atau role user' })
  async update(@Res() res, @Param('id') id: string, @Body() body: UpdateUserDto): Promise<any> {
    try {
      const logged = res.locals.logged;
      const data = await this.updateUserUseCase.execute(id, body, logged);
      return respond(res, 200, true, MessageHandler.SUC002, data);
    } catch (error) {
      logger.error('[USER] ERROR', error);
      if (error.message) {
        return respond(res, 400, false, error.message);
      }
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Get()
  @ApiProperty({ type: () => PaginateDto })
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN, PRODUCT_OWNER)
  @ApiOperation({ summary: 'Daftar User', description: 'Menampilkan daftar user dengan fitur pencarian dan filter role' })
  async findAll(@Res() res, @Query() query: PaginateDto): Promise<any[]> {
    try {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const search = query.search;
    const role = query.role;
      const whereCondition: any = {};
      if (search) {
        Object.assign(whereCondition, {
          name: ILike(`%${search}%`),
        });
      }
      if (role) {
        Object.assign(whereCondition, {
          role: role,
        });
      }
      const logged = res.locals.logged;
      const data: any = await this.getUserUseCase.paginate(page, limit, whereCondition, logged);
      return respond(res, 200, true, MessageHandler.SUC000, data.data, data.meta);
    } catch (error) {
      logger.error('[USER] ERROR', error);
      if (error.message) {
        return respond(res, 400, false, error.message);
      }
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Detail User', description: 'Mendapatkan informasi detail user berdasarkan ID' })
  async findOne(@Res() res, @Param('id') id: string): Promise<User> {
    try {
      const logged = res.locals.logged;
      const data = await this.getUserUseCase.findOne(id, logged);
      return respond(res, 200, true, MessageHandler.SUC000, data);
    } catch (error) {
      logger.error('[USER] ERROR', error);
      if (error.message) {
        return respond(res, 400, false, error.message);
      }
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(ADMIN)
  @ApiOperation({ summary: 'Hapus User', description: 'Menghapus user secara permanen dari sistem' })
  async remove(@Res() res, @Param('id') id: string): Promise<void> {
    try {
      const logged = res.locals.logged;
      const data = await this.deleteUserUseCase.execute(id, logged);
      return respond(res, 200, true, MessageHandler.SUC003, data);
    } catch (error) {
      logger.error('[USER] ERROR', error);
      if (error.message) {
        return respond(res, 400, false, error.message);
      }
      return respond(res, 500, false, MessageHandler.ERR000);
    }
  }
}

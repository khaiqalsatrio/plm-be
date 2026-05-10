import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { encryptText, hashText } from 'pii-cyclops';
import { Repository } from 'typeorm';

import Constant from 'src/common/constant';
import { PII_ENCRYPTION_KEY } from 'src/common/constant/constant';
import MessageHandler from 'src/common/message';
import { User } from 'src/entities/user.entity';
import { Common } from 'src/libraries/common';

@Injectable()
export class RegisterUseCase {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) { }

    async doRegister(registerDto: any): Promise<User> {

        const normalizedEmail = registerDto.email?.trim().toLowerCase();
        const email_hash = hashText(normalizedEmail);
        const check = await this.userRepository.findOne({
            where: { email_hash },
        });

        if (check) {
            throw new Error(MessageHandler.ERR006);
        }

        const name = registerDto.name;
        const email = encryptText(normalizedEmail, PII_ENCRYPTION_KEY).encrypted;
        const phone = encryptText(registerDto.phone, PII_ENCRYPTION_KEY).encrypted;
        const address = encryptText(registerDto.address, PII_ENCRYPTION_KEY).encrypted;
        const user = new User();

        user.name = name;
        user.email = email;
        user.phone = phone;
        user.address = address;
        user.email_hash = email_hash;
        user.avatar = Constant.DEFAULT_AVATAR;
        user.password = await new Common().hashPassword(registerDto.password);
        const saved = await this.userRepository.save(user);
        delete saved.password;
        return saved;

    }
}

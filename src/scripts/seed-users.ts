import * as bcrypt from 'bcrypt';
import { encryptText, hashText } from 'pii-cyclops';
import { DataSource } from 'typeorm';

import Constant from '../common/constant';
import { PII_ENCRYPTION_KEY } from '../common/constant/constant';
import { MasterBusinessUnit } from '../entities/master-business-unit.entity';
import { User } from '../entities/user.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: Constant.DB_HOST,
    port: Constant.DB_PORT,
    username: Constant.DB_USER,
    password: Constant.DB_PASSWORD,
    database: Constant.DB_NAME,
    entities: [User, MasterBusinessUnit],
    synchronize: false,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection initialized');

    const userRepo = dataSource.getRepository(User);

    const usersToSeed = [
      { name: 'Admin System', email: 'admin@example.com', role: 'admin', phone: '08123456789' },
      { name: 'John PO', email: 'hans@example.com', role: 'product_owner', phone: '08123456781' },
      { name: 'Alice Manager', email: 'alice@example.com', role: 'product_manager', phone: '08123456782' },
      { name: 'Bob Manager', email: 'bob@example.com', role: 'product_manager', phone: '08123456783' },
      { name: 'Tech Reviewer', email: 'tech@example.com', role: 'technical_reviewer', phone: '08123456784' },
      { name: 'Biz Reviewer', email: 'biz@example.com', role: 'business_reviewer', phone: '08123456785' },
      { name: 'Legal Reviewer', email: 'legal@example.com', role: 'legal_reviewer', phone: '08123456786' },
    ];

    const password = await bcrypt.hash('password123', 10);

    for (const u of usersToSeed) {
      const email_hash = hashText(u.email);
      const existing = await userRepo.findOne({ where: { email_hash } });
      
      if (!existing) {
        const user = new User();
        user.name = u.name;
        user.email = encryptText(u.email, PII_ENCRYPTION_KEY).encrypted;
        user.email_hash = email_hash;
        user.phone = encryptText(u.phone, PII_ENCRYPTION_KEY).encrypted;
        user.role = u.role;
        user.password = password;
        user.is_active = 1;
        user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random`;
        
        await userRepo.save(user);
        console.log(`Seeded user: ${u.name} (${u.role})`);
      } else {
        console.log(`User already exists: ${u.name}`);
      }
    }

    console.log('User seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await dataSource.destroy();
  }
}

seed();

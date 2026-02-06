import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { User } from '../users/entities/user.entity';
import { LawyerProfile } from '../users/entities/lawyer-profile.entity'; // if you have it

@Module({
  imports: [TypeOrmModule.forFeature([User, LawyerProfile])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
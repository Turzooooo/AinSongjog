import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserRole } from '../common/enums/role.enum';
import { AccountStatus } from '../common/enums/account-status.enum';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // ──────────────────────────────────────────────
  // Pending & Approved Lawyers
  // ──────────────────────────────────────────────

  async getPendingLawyers() {
    return this.userRepository.find({
      where: {
        role: UserRole.LAWYER,
        status: AccountStatus.PENDING,
      },
      relations: ['lawyerProfile'],
      order: { createdAt: 'DESC' },
    });
  }

  async approveLawyer(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId, role: UserRole.LAWYER },
    });

    if (!user) {
      throw new NotFoundException('Lawyer not found');
    }

    if (user.status !== AccountStatus.PENDING) {
      throw new BadRequestException('Lawyer is not in pending state');
    }

    await this.userRepository.update(userId, {
      status: AccountStatus.ACTIVE,
    });

    return { message: 'Lawyer approved successfully' };
  }

  // ──────────────────────────────────────────────
  // All Users (with basic filtering)
  // ──────────────────────────────────────────────

  async getAllUsers(role?: UserRole) {
    const query = this.userRepository.createQueryBuilder('user');

    if (role) {
      query.where('user.role = :role', { role });
    }

    query
      .leftJoinAndSelect('user.lawyerProfile', 'profile')
      .orderBy('user.createdAt', 'DESC');

    return query.getMany();
  }

  // ──────────────────────────────────────────────
  // Change user role (promote/demote admin mostly)
  // ──────────────────────────────────────────────

  async updateUserRole(userId: string, dto: UpdateUserRoleDto) {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === UserRole.ADMIN && dto.role !== UserRole.ADMIN) {
      // Optional: prevent removing the last admin (safety)
      const adminCount = await this.userRepository.count({
        where: { role: UserRole.ADMIN },
      });
      if (adminCount <= 1) {
        throw new BadRequestException('Cannot remove the last admin account');
      }
    }

    await this.userRepository.update(userId, { role: dto.role });

    return { message: `User role updated to ${dto.role}` };
  }

  // ──────────────────────────────────────────────
  // Create new admin
  // ──────────────────────────────────────────────

  async createAdmin(dto: CreateAdminDto) {
    const existing = await this.userRepository.findOneBy({ email: dto.email });

    if (existing) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const admin = this.userRepository.create({
      ...dto,
      password: hashedPassword,
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE, // admins usually active by default
    });

    await this.userRepository.save(admin);

    // Important: never return password
    const { password, ...safeAdmin } = admin;
    return safeAdmin;
  }

  // ──────────────────────────────────────────────
  // Optional: Update lawyer profile fields from admin
  // ──────────────────────────────────────────────

  async updateLawyerProfile(userId: string, updates: any) {
    const user = await this.userRepository.findOne({
      where: { id: userId, role: UserRole.LAWYER },
      relations: ['lawyerProfile'],
    });

    if (!user || !user.lawyerProfile) {
      throw new NotFoundException('Lawyer or profile not found');
    }

    // Example allowed fields
    const allowedUpdates = {
      barCouncilId: updates.barCouncilId,
      chamberAddress: updates.chamberAddress,
      phone: updates.phone,
      bio: updates.bio,
      // add more fields you allow admin to edit
    };

    await this.userRepository.manager.update(
      'lawyer_profile',
      { id: user.lawyerProfile.id },
      allowedUpdates,
    );

    return { message: 'Lawyer profile updated' };
  }
}
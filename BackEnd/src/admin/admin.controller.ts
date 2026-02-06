import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/role.enum';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';

@Controller('admin')
//@UseGuards(JwtAuthGuard, RolesGuard)
//@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ─── Pending Lawyers ────────────────────────────────
  @Get('pending-lawyers')
  getPendingLawyers() {
    return this.adminService.getPendingLawyers();
  }

  @Patch('approve-lawyer/:id')
  @HttpCode(HttpStatus.OK)
  approveLawyer(@Param('id') id: string) {
    return this.adminService.approveLawyer(id);
  }

  // ─── All Users ──────────────────────────────────────
  @Get('users')
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  // Optional: filter by role
  @Get('users/role/:role')
  getUsersByRole(@Param('role') role: UserRole) {
    return this.adminService.getAllUsers(role);
  }

  // ─── Change Role (mostly promote/demote admin) ─────
  @Patch('users/:id/role')
  updateUserRole(@Param('id') id: string, @Body() dto: UpdateUserRoleDto) {
    return this.adminService.updateUserRole(id, dto);
  }

  // ─── Create Admin ───────────────────────────────────
  @Post('create-admin')
  @HttpCode(HttpStatus.CREATED)
  createAdmin(@Body() dto: CreateAdminDto) {
    return this.adminService.createAdmin(dto);
  }

  // ─── Optional: Update lawyer profile from admin ─────
  @Patch('lawyers/:id/profile')
  updateLawyerProfile(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateLawyerProfile(id, body);
  }
}
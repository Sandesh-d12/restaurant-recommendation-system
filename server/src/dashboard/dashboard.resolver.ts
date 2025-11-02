import { Resolver, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardData, RestaurantOwnerDashboardData, UserDashboardData } from '../dto/dashboard.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { UserRole } from '../entities/user.entity';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Resolver()
export class DashboardResolver {
  constructor(private readonly dashboardService: DashboardService) {}

  @Query(() => DashboardData)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminDashboard(@Context() context: any): Promise<DashboardData> {
    const [stats, recentActivities] = await Promise.all([
      this.dashboardService.getAdminDashboardStats(),
      this.dashboardService.getRecentActivities(context.req.user.userId, UserRole.ADMIN),
    ]);

    return {
      stats,
      recentActivities,
    };
  }

  @Query(() => RestaurantOwnerDashboardData)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async restaurantOwnerDashboard(@Context() context: any): Promise<RestaurantOwnerDashboardData> {
    const [stats, recentActivities] = await Promise.all([
      this.dashboardService.getRestaurantOwnerDashboardStats(context.req.user.userId),
      this.dashboardService.getRecentActivities(context.req.user.userId, UserRole.RESTAURANT_OWNER),
    ]);

    return {
      stats,
      recentActivities,
    };
  }

  @Query(() => UserDashboardData)
  @UseGuards(JwtAuthGuard)
  async userDashboard(@Context() context: any): Promise<UserDashboardData> {
    const [stats, recentActivities] = await Promise.all([
      this.dashboardService.getUserDashboardStats(context.req.user.userId),
      this.dashboardService.getRecentActivities(context.req.user.userId, UserRole.USER),
    ]);

    return {
      stats,
      recentActivities,
    };
  }

  @Query(() => DashboardData)
  @UseGuards(JwtAuthGuard)
  async dashboard(@Context() context: any): Promise<DashboardData | RestaurantOwnerDashboardData | UserDashboardData> {
    const userRole = context.req.user.role;
    const userId = context.req.user.userId;

    switch (userRole) {
      case UserRole.ADMIN:
        return this.adminDashboard(context);
      case UserRole.RESTAURANT_OWNER:
        return this.restaurantOwnerDashboard(context);
      case UserRole.USER:
        return this.userDashboard(context);
      default:
        throw new Error('Invalid user role');
    }
  }
} 
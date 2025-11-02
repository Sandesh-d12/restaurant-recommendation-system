import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { User, UserRole } from '../entities/user.entity';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => [User])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async users(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  async user(@Args('id') id: string, @Context() context: any): Promise<User> {
    const { user } = context.req;
    
    // Users can only view their own profile, admins can view any user
    if (user.role !== UserRole.ADMIN && user.userId !== id) {
      throw new Error('You do not have permission to view this user');
    }
    
    return this.userService.findOne(id);
  }

  @Query(() => User)
  @UseGuards(JwtAuthGuard)
  async me(@Context() context: any): Promise<User> {
    const { user } = context.req;
    return this.userService.findOne(user.userId);
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard)
  async updateUser(
    @Args('id') id: string,
    @Context() context: any,
    @Args('firstName', { nullable: true }) firstName?: string,
    @Args('lastName', { nullable: true }) lastName?: string,
    @Args('phoneNumber', { nullable: true }) phoneNumber?: string,
    @Args('role', { nullable: true }) role?: string,
  ): Promise<User> {
    try {
      const { user } = context.req;
      if (!user) {
        throw new Error('User not found in context');
      }
      
      // Users can only update their own profile, admins can update any user
      if (user.role !== UserRole.ADMIN && user.userId !== id) {
        throw new Error('You do not have permission to update this user');
      }
      
      const updateData: Partial<User> = {};
      
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
      
      // Only admins can change roles
      if (role !== undefined) {
        if (user.role !== UserRole.ADMIN) {
          throw new Error('Only admins can change user roles');
        }
        // Validate role
        if (!Object.values(UserRole).includes(role as UserRole)) {
          throw new Error(`Invalid role: ${role}`);
        }
        updateData.role = role as UserRole;
      }
      
      return await this.userService.update(id, updateData, user.userId, user.role);
    } catch (error) {
      console.error('Error in updateUser:', error);
      throw error;
    }
  }

  @Mutation(() => User)
  @UseGuards(JwtAuthGuard)
  async updateMyProfile(
    @Context() context: any,
    @Args('firstName', { nullable: true }) firstName?: string,
    @Args('lastName', { nullable: true }) lastName?: string,
    @Args('phoneNumber', { nullable: true }) phoneNumber?: string,
  ): Promise<User> {
    try {
      const { user } = context.req;
      if (!user) {
        throw new Error('User not found in context');
      }
      
      const updateData: Partial<User> = {};
      
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (phoneNumber !== undefined) updateData.phoneNumber = phoneNumber;
      
      return await this.userService.update(user.userId, updateData, user.userId, user.role);
    } catch (error) {
      console.error('Error in updateMyProfile:', error);
      throw error;
    }
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteUser(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<boolean> {
    try {
      const { user } = context.req;
      if (!user) {
        throw new Error('User not found in context');
      }
      
      return await this.userService.remove(id, user.userId, user.role);
    } catch (error) {
      console.error('Error in deleteUser:', error);
      throw error;
    }
  }
} 
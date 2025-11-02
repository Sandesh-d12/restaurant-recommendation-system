import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return await this.userRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async update(id: string, updateData: Partial<User>, currentUserId: string, currentUserRole: UserRole): Promise<User> {
    const user = await this.findOne(id);
    
    // Only admins can update other users, or users can update themselves
    if (currentUserRole !== UserRole.ADMIN && currentUserId !== id) {
      throw new ForbiddenException('You do not have permission to update this user');
    }
    
    Object.assign(user, updateData);
    return await this.userRepository.save(user);
  }

  async remove(id: string, currentUserId: string, currentUserRole: UserRole): Promise<boolean> {
    const user = await this.findOne(id);
    
    // Prevent users from deleting themselves
    if (currentUserId === id) {
      throw new ForbiddenException('You cannot delete your own account');
    }
    
    // Only admins can delete users
    if (currentUserRole !== UserRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to delete users');
    }
    
    await this.userRepository.remove(user);
    return true;
  }

  async getUserStats(): Promise<{ total: number; admins: number; users: number; restaurantOwners: number }> {
    const [total, admins, users, restaurantOwners] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { role: UserRole.ADMIN } }),
      this.userRepository.count({ where: { role: UserRole.USER } }),
      this.userRepository.count({ where: { role: UserRole.RESTAURANT_OWNER } }),
    ]);

    return { total, admins, users, restaurantOwners };
  }
} 
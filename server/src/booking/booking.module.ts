import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingService } from './booking.service';
import { BookingResolver } from './booking.resolver';
import { Booking } from '../entities/booking.entity';
import { User } from '../entities/user.entity';
import { Restaurant } from '../entities/restaurant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, User, Restaurant])],
  providers: [BookingService, BookingResolver],
  exports: [BookingService],
})
export class BookingModule {} 
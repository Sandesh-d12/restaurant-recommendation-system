import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { User } from './user.entity';
import { Restaurant } from './restaurant.entity';

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

registerEnumType(BookingStatus, {
  name: 'BookingStatus',
});

@ObjectType()
@Entity('bookings')
export class Booking {
  @Field()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column('uuid')
  userId: string;

  @Field()
  @Column('uuid')
  restaurantId: string;

  @Field()
  @Column()
  date: Date;

  @Field()
  @Column()
  time: string;

  @Field()
  @Column()
  numberOfGuests: number;

  @Field(() => BookingStatus)
  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @Field({ nullable: true })
  @Column({ nullable: true })
  specialRequests?: string;

  @Field()
  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @Field()
  @Column({ default: false })
  isPaid: boolean;

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;

  @Field(() => User)
  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Field(() => Restaurant)
  @ManyToOne(() => Restaurant, (restaurant) => restaurant.bookings)
  @JoinColumn({ name: 'restaurantId' })
  restaurant: Restaurant;
} 
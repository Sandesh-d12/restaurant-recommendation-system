import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Booking } from './booking.entity';
import { User } from './user.entity';

export enum RestaurantStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

registerEnumType(RestaurantStatus, {
  name: 'RestaurantStatus',
});

@ObjectType()
@Entity('restaurants')
export class Restaurant {
  @Field()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field()
  @Column()
  description: string;

  @Field()
  @Column()
  address: string;

  @Field()
  @Column('decimal', { precision: 10, scale: 8 })
  latitude: number;

  @Field()
  @Column('decimal', { precision: 11, scale: 8 })
  longitude: number;

  @Field()
  @Column('decimal', { precision: 3, scale: 2, default: 0 })
  rating: number;

  @Field()
  @Column()
  cuisine: string;

  @Field()
  @Column()
  priceRange: string;

  @Field()
  @Column()
  phoneNumber: string;

  @Field()
  @Column()
  openingHours: string;

  @Field()
  @Column({ default: true })
  isActive: boolean;

  @Field()
  @Column({ default: 0 })
  reviewCount: number;

  @Field(() => RestaurantStatus)
  @Column({
    type: 'enum',
    enum: RestaurantStatus,
    default: RestaurantStatus.PENDING,
  })
  status: RestaurantStatus;

  @Field({ nullable: true })
  @Column({ nullable: true })
  ownerId: string;

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;

  @Field(() => [Booking], { nullable: true })
  @OneToMany(() => Booking, (booking) => booking.restaurant)
  bookings?: Booking[];

  @Field(() => User, { nullable: true })
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'ownerId' })
  owner?: User;

  @Field({ nullable: true })
  distance?: number;
} 
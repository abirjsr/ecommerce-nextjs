import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuid } from 'uuid';
import { User, PublicUser } from './entities/user.entity';

@Injectable()
export class UsersService {
  private users: User[] = [];

  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role?: 'customer' | 'admin';
  }): User {
    const user: User = {
      id: uuid(),
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      role: data.role ?? 'customer',
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email.toLowerCase());
  }

  findById(id: string): User {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  toPublic(user: User): PublicUser {
    const { passwordHash, ...pub } = user;
    return pub;
  }
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  createdAt: string;
}

// Shape returned to clients (never expose the password hash).
export type PublicUser = Omit<User, 'passwordHash'>;

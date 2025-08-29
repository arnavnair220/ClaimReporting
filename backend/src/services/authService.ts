import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { LoginRequest, RegisterRequest, AuthUser, Role } from '../../../shared/types';

const prisma = new PrismaClient();

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  static generateToken(userId: string, role: Role): string {
    return jwt.sign(
      { userId, role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );
  }

  static async login(credentials: LoginRequest): Promise<AuthUser> {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
      include: {
        company: true,
        department: true
      }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await this.comparePassword(credentials.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user.id, user.role as Role);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role as Role,
      companyId: user.companyId || undefined,
      departmentId: user.departmentId || undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      token
    };
  }

  static async register(userData: RegisterRequest): Promise<AuthUser> {
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email }
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const hashedPassword = await this.hashPassword(userData.password);

    const user = await prisma.user.create({
      data: {
        email: userData.email,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        companyId: userData.companyId,
        departmentId: userData.departmentId
      },
      include: {
        company: true,
        department: true
      }
    });

    const token = this.generateToken(user.id, user.role as Role);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role as Role,
      companyId: user.companyId || undefined,
      departmentId: user.departmentId || undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      token
    };
  }

  static async verifyToken(token: string): Promise<{ userId: string; role: Role }> {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { 
        userId: string; 
        role: Role 
      };
      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  static async getUserById(userId: string): Promise<AuthUser | null> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: true,
        department: true
      }
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role as Role,
      companyId: user.companyId || undefined,
      departmentId: user.departmentId || undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      token: ''
    };
  }
}
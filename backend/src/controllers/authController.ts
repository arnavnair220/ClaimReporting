import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { LoginRequest, RegisterRequest } from '../../../shared/types';
import { AuthRequest } from '../middleware/auth';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const credentials: LoginRequest = req.body;
      const user = await AuthService.login(credentials);
      res.json(user);
    } catch (error) {
      res.status(401).json({ error: (error as Error).message });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const userData: RegisterRequest = req.body;
      
      if (!userData.email || !userData.password || !userData.firstName || !userData.lastName) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      if (userData.password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      const user = await AuthService.register(userData);
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  }

  static async me(req: AuthRequest, res: Response) {
    try {
      if (!req.userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const user = await AuthService.getUserById(req.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }

  static async refreshToken(req: AuthRequest, res: Response) {
    try {
      if (!req.userId || !req.userRole) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const newToken = AuthService.generateToken(req.userId, req.userRole);
      res.json({ token: newToken });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  }
}
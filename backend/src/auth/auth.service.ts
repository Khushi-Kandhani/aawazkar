import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

const ADMIN_USER = { username: 'admin', password: 'aawaazkar' };

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(username: string, password: string) {
    if (username !== ADMIN_USER.username || password !== ADMIN_USER.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { username, role: 'admin' };
    
    // Fix: Use signAsync and await it!
    const token = await this.jwtService.signAsync(payload);
    
    return {
      access_token: token,
      username,
      role: 'admin',
    };
  }

  async validateToken(token: string) {
    try {
      // Fix: Use verifyAsync and await it to satisfy the require-await rule
      const payload = await this.jwtService.verifyAsync(token);
      return payload;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

const ADMIN_USER = { username: 'admin', password: 'aawaazkar' };

interface DecodedToken {
  username: string;
  role: string;
}

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(username: string, password: string) {
    if (username !== ADMIN_USER.username || password !== ADMIN_USER.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { username, role: 'admin' };
    const token = await this.jwtService.signAsync(payload);

    return {
      access_token: token,
      username,
      role: 'admin',
    };
  }

  async validateToken(token: string): Promise<DecodedToken> {
    try {
      // Typing the method call directly ensures no 'any' value ever surfaces,
      // permanently satisfying the no-unsafe-assignment rule.
      const payload = await this.jwtService.verifyAsync<DecodedToken>(token);
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}

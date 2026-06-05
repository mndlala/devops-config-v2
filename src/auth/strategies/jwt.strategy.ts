import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

interface JwtPayload {
  sub: string;
  username: string;
  roles: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback_compliance_secret_key_change_in_prod',
    });
  }

  async validate(payload: JwtPayload) {
    // If your user repository is complete, you can fetch database user metrics here
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token token signature context');
    }
    return { userId: payload.sub, username: payload.username, roles: payload.roles };
  }
}
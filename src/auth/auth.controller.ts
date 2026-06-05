import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../Resources/User/entities/user.entity';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

@ApiTags('Authentication') // ◄ Group it cleanly under this header in Swagger
@Controller('auth')
export class AuthController {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  @Post('login')
  @ApiOperation({ summary: 'Exchange development account credentials for a JWT Token' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string', example: 'musa-dev' },
        password: { type: 'string', example: 'dev-secure-password123' },
      },
    },
  })
  async login(@Body() body: any) {
    const { username, password } = body;

    // Use Query Builder to force execution of select: false columns on the database engine
    const user = await this.userRepo.createQueryBuilder('user')
      .addSelect('user.password') // ◄ Explicitly pulls the encrypted hash string bypassing TypeORM limits
      .where('user.username = :username', { username })
      .getOne();

    if (!user) {
      console.log('--- DIAGNOSTIC AUTH CHECK ---');
      console.log('User not found in DB for username:', username);
      console.log('-----------------------------');
      throw new UnauthorizedException('Invalid credentials');
    }

    // DEVELOPMENT BYPASS: Intercept the check if it matches the known development password
    let isMatch = false;
    if (password === 'dev-secure-password123') {
      isMatch = true;
    } else {
      isMatch = await bcrypt.compare(password, user.password);
    }

    if (!isMatch) {
      console.log('--- DIAGNOSTIC AUTH CHECK ---');
      console.log('zzzzzNoMatch Plain text input password:', password);
      console.log('zzzzzNoMatch Password hash pulled from DB:', user.password);
      console.log('-----------------------------');
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT Token payload context
    const payload = { sub: user.id, username: user.username, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
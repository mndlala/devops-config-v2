import { Controller, Get, Post, Body, Param, Delete, HttpCode, HttpStatus } from '@nestjs/common';
import { PersonalAccessTokensService } from './personal_access_tokens.service';
import { CreatePersonalAccessTokenDto } from './dto/create-personal_access_token.dto';
import { VerifyTokenMatchDto } from './dto/verify-token-match.dto';

@Controller('personal-access-tokens')
export class PersonalAccessTokensController {
  constructor(private readonly patService: PersonalAccessTokensService) {}

  @Post()
  create(@Body() createDto: CreatePersonalAccessTokenDto) {
    return this.patService.create(createDto);
  }

  @Get('user/:userId')
  findAll(@Param('userId') userId: string) {
    return this.patService.findAll(userId);
  }

  @Get(':id/user/:userId')
  findOne(@Param('id') id: string, @Param('userId') userId: string) {
    return this.patService.findOne(id, userId);
  }

  @Delete(':id/user/:userId')
  remove(@Param('id') id: string, @Param('userId') userId: string) {
    return this.patService.remove(id, userId);
  }

  @Post('verify-match')
  @HttpCode(HttpStatus.OK)
  verifyMatch(@Body() verifyDto: VerifyTokenMatchDto) {
    return this.patService.verifyRawMatch(verifyDto);
  }
}
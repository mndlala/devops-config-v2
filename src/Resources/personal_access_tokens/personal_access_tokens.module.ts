import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersonalAccessTokensService } from './personal_access_tokens.service';
import { PersonalAccessTokensController } from './personal_access_tokens.controller';
import { PersonalAccessToken } from './entities/personal_access_token.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PersonalAccessToken])],
  controllers: [PersonalAccessTokensController],
  providers: [PersonalAccessTokensService],
  exports: [PersonalAccessTokensService], // Export so our jobs pipeline module can access token decryption methods
})
export class PersonalAccessTokensModule {}
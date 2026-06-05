import { Test, TestingModule } from '@nestjs/testing';
import { PersonalAccessTokensController } from './personal_access_tokens.controller';
import { PersonalAccessTokensService } from './personal_access_tokens.service';

describe('PersonalAccessTokensController', () => {
  let controller: PersonalAccessTokensController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonalAccessTokensController],
      providers: [PersonalAccessTokensService],
    }).compile();

    controller = module.get<PersonalAccessTokensController>(PersonalAccessTokensController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

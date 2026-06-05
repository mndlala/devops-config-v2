import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScannersService } from './scanners.service';
import { ScannersController } from './scanners.controller';
import { Scanner } from './entities/scanner.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Scanner])],
  controllers: [ScannersController],
  providers: [ScannersService],
  exports: [TypeOrmModule],
})
export class ScannersModule {}
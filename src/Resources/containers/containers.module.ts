import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContainersService } from './containers.service';
import { ContainersController } from './containers.controller';
import { Container } from './entities/container.entity'; 

@Module({
  imports: [
    // ◄ Explicitly register the Container repository feature here
    TypeOrmModule.forFeature([Container])
  ],
  controllers: [ContainersController],
  providers: [ContainersService],
  exports: [TypeOrmModule] // Optional: export it if other modules need to read container metrics
})
export class ContainersModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './Resources/companies/companies.module';
import { ContainersModule } from './Resources/containers/containers.module';
import { JobsModule } from './Resources/jobs/jobs.module';
import { PlatformsModule } from './Resources/platforms/platforms.module';
import { ScannersModule } from './Resources/scanners/scanners.module';
import { ScanResultsModule } from './Resources/scan_results/scan_results.module';
import { PersonalAccessTokensModule } from './Resources/personal_access_tokens/personal_access_tokens.module'; // ◄ 1. ADD THIS IMPORT
import { UsersModule } from './Resources/User/users.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: '127.0.0.1',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'devops_compliance',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    CompaniesModule,
    ContainersModule,
    JobsModule,
    PlatformsModule,
    ScannersModule,
    ScanResultsModule,
    PersonalAccessTokensModule,
    UsersModule,
  ],
})
export class AppModule {}
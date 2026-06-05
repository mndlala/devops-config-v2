import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const company = this.companyRepository.create(createCompanyDto);
    return await this.companyRepository.save(company);
  }

  async findAll(): Promise<Company[]> {
    return await this.companyRepository.find({
      relations: { jobs: true },
      where: { isActive: true },
    });
  }

  async findOne(id: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id },
      relations: { jobs: true },
    });
    if (!company) throw new NotFoundException(`Company #${id} not found`);
    return company;
  }

  async update(id: string, updateCompanyDto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findOne(id);
    const updated = this.companyRepository.merge(company, updateCompanyDto);
    return await this.companyRepository.save(updated);
  }

  // Soft delete — preserve audit trail
  async remove(id: string): Promise<{ deleted: boolean; message: string }> {
    const company = await this.findOne(id);
    company.isActive = false;
    await this.companyRepository.save(company);
    return {
      deleted: true,
      message: `Company #${id} deactivated. Audit history preserved.`,
    };
  }
}
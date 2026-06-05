import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Scanner } from './entities/scanner.entity';
import { CreateScannerDto } from './dto/create-scanner.dto';
import { UpdateScannerDto } from './dto/update-scanner.dto';

@Injectable()
export class ScannersService {
  constructor(
    @InjectRepository(Scanner)
    private readonly scannerRepository: Repository<Scanner>,
  ) {}

  async create(createScannerDto: CreateScannerDto): Promise<Scanner> {
    const newScanner = this.scannerRepository.create(createScannerDto);
    return await this.scannerRepository.save(newScanner);
  }

  async findAll(): Promise<Scanner[]> {
    return await this.scannerRepository.find();
  }

  async findOne(id: string): Promise<Scanner> { // ◄ Changed type to string
    const scanner = await this.scannerRepository.findOne({ where: { id } });
    if (!scanner) throw new NotFoundException(`Scanner Profile #${id} not found`);
    return scanner;
  }
    // 4. Update an existing configuration record defensively
  async update(id: string, updateScannerDto: UpdateScannerDto): Promise<Scanner> { // ◄ Switched parameter signature to string
      const scanner = await this.findOne(id); // Ensures record exists or throws 404
      const updatedScanner = this.scannerRepository.merge(scanner, updateScannerDto);
      return await this.scannerRepository.save(updatedScanner);
  }
  
    // 5. Safely drop a container spec out of the master system options matrix
  async remove(id: string): Promise<{ deleted: boolean; message: string }> { // ◄ Switched parameter signature to string
      const scanner = await this.findOne(id);
      await this.scannerRepository.remove(scanner);
      return {
        deleted: true,
        message: `Container profile #${id} successfully wiped from configuration matrix.`,
      };
  }
}
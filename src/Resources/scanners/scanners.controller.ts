import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ScannersService } from './scanners.service';
import { CreateScannerDto } from './dto/create-scanner.dto';
import { UpdateScannerDto } from './dto/update-scanner.dto';

@Controller('scanners')
export class ScannersController {
  constructor(private readonly scannersService: ScannersService) {}

  @Post()
  create(@Body() createScannerDto: CreateScannerDto) {
    return this.scannersService.create(createScannerDto);
  }

  @Get()
  findAll() {
    return this.scannersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.scannersService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateScannerDto: UpdateScannerDto) {
    return this.scannersService.update(id, updateScannerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.scannersService.remove(id);
  }
}
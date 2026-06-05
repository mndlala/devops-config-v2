import { Controller, Get, Post, Body, Patch, Param, Delete, Res, HttpStatus, NotFoundException } from '@nestjs/common';
import { ContainersService } from './containers.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';
import * as express from 'express';

@Controller('containers')
export class ContainersController {
  constructor(private readonly containersService: ContainersService) {}

  @Post()
  async create(@Body() createContainerDto: CreateContainerDto, @Res() res: express.Response) {
    // Invoke the asynchronous background compilation workflow
    const placeholderRecord = await this.containersService.create(createContainerDto);

    // Provide the explicit tracking endpoint url right in the initial acceptance receipt
    return res.status(HttpStatus.ACCEPTED).json({
      message: 'Container compilation pipeline initiated in the background.',
      trackingId: placeholderRecord.id,
      statusUrl: `/containers/${placeholderRecord.id}/status`,
    });
  }

  @Get()
  findAll() {
    return this.containersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.containersService.findOne(id);
  }

  @Get(':id/status')
  async getBuildStatus(@Param('id') id: string) {
    const container = await this.containersService.findOne(id);
    if (!container) {
      throw new NotFoundException(`No tracking record found for Container ID: ${id}`);
    }

    return {
      id: container.id,
      name: container.name,
      status: container.status,
      imageUrl: container.imageUrl,
      error: container.status === 'FAILED' ? container.errorLog : null,
      updatedAt: container.updatedAt,
    };
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateContainerDto: UpdateContainerDto) {
    return this.containersService.update(id, updateContainerDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.containersService.remove(id);
  }
}
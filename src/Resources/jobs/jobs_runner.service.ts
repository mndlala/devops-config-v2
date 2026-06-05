import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from './entities/job.entity';
import { PersonalAccessTokensService } from '../personal_access_tokens/personal_access_tokens.service';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execAsync = promisify(exec);

@Injectable()
export class JobsRunnerService {
  private readonly logger = new Logger(JobsRunnerService.name);

  constructor(
    @InjectRepository(Job)
    private readonly jobRepo: Repository<Job>,
    private readonly patService: PersonalAccessTokensService,
  ) {}

  /**
   * Orchestrates the complete pipeline: verifies token, clones specific branch, executes container
   */
  async executeJobPipeline(jobId: string, userId: string, targetBranch: string = 'main') {
    const job = await this.jobRepo.findOne({
      where: { id: jobId },
      relations: { container: true },
    });

    if (!job) throw new NotFoundException('Target pipeline configuration Job not found.');
    if (!job.patId) throw new BadRequestException('This Job does not have an authenticated PAT assigned.');
    if (!job.container) throw new BadRequestException('This Job does not have an execution scanner container linked.');

    this.logger.log(`[Job ${jobId}] Kicking off pre-flight credentials check for PAT ID: ${job.patId}`);
    const authCheck = await this.patService.validateTokenConnectivity(job.patId, job.repositoryUrl, userId);
    
    if (!authCheck.success) {
      throw new BadRequestException(`Pipeline execution blocked by Git authentication layer: ${authCheck.message}`);
    }

    // Access the repository internally to grab encryption details for dynamic checkout
    const tokenRecord = await (this.patService as any).patRepo.findOne({ where: { id: job.patId } });
    const rawToken = await (this.patService as any).decryptToken(tokenRecord.encryptedToken, tokenRecord.iv, tokenRecord.authTag);

    const workspaceHostPath = path.join('/tmp', 'devops-pipelines', jobId);
    await fs.mkdir(workspaceHostPath, { recursive: true });

    try {
      const authenticatedUrl = job.repositoryUrl.replace('https://', `https://${rawToken}@`);

      this.logger.log(`[Job ${jobId}] Pulling target branch "${targetBranch}" from ${job.repositoryUrl}`);
      const cloneCommand = `git clone --depth 1 --branch ${targetBranch} --single-branch ${authenticatedUrl} ${workspaceHostPath}`;
      await execAsync(cloneCommand);

      const containerImage = job.container.imageUrl || 'salesforce/cli:latest-full';
      this.logger.log(`[Job ${jobId}] Spinning up isolated execution context via: ${containerImage}`);
      
      const dockerCommand = [
        `docker run --rm`,
        `-v "${workspaceHostPath}:/workspace"`,
        containerImage,
        `sf scanner run --target /workspace --format json`
      ].join(' ');

      let scanResultsOutput = '{}';
      try {
        const { stdout } = await execAsync(dockerCommand);
        scanResultsOutput = stdout;
      } catch (scanError: any) {
        scanResultsOutput = scanError.stdout || '{}';
        this.logger.warn(`[Job ${jobId}] Container completed with code-layer security findings.`);
      }

      return {
        jobId,
        branch: targetBranch,
        status: 'SUCCESS',
        executedAt: new Date(),
        rawMetricsPayload: JSON.parse(scanResultsOutput)
      };

    } catch (pipelineError: any) {
      this.logger.error(`[Job ${jobId}] Pipeline failed catastrophically: ${pipelineError.message}`);
      return {
        jobId,
        branch: targetBranch,
        status: 'FAILED',
        error: pipelineError.message
      };
    } finally {
      this.logger.log(`[Job ${jobId}] Clearing isolated storage footprints from host workspace path.`);
      await fs.rm(workspaceHostPath, { recursive: true, force: true });
    }
  }
}
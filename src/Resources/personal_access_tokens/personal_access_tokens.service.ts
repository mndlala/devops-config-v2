import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as crypto from 'crypto';
import { PersonalAccessToken, TokenStatus } from './entities/personal_access_token.entity';
import { CreatePersonalAccessTokenDto } from './dto/create-personal_access_token.dto';
import { VerifyTokenMatchDto } from './dto/verify-token-match.dto';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

@Injectable()
export class PersonalAccessTokensService {
  private readonly algorithm = 'aes-256-gcm';
  
  // A consistent salt for key derivation (can be configured via environment variables)
  private readonly salt = process.env.ENCRYPTION_SALT || 'klever-platform-infrastructure-salt-string';

  constructor(
    @InjectRepository(PersonalAccessToken)
    private readonly patRepo: Repository<PersonalAccessToken>,
  ) {}

  /**
   * Safe Key Derivation Engine
   * Uses scryptSync to automatically compute a cryptographically secure 32-byte (256-bit) 
   * key buffer out of ANY random string configuration, completely avoiding key-length errors.
   */
  private getSecureKey(): Buffer {
    const rawSecretKey = process.env.ENCRYPTION_KEY || 'your-default-system-fallback-secret-key-phrase';
    return crypto.scryptSync(rawSecretKey, this.salt, 32);
  }

  private computeHash(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  private maskToken(rawToken: string): string {
    if (rawToken.length <= 8) return '********';
    return `${rawToken.substring(0, 4)}...${rawToken.substring(rawToken.length - 4)}`;
  }

  /**
   * Decrypts a stored token for transient runtime pipeline authentication
   */
  private decryptToken(encryptedText: string, ivHex: string, authTagHex: string): string {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      this.getSecureKey(),
      Buffer.from(ivHex, 'hex')
    );
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  async create(dto: CreatePersonalAccessTokenDto) {
    const tokenHash = this.computeHash(dto.token);

    const existing = await this.patRepo.findOne({ where: { tokenHash } });
    if (existing) {
      throw new BadRequestException('This token has already been registered in the platform.');
    }

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(
      this.algorithm, 
      this.getSecureKey(),
      iv
    );
    
    let encryptedToken = cipher.update(dto.token, 'utf8', 'hex');
    encryptedToken += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    const newPat = this.patRepo.create({
      name: dto.name,
      provider: dto.provider,
      encryptedToken,
      iv: iv.toString('hex'),
      authTag: authTag,
      tokenHash,
      userId: dto.userId,
      lastStatus: TokenStatus.UNKNOWN,
    });

    const saved = await this.patRepo.save(newPat);
    
    return {
      id: saved.id,
      name: saved.name,
      provider: saved.provider,
      maskedToken: this.maskToken(dto.token),
      tokenHash: saved.tokenHash,
      createdAt: saved.createdAt,
    };
  }

  async findAll(userId: string) {
    const tokens = await this.patRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    return tokens.map(t => ({
      id: t.id,
      name: t.name,
      provider: t.provider,
      tokenHash: t.tokenHash,
      lastStatus: t.lastStatus,
      lastUsedAt: t.lastUsedAt,
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    }));
  }

  async findOne(id: string, userId: string) {
    const token = await this.patRepo.findOne({ where: { id, userId } });
    if (!token) throw new NotFoundException('Personal Access Token not found.');

    return {
      id: token.id,
      name: token.name,
      provider: token.provider,
      tokenHash: token.tokenHash,
      lastStatus: token.lastStatus,
      createdAt: token.createdAt,
    };
  }

  async remove(id: string, userId: string) {
    const token = await this.patRepo.findOne({ where: { id, userId } });
    if (!token) throw new NotFoundException('Token reference not found.');
    
    await this.patRepo.remove(token);
    return { success: true, message: `Token '${token.name}' successfully revoked.` };
  }

  async verifyRawMatch(dto: VerifyTokenMatchDto) {
    const computedInputHash = this.computeHash(dto.rawString);
    const matches = computedInputHash === dto.targetHash;

    const matchRecord = matches 
      ? await this.patRepo.findOne({ where: { tokenHash: dto.targetHash, userId: dto.userId } }) 
      : null;

    return {
      matches,
      matchedTokenName: matchRecord ? matchRecord.name : null,
      provider: matchRecord ? matchRecord.provider : null,
    };
  }

  /**
   * Tests a PAT's connectivity against a remote target repository without cloning code.
   * Updates token status context dynamically and passes diagnostic feedback upstream.
   */
  async validateTokenConnectivity(patId: string, repositoryUrl: string, userId: string) {
    const token = await this.patRepo.findOne({ where: { id: patId, userId } });
    if (!token) throw new NotFoundException('Personal Access Token not found.');

    // Reconstitute the raw token payload string safely
    const rawToken = this.decryptToken(token.encryptedToken, token.iv, token.authTag);

    let authenticatedUrl: string;
    try {
      // Robust URL parsing configuration to avoid string substitution vulnerabilities
      const urlObj = new URL(repositoryUrl.trim());
      urlObj.username = encodeURIComponent(rawToken.trim());
      authenticatedUrl = urlObj.toString();
    } catch (urlError) {
      throw new BadRequestException('The provided repository configuration URL string is malformed.');
    }

    try {
      // Pin execution context to a 10s terminal timeout bounds threshold limit
      await execAsync(`git ls-remote --heads ${authenticatedUrl}`, { timeout: 10000 });

      token.lastStatus = TokenStatus.ACTIVE;
      token.lastUsedAt = new Date();
      await this.patRepo.save(token);

      return {
        success: true,
        status: TokenStatus.ACTIVE,
        message: 'Token successfully authenticated and verified against repository.',
      };
    } catch (error: any) {
      let determinedStatus = TokenStatus.UNKNOWN;
      let userFeedbackMessage = 'An unexpected connection error occurred while validating credentials.';

      const errorOutput = (error.stderr || error.message || '').toLowerCase();

      // ◄ DIAGNOSTIC TRACE LOGS: Captures raw shell terminal outputs for immediate forensic investigation
      console.error('\n==================== [CRITICAL] GIT EXPORT PIPELINE FAILURE ====================');
      console.error(`Timestamp : ${new Date().toISOString()}`);
      console.error(`Target PAT ID : ${patId}`);
      console.error(`Raw Error Message : ${error.message || 'None'}`);
      console.error(`Captured Stderr   : ${error.stderr || 'None'}`);
      console.error(`Execution Code    : ${error.code || 'N/A'}`);
      console.error('================================================================================\n');

      if (errorOutput.includes('authentication failed') || errorOutput.includes('invalid token')) {
        determinedStatus = TokenStatus.BAD_CREDENTIALS;
        userFeedbackMessage = 'Authentication failed. Please verify that the token string is accurate and spelling is correct.';
      } else if (errorOutput.includes('not found') || errorOutput.includes('repository not found')) {
        determinedStatus = TokenStatus.BLOCKED;
        userFeedbackMessage = 'Repository access denied. The token may be blocked, expired, or missing explicit "repo" read scopes.';
      } else if (errorOutput.includes('timeout')) {
        userFeedbackMessage = 'Connection timed out. Remote Git server could not be reached.';
      }

      if (determinedStatus !== TokenStatus.UNKNOWN) {
        token.lastStatus = determinedStatus;
        await this.patRepo.save(token);
      }

      return {
        success: false,
        status: token.lastStatus,
        message: userFeedbackMessage,
      };
    }
  }
}
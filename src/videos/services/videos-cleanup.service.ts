
import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Video } from '../entities/video.entity';
import { VideoStatus } from '../enums/video-status.enum';
import { R2StorageService } from './r2-storage.service';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';


@Injectable()
export class VideosCleanupService {
    private readonly logger = new Logger(VideosCleanupService.name);

  constructor(
    @InjectRepository(Video)
    private readonly videosRepository: Repository<Video>,
    private readonly r2StorageService: R2StorageService,
  ) {}

  @Cron('0 */2 * * *')
async cleanupStalePending() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const stale = await this.videosRepository.find({
    where: { status: VideoStatus.PENDING, createdAt: LessThan(cutoff) },
    take: 500,
  });

  let cleaned = 0;

  for (const video of stale) {
    try {
      if (video.fileKey) {
        await this.r2StorageService.deleteFile(video.fileKey);
      }
      await this.videosRepository.remove(video);
      cleaned++;
    } catch (e) {
      this.logger.warn(`R2 delete failed for ${video.fileKey}, will retry tomorrow`);
      continue;
    }
  }

  this.logger.log(`Cleaned ${cleaned} stale PENDING videos`);
}

}
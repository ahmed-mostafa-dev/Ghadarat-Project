import { Module } from "@nestjs/common";
import { VideosController } from "./videos.controller";
import { VideosService } from "./services/videos.service";
import { R2StorageService } from "./services/r2-storage.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Video } from "./entities/video.entity";
import { User } from "../users/users.entity";
import { VideosCleanupService } from "./services/videos-cleanup.service";

@Module({
    imports: [TypeOrmModule.forFeature([Video, User])],
    controllers: [VideosController],
    providers: [VideosService, R2StorageService, VideosCleanupService],
    exports: [],
})
export class VideosModule {}
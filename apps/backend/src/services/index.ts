// 서비스 싱글톤 인스턴스 중앙 관리
import { S3Service } from './s3.service';
import { UserService } from './user.service';
import { s3Client } from '../config/s3';

export const s3Service = new S3Service(s3Client);

export const profileService = new UserService(s3Service);

export { S3Service, UserService };

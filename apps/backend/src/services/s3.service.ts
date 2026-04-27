import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { S3Directory } from '../constants/s3Directory.constant';

export class S3Service {
  private bucketName: string;
  private region: string;

  constructor(private s3Client: S3Client) {
    this.bucketName = process.env.S3_BUCKET!;
    this.region = process.env.AWS_REGION!;
  }

  /**
   * 파일 업로드
   * @param file Multer 파일 객체
   * @param folder 저장할 폴더 (예: 'profile-images')
   * @returns 업로드된 파일의 URL
   */
  async uploadFile(file: Express.Multer.File, s3Directorty: S3Directory): Promise<string> {
    const filename = this.generateUniqueFileName(s3Directorty, file.originalname);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);

    // CloudFront CDN URL 사용 (없으면 S3 직접 URL)
    const cdnDomain = process.env.CLOUDFRONT_DOMAIN;
    if (cdnDomain) {
      return `https://${cdnDomain}/${filename}`;
    }

    return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${filename}`;
  }

  /**
   * 파일 삭제
   * @param key S3 객체 키
   */
  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  /**
   * 고유한 파일명 생성 (UUID 사용)
   * @param folder 저장할 폴더
   * @param originalName 원본 파일명
   * @returns UUID가 포함된 고유 파일명
   */
  private generateUniqueFileName(s3Directorty: S3Directory, originalName: string): string {
    const extension = originalName.includes('.')
      ? originalName.substring(originalName.lastIndexOf('.'))
      : '';

    const uuid =
      Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    return `${s3Directorty}/${uuid}${extension}`;
  }
}

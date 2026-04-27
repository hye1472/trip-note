import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateUserInfoRequest {
  @IsString()
  @IsOptional()
  @MaxLength(20)
  nickname?: string;

  // 파일은 multer에서 처리하므로 validation 불필요
  // profileImage는 req.file로 전달됨
}

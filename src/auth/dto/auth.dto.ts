import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { UserEntity } from '../../users/entities/user.entity';
import { IsEmailOrUsername } from '../validators/email-or-username.validator';

export class LoginDto {
  @ApiProperty({
    description: 'Địa chỉ email hoặc tên đăng nhập của người dùng',
    example: 'admin@nextgentra.com',
    examples: {
      email: {
        summary: 'Đăng nhập bằng email',
        value: 'admin@nextgentra.com'
      },
      username: {
        summary: 'Đăng nhập bằng tên đăng nhập',
        value: 'admin_user'
      }
    }
  })
  @IsEmailOrUsername({ message: 'Vui lòng nhập địa chỉ email hoặc tên đăng nhập hợp lệ' })
  @IsNotEmpty({ message: 'Email hoặc tên đăng nhập là bắt buộc' })
  identifier: string;

  @ApiProperty({
    description: 'Mật khẩu người dùng',
    example: 'SecurePassword123!',
    minLength: 6,
  })
  @IsString({ message: 'Mật khẩu phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Mật khẩu là bắt buộc' })
  @MinLength(6, { message: 'Mật khẩu phải có ít nhất 6 ký tự' })
  password: string;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token để xác thực',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Thông tin người dùng',
    type: UserEntity,
  })
  user: UserEntity;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'JWT token hiện tại để làm mới',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString({ message: 'Token phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Token là bắt buộc' })
  token: string;
}
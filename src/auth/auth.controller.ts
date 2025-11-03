import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, AuthResponseDto } from './dto/auth.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('1. Xác thực')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Đăng nhập người dùng',
    description: 'Xác thực người dùng bằng email/tên đăng nhập và mật khẩu để lấy access token',
  })
  @ApiResponse({
    status: 200,
    description: 'Đăng nhập thành công',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Thông tin đăng nhập không hợp lệ',
  })
  @ApiResponse({
    status: 400,
    description: 'Yêu cầu không hợp lệ - lỗi validation',
  })
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Lấy thông tin người dùng',
    description: 'Lấy thông tin profile của người dùng hiện tại đã xác thực',
  })
  @ApiResponse({
    status: 200,
    description: 'Lấy thông tin người dùng thành công',
  })
  @ApiResponse({
    status: 401,
    description: 'Chưa được xác thực',
  })
  async getProfile(@Request() req: any) {
    return req.user;
  }

  @Post('refresh')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Làm mới access token',
    description: 'Tạo access token mới sử dụng token hiện tại còn hợp lệ',
  })
  @ApiResponse({
    status: 200,
    description: 'Làm mới token thành công',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Token không hợp lệ hoặc đã hết hạn',
  })
  async refresh(@Request() req: any): Promise<AuthResponseDto> {
    return this.authService.refreshToken(req.user.id);
  }
}
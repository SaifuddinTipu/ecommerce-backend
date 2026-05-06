import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register') @ApiOperation({ summary: 'Register' })
  register(@Body() dto: RegisterDto) { return this.authService.register(dto); }

  @Post('login') @HttpCode(200) @ApiOperation({ summary: 'Login' })
  login(@Body() dto: LoginDto) { return this.authService.login(dto); }

  @Post('refresh') @HttpCode(200) @ApiOperation({ summary: 'Refresh token' })
  refresh(@Body() body: { refreshToken: string }) { return this.authService.refreshTokens(body.refreshToken); }
}

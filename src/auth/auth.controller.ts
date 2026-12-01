import { Body, Controller,  HttpCode, HttpStatus, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dtos/register.dto";
import { LoginDto } from "./dtos/login.dto";
import { Public } from "../common/public.decorator";
import { Throttle } from "@nestjs/throttler";
import { Roles } from "../users/decorators/user-role.decorator";
import { UserRole } from "../common/userRole.enum";


@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) {}


// @Public()
@Post('register')
@HttpCode(HttpStatus.CREATED)
@Roles(UserRole.ADMIN, UserRole.VERIFIER)
public register(@Body() body: RegisterDto) {
    return this.authService.register(body);
}


@Public()
@Throttle({default: {limit: 4, ttl: 60000}})
@HttpCode(HttpStatus.OK)
@Post('login')
public login(@Body() body: LoginDto) {
    return this.authService.login(body);
}

}
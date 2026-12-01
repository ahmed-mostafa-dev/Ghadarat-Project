import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dtos/create-user.dto";
import { User } from "./users.entity";
import { UpdateUserDto } from "./dtos/update-user.dto";
import { CurrentUser } from "./decorators/current-user.decorator";
import { UserRole } from "../common/userRole.enum";
import { Roles } from "./decorators/user-role.decorator";
import type { JWTUserPayload } from "../common/types";
import { FilterUserDto } from "./dtos/filter-user.dto";



@Controller('users')
export class UsersController {
constructor(private readonly usersService: UsersService){}

@Get('search/students')
@Roles(UserRole.ASSESSOR, UserRole.VERIFIER, UserRole.ADMIN)
public async searchStudents(@Query('name') name: string){
    return await this.usersService.searchStudents(name);
}

@Get()
@Roles(UserRole.ADMIN, UserRole.VERIFIER)
public getAllUsers(@Query() query: FilterUserDto) {
    return this.usersService.findAllUsers(query);
}


@Post()
@Roles(UserRole.ADMIN, UserRole.VERIFIER)
public createUser( @Body() payload: CreateUserDto) {
    return this.usersService.createUser(payload);
}

@Get('me') 
public getMe(@CurrentUser() user: JWTUserPayload) {
     return this.usersService.getUserById(user.sub);
     }


@Get(':id')
public getUserById(
    @Param('id',ParseUUIDPipe) id: string,
    @CurrentUser() requester: JWTUserPayload) {
    this.usersService.assertSelfOrStaff(id, requester);
    return this.usersService.getUserById(id);
}


@Patch(':id')
@Roles(UserRole.ADMIN, UserRole.VERIFIER)
public updateUser(
    @Param('id', new ParseUUIDPipe ()) id: string,
    @Body() payload: UpdateUserDto,
    @CurrentUser() requester: JWTUserPayload) {
    this.usersService.assertSelfOrStaff(id, requester); 
    return this.usersService.updateUser(id, payload, requester);
}


@Delete(':id')
@Roles(UserRole.ADMIN, UserRole.VERIFIER)
public deleteUser(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() payload:JWTUserPayload) {
    return this.usersService.deleteUser(id, payload);
}

}
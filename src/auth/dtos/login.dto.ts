import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class LoginDto {
@IsNotEmpty()
@Transform(({ value }) => value.toLowerCase().trim())
@IsString()
username: string;

@IsNotEmpty()
@IsString()
@MinLength(4)
password: string;
}
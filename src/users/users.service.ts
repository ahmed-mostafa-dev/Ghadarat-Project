import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./users.entity";
import { ILike, Not, Repository } from "typeorm";
import { CreateUserDto } from "./dtos/create-user.dto";
import { UpdateUserDto } from "./dtos/update-user.dto";
import * as bcrypt from 'bcrypt';
import { JWTUserPayload } from "../common/types";
import { UserRole } from "../common/userRole.enum";
import { FilterUserDto } from "./dtos/filter-user.dto";





@Injectable()
export class UsersService {
    private static readonly STAFF: UserRole[] = [
        UserRole.ADMIN, 
        UserRole.VERIFIER
    ]

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {}

    public async findAllUsers(query: FilterUserDto) {
        const {role, page=1, limit=10} = query;
        const take = Math.min(limit, 50);
        const [data, total] = await this.userRepository.findAndCount({
            where: role ? {role} : {},
            order: {createdAt: 'DESC'},
            take,
            skip: (page - 1) * take
        })
        return {data, meta : {total, page, limit: take, lastPage: Math.ceil(total / take)}};
    }

    /**
     * 
     * @param dto create user dto
     * @returns created user
     */
    public async createUser(dto: CreateUserDto) {
        const exists = await this.userRepository.exists({
            where: {username: dto.username}
        })
        if (exists) {
            throw new ConflictException('Username already exists');
        }
        const newUser = this.userRepository.create({
            name: dto.name,
            username: dto.username,
            password: await this.hashPassword(dto.password),
            role: dto.role
        });
        const saved = await this.userRepository.save(newUser);
        const {password: _, ...result} = saved;
        return result;

    }
  

    /**
     * 
     * @param id user id
     * @param dto update user dto
     * @returns updated user
     */
    public async updateUser( id: string, dto: UpdateUserDto, requester: JWTUserPayload) {
  const { username, password, name, role } = dto;

  const user = await this.userRepository.findOne({where: { id }});

  if (!user) {
    throw new NotFoundException(`User id ${id} is not found`);
  }

  const isSelf = requester.sub === id;

  const isStaff = [
    UserRole.ADMIN,
    UserRole.VERIFIER,
  ].includes(requester.role as UserRole);

  const isAdmin = requester.role === UserRole.ADMIN;

  // تعديل البيانات مسموح لصاحب الحساب أو الإدارة
  if (!isSelf && !isStaff) {
    throw new ForbiddenException('غير مسموح بتعديل بيانات هذا المستخدم');
  }

  // تغيير الدور
  if (role !== undefined) {
    if (isSelf) {
      throw new ForbiddenException('لا يمكنك تغيير دورك بنفسك');
    }

    if (!isAdmin) {
      throw new ForbiddenException('تغيير الدور من صلاحية مدير النظام فقط');
    }

    user.role = role;
  }

  // تغيير اسم المستخدم
  if (username && username !== user.username) {
    const usernameExists = await this.userRepository.exists({
        where: { username, id: Not(id) },
      });

    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    user.username = username;
  }

  // تغيير كلمة المرور
  if (password) {
    user.password = await this.hashPassword(password);
  }

  // تغيير الاسم
  if (name) {
    user.name = name;
  }

  const savedUser = await this.userRepository.save(user);

  const { password: _, ...result } = savedUser;

  return result;
}
    
    /**
     * 
     * @param userId user id
     * @param payload user payload
     * @returns deleted user
     */
    public async deleteUser(userId: string, payload: JWTUserPayload) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) throw new NotFoundException(`User id ${userId} is not found`);
        
        const requesterId = payload.id || payload.sub;
        const requesterRole = payload.role || payload.userType;

       if (
        user.id !== requesterId &&
        requesterRole !== UserRole.ADMIN &&
        requesterRole !== UserRole.VERIFIER) {
            throw new ForbiddenException('You are not allowed to delete this user');
            }

        user.isActive = false;
        await this.userRepository.save(user);
        await this.userRepository.softDelete(userId);
        return { message: 'User deleted successfully' };

   }


    /**
     * 
     * @param id user id
     * @returns current user
     */
    public async getUserById(id: string ): Promise<User> {
        const user = await this.userRepository.findOne({ where: {id}});
        if (!user) throw new NotFoundException('User is not found');
        return user;
    }


    //! TODO: Search for Students by name, username
    public async searchStudents(name: string){
        const searchName = name?.trim()
        if(!searchName || searchName.length === 0) {
            return [];
        }
        
        return await this.userRepository.find({
            where: {
                name: ILike(`%${searchName}%`),
                role: UserRole.STUDENT
            },
            select: {
                id: true,
                name: true,
                username: true
            },
            take: 10,
            order: {
                name: 'ASC'
            }
        });
    }

    /**
     * 
     * @param password password
     * @returns hashed password
     */
    private async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, 10);
    }


    public async findOneByUsername(username: string) {
        return await this.userRepository.findOne({ where: { username },
        select: {
            id: true,
            name: true,
            username: true,
            password: true,
            role: true,
            classroomId: true,
            isActive: true
        } });
    }


    public assertSelfOrStaff(targetId: string, requester: JWTUserPayload) { 
        const requesterId = requester.id ?? requester.sub;
         const isSelf = requesterId === targetId;
          const isStaff = UsersService.STAFF.includes(requester.role as UserRole);
           if (!isSelf && !isStaff) {
             throw new ForbiddenException('ليس لديك صلاحية علي هذا المستخدم')
           }
    }
}

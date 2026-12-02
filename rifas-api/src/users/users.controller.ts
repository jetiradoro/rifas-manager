import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

/**
 * Controlador para la gestión de usuarios.
 * Solo accesible por administradores.
 */
@Controller('users')
@Roles(Role.admin)
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    /**
     * Crea un nuevo usuario.
     * @param createUserDto Datos del usuario
     * @returns Usuario creado
     */
    @Post()
    async create(@Body() createUserDto: CreateUserDto) {
        const user = await this.usersService.create(createUserDto);
        // Sin contraseña ni Google: se genera enlace de invitación
        if (!createUserDto.password && !createUserDto.googleId) {
            const invitation = await this.usersService.createInvitation(user.id);
            return { ...user, invitation };
        }
        return user;
    }

    /**
     * Regenera el enlace de invitación (acceso) de un usuario.
     * @param id ID del usuario
     * @returns Token y fecha de caducidad
     */
    @Post(':id/invitation')
    createInvitation(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.createInvitation(id);
    }

    /**
     * Obtiene todos los usuarios.
     * @returns Lista de usuarios
     */
    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    /**
     * Obtiene un usuario por su id.
     * @param id ID del usuario
     * @returns Usuario encontrado
     */
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findOne(id);
    }

    /**
     * Actualiza un usuario existente.
     * @param id ID del usuario
     * @param updateUserDto Datos a actualizar
     * @returns Usuario actualizado
     */
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        return this.usersService.update(id, updateUserDto);
    }

    /**
     * Elimina un usuario.
     * @param id ID del usuario
     * @returns Usuario eliminado
     */
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.remove(id);
    }
}

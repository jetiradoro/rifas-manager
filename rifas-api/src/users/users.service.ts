import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { User, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';

/** Vigencia de un enlace de invitación (24 horas). */
const INVITATION_TTL_MS = 24 * 60 * 60 * 1000;

/** Campos sensibles que nunca deben salir en las respuestas de la API. */
const SENSITIVE_FIELDS = { password: true, inviteTokenHash: true } as const;

/** Usuario sin campos sensibles. */
export type SafeUser = Omit<User, 'password' | 'inviteTokenHash'>;

/** Enlace de invitación generado. */
export interface Invitation {
  token: string;
  expiresAt: Date;
}

/**
 * Servicio para la gestión de usuarios del sistema.
 */
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crea un nuevo usuario.
   * @param createUserDto Datos del usuario
   * @returns Usuario creado
   */
  async create(createUserDto: CreateUserDto): Promise<SafeUser> {
    const { email, password, personId, ...rest } = createUserDto;

    // Verificar email único
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException(
        `Ya existe un usuario con el email ${email}.`,
      );
    }

    // Verificar personId único si se proporciona
    if (personId) {
      const existingPersonUser = await this.prisma.user.findUnique({
        where: { personId },
      });
      if (existingPersonUser) {
        throw new ConflictException(
          `Ya existe un usuario asociado a esta persona.`,
        );
      }

      // Verificar que la persona exista
      const person = await this.prisma.person.findUnique({
        where: { id: personId },
      });
      if (!person) {
        throw new NotFoundException(
          `No se encontró la persona con id ${personId}.`,
        );
      }
    }

    // Hashear password si existe
    let hashedPassword: string | null = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    return this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        personId,
        ...rest,
      },
      omit: SENSITIVE_FIELDS,
    });
  }

  /**
   * Obtiene todos los usuarios.
   * @returns Lista de usuarios
   */
  async findAll(): Promise<SafeUser[]> {
    return this.prisma.user.findMany({
      omit: SENSITIVE_FIELDS,
      include: {
        person: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Busca un usuario por su id.
   * @param id ID del usuario
   * @returns Usuario encontrado
   */
  async findOne(id: number): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      omit: SENSITIVE_FIELDS,
      include: {
        person: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado.`);
    }

    return user;
  }

  /**
   * Busca un usuario por su email.
   * @param email Email del usuario
   * @returns Usuario encontrado o null
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        person: true,
      },
    });
  }

  /**
   * Busca un usuario por su Google ID.
   * @param googleId Google ID del usuario
   * @returns Usuario encontrado o null
   */
  async findByGoogleId(googleId: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { googleId },
      include: {
        person: true,
      },
    });
  }

  /**
   * Actualiza un usuario existente.
   * @param id ID del usuario
   * @param updateUserDto Datos a actualizar
   * @returns Usuario actualizado
   */
  async update(id: number, updateUserDto: UpdateUserDto): Promise<SafeUser> {
    // Verificar que existe
    await this.findOne(id);

    const { email, password, personId, ...rest } = updateUserDto;

    // Verificar email único si se está cambiando
    if (email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException(
          `Ya existe otro usuario con el email ${email}.`,
        );
      }
    }

    // Verificar personId único si se está cambiando
    if (personId !== undefined) {
      if (personId !== null) {
        const existingPersonUser = await this.prisma.user.findUnique({
          where: { personId },
        });
        if (existingPersonUser && existingPersonUser.id !== id) {
          throw new ConflictException(
            `Ya existe otro usuario asociado a esta persona.`,
          );
        }

        // Verificar que la persona existe
        const person = await this.prisma.person.findUnique({
          where: { id: personId },
        });
        if (!person) {
          throw new NotFoundException(
            `No se encontró la persona con id ${personId}.`,
          );
        }
      }
    }

    // Hashear nueva password si existe
    let hashedPassword: string | undefined;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        email,
        password: hashedPassword,
        personId,
        ...rest,
      },
      omit: SENSITIVE_FIELDS,
    });
  }

  /**
   * Elimina un usuario.
   * @param id ID del usuario
   * @returns Usuario eliminado
   */
  async remove(id: number): Promise<SafeUser> {
    await this.findOne(id);

    return this.prisma.user.delete({
      where: { id },
      omit: SENSITIVE_FIELDS,
    });
  }

  /**
   * Valida las credenciales de un usuario.
   * @param email Email del usuario
   * @param password Password sin hashear
   * @returns Usuario si las credenciales son válidas, null en caso contrario
   */
  async validateCredentials(
    email: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.findByEmail(email);

    if (!user || !user.password) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  /**
   * Actualiza el perfil del usuario autenticado.
   * @param id ID del usuario
   * @param updateProfileDto Datos a actualizar
   * @returns Usuario actualizado
   */
  async updateProfile(
    id: number,
    updateProfileDto: UpdateProfileDto,
  ): Promise<SafeUser> {
    await this.findOne(id);

    const { email, name } = updateProfileDto;
    console.log(updateProfileDto);
    // Verificar email único si se está cambiando
    if (email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException(
          `Ya existe otro usuario con el email ${email}.`,
        );
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        email,
        name,
      },
      omit: SENSITIVE_FIELDS,
      include: {
        person: true,
      },
    });
  }

  /**
   * Cambia la contraseña del usuario autenticado.
   * @param id ID del usuario
   * @param updatePasswordDto Contraseñas actual y nueva
   * @returns Usuario actualizado
   */
  async updatePassword(
    id: number,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<SafeUser> {
    await this.findOne(id);

    // Verificar que el usuario tenga contraseña
    // if (!user.password) {
    //     throw new UnauthorizedException(
    //         'Los usuarios de Google no pueden cambiar la contraseña.',
    //     );
    // }

    // Verificar que la contraseña actual sea correcta
    // const isPasswordValid = await bcrypt.compare(
    //     updatePasswordDto.currentPassword,
    //     user.password,
    // );

    // if (!isPasswordValid) {
    //     throw new UnauthorizedException('La contraseña actual es incorrecta.');
    // }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(updatePasswordDto.newPassword, 10);

    return this.prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
      },
      omit: SENSITIVE_FIELDS,
      include: {
        person: true,
      },
    });
  }

  /**
   * Genera (o regenera) el enlace de invitación de un usuario. Invalida el anterior.
   * @param id ID del usuario
   * @returns Token en claro (solo se devuelve aquí) y fecha de caducidad
   */
  async createInvitation(id: number): Promise<Invitation> {
    await this.findOne(id);

    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

    await this.prisma.user.update({
      where: { id },
      data: { inviteTokenHash: this.hashToken(token), inviteExpiresAt: expiresAt },
    });

    return { token, expiresAt };
  }

  /**
   * Obtiene los datos públicos del usuario asociado a una invitación vigente.
   * @param token Token de invitación en claro
   * @returns Nombre y email del usuario invitado
   */
  async findByInvitation(token: string): Promise<{ name: string; email: string }> {
    const user = await this.prisma.user.findFirst({
      where: {
        inviteTokenHash: this.hashToken(token),
        inviteExpiresAt: { gt: new Date() },
      },
      select: { name: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('La invitación no es válida o ha caducado.');
    }

    return user;
  }

  /**
   * Establece la contraseña del usuario invitado e invalida el enlace.
   * @param token Token de invitación en claro
   * @param password Nueva contraseña sin hashear
   */
  async acceptInvitation(token: string, password: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(password, 10);

    // updateMany con condición de vigencia: atómico, el enlace solo sirve una vez
    const { count } = await this.prisma.user.updateMany({
      where: {
        inviteTokenHash: this.hashToken(token),
        inviteExpiresAt: { gt: new Date() },
      },
      data: {
        password: hashedPassword,
        inviteTokenHash: null,
        inviteExpiresAt: null,
      },
    });

    if (count === 0) {
      throw new NotFoundException('La invitación no es válida o ha caducado.');
    }
  }

  /**
   * Calcula el hash SHA-256 de un token de invitación.
   * @param token Token en claro
   * @returns Hash hexadecimal
   */
  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}

import { IsNotEmpty, IsString, MinLength } from 'class-validator';

/**
 * DTO para aceptar una invitación y establecer la contraseña.
 */
export class AcceptInvitationDto {
    @IsString({ message: 'La contraseña debe ser texto.' })
    @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
    @MinLength(6, {
        message: 'La contraseña debe tener al menos 6 caracteres.',
    })
    password: string;
}

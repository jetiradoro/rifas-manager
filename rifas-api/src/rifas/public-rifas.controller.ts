import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../auth/decorators/public.decorator';
import { RifasService } from './rifas.service';

/**
 * Controlador de consulta pública de rifas (sin autenticación ni datos de personas).
 */
@Public()
@UseGuards(ThrottlerGuard)
@Controller('public/rifas')
export class PublicRifasController {
  constructor(private readonly rifasService: RifasService) {}

  /**
   * Devuelve los datos públicos de una rifa por slug.
   * Limitado a 60 peticiones por minuto por IP.
   * @param slug Slug de la rifa
   * @returns Rifa con premios y estado de tickets
   */
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.rifasService.findPublicBySlug(slug);
  }
}

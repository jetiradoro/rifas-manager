import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../auth/decorators/public.decorator';
import { PublicRifasController } from './public-rifas.controller';

describe('PublicRifasController', () => {
  it('está marcado como público (sin JWT ni token)', () => {
    const reflector = new Reflector();
    expect(reflector.get(IS_PUBLIC_KEY, PublicRifasController)).toBe(true);
  });

  it('delega en el servicio con el slug', async () => {
    const service = {
      findPublicBySlug: jest.fn().mockResolvedValue({ ok: 1 }),
    };
    const controller = new PublicRifasController(service as any);

    await expect(controller.findOne('mi-rifa')).resolves.toEqual({ ok: 1 });
    expect(service.findPublicBySlug).toHaveBeenCalledWith('mi-rifa');
  });
});

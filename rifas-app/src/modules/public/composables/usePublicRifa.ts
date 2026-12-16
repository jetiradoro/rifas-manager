import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import axios from 'axios';
import { appConfig } from 'src/config';
import { syncTickets, type PublicTicket } from './publicTickets';

/** Premio público: solo orden, nombre opcional y número ganador. */
export interface PublicPrize {
  order: number;
  name: string | null;
  ticketNumber: number;
}

interface PublicRifaResponse {
  name: string;
  fecha: string;
  n_prizes: number;
  prizes: PublicPrize[];
  tickets: PublicTicket[];
}

/**
 * Cliente sin interceptores globales: el endpoint es público y los fallos del
 * polling no deben mostrar notificaciones cada pocos segundos.
 */
const publicApi = axios.create({ baseURL: appConfig.apiBaseUrl });

/**
 * Carga una rifa pública y la mantiene actualizada con polling.
 * Los tickets se modifican en sitio (sin recrear la lista) para no perder el scroll.
 * El polling se pausa con la pestaña oculta y reintenta tras un error.
 * @param slug Slug de la rifa
 */
export function usePublicRifa(slug: string) {
  const info = ref<Pick<PublicRifaResponse, 'name' | 'fecha' | 'n_prizes'> | null>(null);
  const prizes = ref<PublicPrize[]>([]);
  const tickets = reactive<PublicTicket[]>([]);
  const loading = ref(true);
  const notFound = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let stopped = false;

  const counts = computed(() => ({
    available: tickets.filter((t) => t.status === 'available').length,
    reserved: tickets.filter((t) => t.status === 'reserved').length,
    paid: tickets.filter((t) => t.status === 'paid').length,
  }));

  /**
   * Consulta la API y aplica los cambios. Ante un error conserva los datos.
   */
  async function refresh() {
    try {
      const { data } = await publicApi.get<PublicRifaResponse>(
        `/public/rifas/${encodeURIComponent(slug)}`,
      );
      info.value = { name: data.name, fecha: data.fecha, n_prizes: data.n_prizes };
      prizes.value = data.prizes;
      syncTickets(tickets, data.tickets);
      notFound.value = false;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        notFound.value = true;
      }
    } finally {
      loading.value = false;
    }
  }

  /**
   * Programa la siguiente consulta (encadenada: nunca se solapan peticiones).
   */
  function schedule() {
    if (stopped || notFound.value) return;
    timer = setTimeout(() => {
      void (async () => {
        if (document.visibilityState === 'visible') await refresh();
        schedule();
      })();
    }, appConfig.publicRefreshSeconds * 1000);
  }

  /**
   * Al volver a la pestaña se actualiza al instante.
   */
  function onVisibility() {
    if (document.visibilityState === 'visible' && !notFound.value) void refresh();
  }

  onMounted(async () => {
    await refresh();
    schedule();
    document.addEventListener('visibilitychange', onVisibility);
  });

  onBeforeUnmount(() => {
    stopped = true;
    if (timer) clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisibility);
  });

  return { info, prizes, tickets, counts, loading, notFound };
}

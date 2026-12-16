<template>
  <q-layout view="hHh lpR fFf">
    <q-page-container>
      <q-page class="public-page">
        <div class="public-content">
          <div v-if="loading" class="text-center q-py-xl">
            <q-spinner color="primary" size="40px" />
          </div>

          <div v-else-if="notFound || !info" class="text-center text-grey-7 q-py-xl">
            <q-icon name="search_off" size="56px" />
            <div class="text-h6 q-mt-sm">Rifa no encontrada</div>
          </div>

          <template v-else>
            <header class="q-mb-md">
              <h1 class="text-h5 text-weight-bold q-ma-none">{{ info.name }}</h1>
              <div class="text-caption text-grey-7 row items-center q-gutter-xs q-mt-xs">
                <q-icon name="event" size="16px" />
                <span>{{ formatDate(info.fecha) }}</span>
              </div>

              <div class="row q-gutter-sm q-mt-sm" role="group" aria-label="Filtrar por estado">
                <q-chip
                  v-for="opt in statusChips"
                  :key="opt.value"
                  clickable
                  dense
                  :color="opt.color"
                  :text-color="status === opt.value ? 'white' : opt.color"
                  :outline="status !== opt.value"
                  :aria-pressed="status === opt.value"
                  @click="toggleStatus(opt.value)"
                >
                  {{ opt.label }}: {{ counts[opt.value] }}
                </q-chip>
              </div>

              <div v-if="prizes.length" class="q-mt-sm">
                <div class="text-caption text-grey-7 text-uppercase">Premios</div>
                <div class="row q-gutter-sm q-mt-xs">
                  <q-chip
                    v-for="p in prizes"
                    :key="p.order"
                    dense
                    icon="emoji_events"
                    color="amber-2"
                  >
                    {{ p.name || `${p.order}.º premio` }} · Nº {{ p.ticketNumber }}
                  </q-chip>
                </div>
              </div>
            </header>

            <q-input
              v-model="search"
              dense
              outlined
              clearable
              inputmode="numeric"
              placeholder="Buscar número"
              class="q-mb-md"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>

            <div class="public-grid">
              <PublicTicket v-for="t in visibleTickets" :key="t.number" :ticket="t" />
            </div>

            <div v-if="!visibleTickets.length" class="text-center text-grey-7 q-py-lg">
              No hay números que coincidan
            </div>
          </template>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { formatDate } from 'src/utils/helpers';
import type { TicketStatus } from 'src/modules/tickets/constants/ticket-status';
import { usePublicRifa } from '../composables/usePublicRifa';
import { filterTickets } from '../composables/publicTickets';
import PublicTicket from '../components/PublicTicket.vue';

const route = useRoute();
const { info, prizes, tickets, counts, loading, notFound } = usePublicRifa(
  String(route.params.slug),
);

const search = ref('');
const status = ref<TicketStatus | null>(null);

const statusChips: { value: TicketStatus; label: string; color: string }[] = [
  { value: 'available', label: 'Libres', color: 'grey' },
  { value: 'reserved', label: 'Reservados', color: 'orange' },
  { value: 'paid', label: 'Pagados', color: 'green' },
];

/**
 * Activa el filtro de un estado; pulsar el activo lo desactiva.
 * @param value Estado pulsado
 */
function toggleStatus(value: TicketStatus) {
  status.value = status.value === value ? null : value;
}

/** Tickets filtrados; se recalcula solo cuando cambia un estado. */
const visibleTickets = computed(() => filterTickets(tickets, search.value ?? '', status.value));
</script>

<style scoped>
.public-page {
  background: #fafafa;
}
.public-content {
  padding: 12px;
  width: 100%;
}
.public-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
  gap: 8px;
}
</style>

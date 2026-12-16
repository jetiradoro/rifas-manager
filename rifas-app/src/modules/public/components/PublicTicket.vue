<template>
  <div class="p-ticket" :class="`p-ticket--${ticket.status}`" :aria-label="label">
    {{ ticket.number }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { getTicketStatusLabel } from 'src/modules/tickets/constants/ticket-status';
import type { PublicTicket } from '../composables/publicTickets';

const props = defineProps<{ ticket: PublicTicket }>();

const label = computed(
  () => `Ticket ${props.ticket.number}: ${getTicketStatusLabel(props.ticket.status)}`,
);
</script>

<style scoped>
/* Boleto compacto con muescas laterales; solo lectura, no interactivo */
.p-ticket {
  --c: #9e9e9e;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  font-weight: 600;
  font-size: 0.85rem;
  color: #fff;
  background:
    radial-gradient(circle at 0 50%, transparent 5px, var(--c) 5.5px) left / 51% 100% no-repeat,
    radial-gradient(circle at 100% 50%, transparent 5px, var(--c) 5.5px) right / 51% 100% no-repeat;
  border-radius: 4px;
  pointer-events: none;
  user-select: none;
  transition: background-color 0.3s;
}
.p-ticket--available {
  --c: #9e9e9e;
}
.p-ticket--reserved {
  --c: #fb8c00;
}
.p-ticket--paid {
  --c: #43a047;
}
</style>

<template>
    <q-card style="min-width: 320px; max-width: 480px; width: 100%">
        <q-card-section>
            <div class="text-h6">Enlace de invitación</div>
            <div class="text-caption text-grey-7">
                Para {{ userName }}. Válido 24 h y de un solo uso. Compártelo por un canal
                privado.
            </div>
        </q-card-section>
        <q-card-section>
            <q-input :model-value="url" readonly dense outlined autogrow>
                <template #append>
                    <q-btn flat round dense icon="content_copy" @click="copy" />
                </template>
            </q-input>
            <div class="text-caption text-grey-7 q-mt-sm">Caduca el {{ expiresLabel }}</div>
        </q-card-section>
        <q-separator />
        <q-card-actions align="right">
            <q-btn flat no-caps label="Cerrar" @click="emit('close')" />
            <q-btn unelevated no-caps color="primary" icon="content_copy" label="Copiar enlace" @click="copy" />
        </q-card-actions>
    </q-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { copyToClipboard, date, useQuasar } from 'quasar';
import { buildInvitationUrl, type Invitation } from 'src/modules/users/stores/users-store';

const props = defineProps<{
    userName: string;
    invitation: Invitation;
}>();

const emit = defineEmits<{ close: [] }>();

const $q = useQuasar();

const url = computed(() => buildInvitationUrl(props.invitation.token));
const expiresLabel = computed(() =>
    date.formatDate(props.invitation.expiresAt, 'DD/MM/YYYY HH:mm'),
);

/**
 * Copia el enlace al portapapeles.
 */
async function copy() {
    try {
        await copyToClipboard(url.value);
        $q.notify({ type: 'positive', message: 'Enlace copiado', position: 'top' });
    } catch {
        $q.notify({ type: 'negative', message: 'No se pudo copiar', position: 'top' });
    }
}
</script>

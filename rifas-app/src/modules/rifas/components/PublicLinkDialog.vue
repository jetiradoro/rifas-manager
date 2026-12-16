<template>
  <q-dialog v-model="visible">
    <q-card style="min-width: 320px; max-width: 520px; width: 100%">
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6">Enlace público</div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup />
      </q-card-section>

      <q-card-section>
        <div class="text-caption text-grey-7 q-mb-sm">
          Cualquiera con este enlace puede consultar los números de la rifa, sin iniciar sesión.
        </div>
        <q-input :model-value="url" readonly outlined dense @focus="selectAll">
          <template #append>
            <q-btn flat round dense icon="content_copy" aria-label="Copiar" @click="copy" />
          </template>
        </q-input>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat no-caps icon="content_copy" label="Copiar" @click="copy" />
        <q-btn v-if="canShare" flat no-caps icon="share" label="Compartir" @click="share" />
        <q-btn color="primary" no-caps icon="open_in_new" label="Abrir" @click="openInNewTab" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { copyToClipboard, useQuasar } from 'quasar';

const props = defineProps<{ slug: string }>();

const $q = useQuasar();
const visible = ref(false);

/** URL completa de la landing (el router de la app usa modo hash). */
const url = computed(() => `${window.location.origin}/#/tickets/${props.slug}`);
const canShare = computed(() => typeof navigator !== 'undefined' && !!navigator.share);

/**
 * Abre el diálogo.
 */
function open() {
  visible.value = true;
}

/**
 * Selecciona el texto del campo al enfocarlo.
 * @param event Evento de foco
 */
function selectAll(event: Event) {
  (event.target as HTMLInputElement).select();
}

/**
 * Copia la URL al portapapeles y avisa al usuario.
 */
async function copy() {
  try {
    await copyToClipboard(url.value);
    $q.notify({ type: 'positive', message: 'Enlace copiado' });
  } catch {
    $q.notify({ type: 'negative', message: 'No se pudo copiar el enlace' });
  }
}

/**
 * Abre el menú nativo de compartir (móvil).
 */
async function share() {
  try {
    await navigator.share({ title: 'Rifa', url: url.value });
  } catch {
    // El usuario canceló el diálogo de compartir
  }
}

/**
 * Abre la landing en una pestaña nueva.
 */
function openInNewTab() {
  window.open(url.value, '_blank', 'noopener');
}

defineExpose({ open });
</script>

<template>
  <q-page class="flex flex-center">
    <q-card class="invitation-card" flat bordered>
      <q-card-section v-if="loading" class="text-center">
        <q-spinner size="32px" color="primary" />
      </q-card-section>

      <template v-else-if="invitee">
        <q-card-section class="text-center q-pb-none">
          <div class="text-h5 text-weight-bold q-mb-xs">Activa tu cuenta</div>
          <div class="text-grey-7">Define tu contraseña para acceder</div>
        </q-card-section>
        <q-card-section>
          <q-form class="q-gutter-md" @submit.prevent="onSubmit">
            <q-input :model-value="invitee.name" label="Nombre" outlined dense readonly />
            <q-input :model-value="invitee.email" label="Email" outlined dense readonly />
            <q-input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              label="Contraseña"
              outlined
              dense
              autofocus
              :rules="[
                (val) => !!val || 'La contraseña es obligatoria',
                (val) => val.length >= 6 || 'Mínimo 6 caracteres',
              ]"
            >
              <template #append>
                <q-icon
                  :name="showPassword ? 'visibility' : 'visibility_off'"
                  class="cursor-pointer"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>
            <q-input
              v-model="confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              label="Repetir contraseña"
              outlined
              dense
              :rules="[
                (val) => !!val || 'Repite la contraseña',
                (val) => val === password || 'Las contraseñas no coinciden',
              ]"
            />
            <q-btn
              type="submit"
              color="primary"
              label="Guardar"
              no-caps
              unelevated
              class="full-width"
              :loading="saving"
            />
          </q-form>
        </q-card-section>
      </template>

      <q-card-section v-else class="text-center">
        <q-icon name="link_off" size="40px" class="text-grey-6 q-mb-sm" />
        <div class="text-subtitle1 text-weight-medium">Invitación no válida</div>
        <div class="text-grey-7">El enlace ha caducado o ya fue utilizado. Pide uno nuevo.</div>
        <q-btn flat no-caps color="primary" label="Ir al login" class="q-mt-md" to="/login" />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { api } from 'boot/axios';

const route = useRoute();
const router = useRouter();
const $q = useQuasar();

const token = String(route.params.token ?? '');
const loading = ref(true);
const saving = ref(false);
const invitee = ref<{ name: string; email: string } | null>(null);
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);

onMounted(async () => {
  try {
    const { data } = await api.get<{ name: string; email: string }>(
      `/auth/invitations/${encodeURIComponent(token)}`,
    );
    invitee.value = data;
  } catch {
    invitee.value = null;
  } finally {
    loading.value = false;
  }
});

/**
 * Envía la contraseña y redirige al login.
 */
async function onSubmit() {
  saving.value = true;
  try {
    await api.post(`/auth/invitations/${encodeURIComponent(token)}/accept`, {
      password: password.value,
    });
    $q.notify({
      type: 'positive',
      message: 'Contraseña establecida. Ya puedes iniciar sesión.',
      position: 'top',
    });
    await router.push('/login');
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: 'No se pudo guardar la contraseña',
      caption: (err as Error).message,
      position: 'top',
    });
  } finally {
    saving.value = false;
  }
}
</script>

<style lang="scss" scoped>
.invitation-card {
  width: 100%;
  max-width: 400px;
  border-radius: 12px;
}
</style>

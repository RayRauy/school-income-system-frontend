
<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getRoleById, updateRole } from "@/api/role";

const route = useRoute();
const router = useRouter();
const roleId = Number(route.params.id);

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const form = reactive({
  name: "",
  description: "",
});

async function loadRole() {
  if (!Number.isInteger(roleId) || roleId <= 0) {
    errorMessage.value = "Invalid role ID.";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    const role = await getRoleById(roleId);
    form.name = role.name;
    form.description = role.description ?? "";
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to load role.";
  } finally {
    loading.value = false;
  }
}

async function saveRole() {
  errorMessage.value = "";

  if (!form.name.trim()) {
    errorMessage.value = "Role name is required.";
    return;
  }

  saving.value = true;
  try {
    await updateRole(roleId, form);
    await router.push("/roles");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to update role.";
  } finally {
    saving.value = false;
  }
}

onMounted(loadRole);
</script>

<template>
  <main class="page">
    <section class="form-card">
      <h1>Update Role</h1>
      <p class="subtitle">Edit the role details.</p>

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <p v-if="loading">Loading role...</p>

      <form v-else @submit.prevent="saveRole">
        <label>
          Role Name
          <input v-model="form.name" maxlength="255" required />
        </label>

        <label>
          Description
          <textarea
            v-model="form.description"
            maxlength="255"
            rows="4"
          />
        </label>

        <div class="actions">
          <button class="primary" type="submit" :disabled="saving">
            {{ saving ? "Saving..." : "Save Changes" }}
          </button>
          <button class="secondary" type="button" @click="router.push('/roles')">
            Cancel
          </button>
        </div>
      </form>
    </section>
  </main>
</template>

<style scoped>
.page { min-height: 100vh; padding: 28px; background: #f8fafc; color: #1e293b; }
.form-card { max-width: 700px; margin: auto; padding: 26px; background: white; border: 1px solid #e2e8f0; border-radius: 12px; }
h1 { margin: 0 0 8px; font-size: 28px; }
.subtitle { margin-bottom: 24px; color: #64748b; }
form { display: grid; gap: 18px; }
label { display: grid; gap: 8px; font-size: 14px; font-weight: 600; }
input, textarea { box-sizing: border-box; width: 100%; padding: 11px 12px; border: 1px solid #cbd5e1; border-radius: 7px; font: inherit; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
button { padding: 11px 16px; border: 0; border-radius: 7px; font-weight: 600; cursor: pointer; }
button:disabled { opacity: .5; cursor: not-allowed; }
.primary { color: white; background: #0f766e; }
.secondary { color: #334155; background: #e2e8f0; }
.error { padding: 12px; color: #b91c1c; background: #fee2e2; border-radius: 8px; }
</style>

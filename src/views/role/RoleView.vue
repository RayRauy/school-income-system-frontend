
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { deleteRole, getRoles } from "@/api/role";
import type { Role } from "@/model/role.model";

const router = useRouter();

const roles = ref<Role[]>([]);
const loading = ref(false);
const errorMessage = ref("");
const searchName = ref("");

const currentPage = ref(0);
const pageSize = ref(10);
const totalPages = ref(0);
const totalElements = ref(0);

async function loadRoles() {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getRoles(
      currentPage.value,
      pageSize.value,
      searchName.value,
    );

    roles.value = response.data ?? [];
    totalPages.value = response.pagination?.totalPages ?? 0;
    totalElements.value = response.pagination?.totalElements ?? 0;
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to load roles.";
  } finally {
    loading.value = false;
  }
}

async function searchRoles() {
  currentPage.value = 0;
  await loadRoles();
}

async function resetSearch() {
  searchName.value = "";
  currentPage.value = 0;
  await loadRoles();
}

async function changePage(page: number) {
  if (page < 0 || page >= totalPages.value || loading.value) return;

  currentPage.value = page;
  await loadRoles();
}

function createRolePage() {
  router.push("/roles/create");
}

function editRolePage(role: Role) {
  router.push(`/roles/edit/${role.id}`);
}

async function removeRole(role: Role) {
  if (!window.confirm(`Delete role "${role.name}"?`)) return;

  errorMessage.value = "";

  try {
    await deleteRole(role.id);

    if (roles.value.length === 1 && currentPage.value > 0) {
      currentPage.value--;
    }

    await loadRoles();
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to delete role.";
  }
}

onMounted(loadRoles);
</script>

<template>
  <main class="page">
    <header class="page-header">
      <div>
        <h1>Role Management</h1>
        <p>Create, edit, and manage roles.</p>
      </div>

      <button class="primary" @click="createRolePage">
        + Create Role
      </button>
    </header>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <section class="toolbar">
      <input
        v-model="searchName"
        placeholder="Search role by name..."
        @keyup.enter="searchRoles"
      />
      <button class="primary" @click="searchRoles">Search</button>
      <button class="secondary" @click="resetSearch">Reset</button>
    </section>

    <section class="table-card">
      <div class="table-heading">
        <h2>Roles</h2>
        <span>{{ totalElements }} roles</span>
      </div>

      <p v-if="loading" class="empty">Loading roles...</p>
      <p v-else-if="roles.length === 0" class="empty">No roles found.</p>

      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="role in roles" :key="role.id">
              <td>{{ role.id }}</td>
              <td>{{ role.name }}</td>
              <td>{{ role.description || "-" }}</td>
              <td class="actions">
                <button class="edit" @click="editRolePage(role)">Edit</button>
                <button class="delete" @click="removeRole(role)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="pagination">
        <button
          class="secondary"
          :disabled="currentPage === 0 || loading"
          @click="changePage(currentPage - 1)"
        >
          Previous
        </button>

        <span>
          Page {{ totalPages ? currentPage + 1 : 0 }} of {{ totalPages }}
        </span>

        <button
          class="secondary"
          :disabled="loading || currentPage + 1 >= totalPages"
          @click="changePage(currentPage + 1)"
        >
          Next
        </button>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.page { min-height: 100vh; padding: 28px; color: #1e293b; background: #f8fafc; }
.page-header, .toolbar, .table-heading, .pagination { display: flex; align-items: center; gap: 12px; }
.page-header, .table-heading { justify-content: space-between; }
.page-header { margin-bottom: 24px; }
h1 { margin: 0 0 8px; font-size: 28px; }
.page-header p { margin: 0; color: #64748b; }
.toolbar { margin-bottom: 20px; }
input { box-sizing: border-box; width: 100%; max-width: 380px; padding: 11px 12px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 15px; }
button { padding: 10px 15px; border: 0; border-radius: 7px; font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; }
button:disabled { opacity: .5; cursor: not-allowed; }
.primary { color: white; background: #0f766e; }
.secondary { color: #334155; background: #e2e8f0; }
.table-card { padding: 22px; background: white; border: 1px solid #e2e8f0; border-radius: 12px; }
.table-heading { margin-bottom: 18px; }
.table-heading h2 { margin: 0; font-size: 20px; }
.table-heading span { color: #64748b; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th, td { padding: 14px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
th { color: #475569; background: #f8fafc; }
.actions { white-space: nowrap; }
.edit { margin-right: 8px; color: #1d4ed8; background: #dbeafe; }
.delete { color: #b91c1c; background: #fee2e2; }
.empty { padding: 28px; color: #64748b; text-align: center; }
.pagination { justify-content: center; margin-top: 20px; font-size: 15px; }
.error { margin-bottom: 18px; padding: 12px; color: #b91c1c; background: #fee2e2; border-radius: 8px; }
@media (max-width: 700px) {
  .page { padding: 16px; }
  .toolbar { flex-wrap: wrap; }
}
</style>

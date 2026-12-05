
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { deleteUser, getUser } from "@/api/user";
import type { UserModel } from "@/model/user.model";

const router = useRouter();

const users = ref<UserModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");
const searchName = ref("");

const currentPage = ref(0);
const pageSize = ref(10);
const totalPages = ref(0);
const totalElements = ref(0);

function getProfileUrl(profile?: string | null): string {
  if (!profile) return "";

  if (/^https?:\/\//i.test(profile)) {
    return profile;
  }

  return `http://localhost:9005/${profile.replace(/^\/+/, "")}`;
}
async function loadUsers() {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getUser(
      currentPage.value,
      pageSize.value,
      searchName.value,
    );

    users.value = response.data ?? [];
    totalPages.value = response.pagination?.totalPages ?? 0;
    totalElements.value = response.pagination?.totalElements ?? 0;
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to load users.";
  } finally {
    loading.value = false;
  }
}

async function searchUsers() {
  currentPage.value = 0;
  await loadUsers();
}

async function resetSearch() {
  searchName.value = "";
  currentPage.value = 0;
  await loadUsers();
}

async function changePage(page: number) {
  if (page < 0 || page >= totalPages.value || loading.value) return;

  currentPage.value = page;
  await loadUsers();
}

function createUserPage() {
  router.push("/users/create");
}

function editUserPage(user: UserModel) {
  router.push(`/users/edit/${user.id}`);
}

async function removeUser(user: UserModel) {
  if (!window.confirm(`Delete user "${user.name}"?`)) return;

  errorMessage.value = "";

  try {
    await deleteUser(user.id);

    if (users.value.length === 1 && currentPage.value > 0) {
      currentPage.value--;
    }

    await loadUsers();
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to delete user.";
  }
}

onMounted(loadUsers);
</script>

<template>
  <main class="page">
    <header class="page-header">
      <div>
        <h1>User Management</h1>
        <p>Manage users, account status, and assigned roles.</p>
      </div>

      <button class="primary" @click="createUserPage">
        + Create User
      </button>
    </header>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <section class="toolbar">
      <input
        v-model="searchName"
        placeholder="Search by user name..."
        @keyup.enter="searchUsers"
      />
      <button class="primary" @click="searchUsers">Search</button>
      <button class="secondary" @click="resetSearch">Reset</button>
    </section>

    <section class="table-card">
      <div class="table-heading">
        <h2>Users</h2>
        <span>{{ totalElements }} users</span>
      </div>

      <p v-if="loading" class="empty">Loading users...</p>
      <p v-else-if="users.length === 0" class="empty">No users found.</p>

      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Image</th>
              <th>Roles</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.id }}</td>
              <td>{{ user.name }}</td>
              <td>{{ user.email }}</td>
              <td>
                <img
                  v-if="user.profileUrl"
                  :src="getProfileUrl(user.profileUrl)"
                  :alt="user.name + ' profile'"
                  class="profile-image"
                />
                <div v-else class="profile-placeholder">
                No image
                </div>
              </td>
              <td>{{ user.roles?.join(", ") || "No roles" }}</td>
              <td>
                <span :class="user.enabled ? 'active' : 'inactive'">
                  {{ user.enabled ? "Enabled" : "Disabled" }}
                </span>
              </td>
              <td class="actions">
                <button class="edit" @click="editUserPage(user)">
                  Edit
                </button>
                <button class="delete" @click="removeUser(user)">
                  Delete
                </button>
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
.profile-image {
  display: block;
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 50%;
  border: 1px solid #e2e8f0;
  background: #f1f5f9;
}

.profile-placeholder {
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #e2e8f0;
  color: #64748b;
  font-size: 10px;
  text-align: center;
}
.page {
  min-height: 100vh;
  padding: 28px;
  color: #1e293b;
  background: #f8fafc;
}
.page-header, .toolbar, .table-heading, .pagination {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-header, .table-heading {
  justify-content: space-between;
}
.page-header { margin-bottom: 24px; }
h1 { margin: 0 0 8px; font-size: 28px; }
.page-header p { margin: 0; color: #64748b; }
.toolbar { margin-bottom: 20px; }
input {
  box-sizing: border-box;
  width: 100%;
  max-width: 380px;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 15px;
}
button {
  padding: 10px 15px;
  border: 0;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
button:disabled { opacity: .5; cursor: not-allowed; }
.primary { color: white; background: #0f766e; }
.secondary { color: #334155; background: #e2e8f0; }
.table-card {
  padding: 22px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.table-heading { margin-bottom: 18px; }
.table-heading h2 { margin: 0; font-size: 20px; }
.table-heading span { color: #64748b; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; text-align: left; }
th, td {
  padding: 14px 12px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
}
th { color: #475569; background: #f8fafc; }
.active, .inactive {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
}
.active { color: #166534; background: #dcfce7; }
.inactive { color: #991b1b; background: #fee2e2; }
.actions { white-space: nowrap; }
.edit { margin-right: 8px; color: #1d4ed8; background: #dbeafe; }
.delete { color: #b91c1c; background: #fee2e2; }
.empty { padding: 28px; color: #64748b; text-align: center; }
.pagination { justify-content: center; margin-top: 20px; font-size: 15px; }
.error { padding: 12px; color: #b91c1c; background: #fee2e2; border-radius: 8px; }
@media (max-width: 700px) {
  .page { padding: 16px; }
  .page-header { align-items: flex-start; }
  .toolbar { flex-wrap: wrap; }
}
</style>

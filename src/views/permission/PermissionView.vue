
<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";

import type { PermissionModel } from "@/model/permission.model";
import {
  getAllPermissions,
  deletePermission,
} from "@/api/permission";

const router = useRouter();

// Permission data
const permissions = ref<PermissionModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");

// Search
const searchQuery = ref("");

// Statistics
const totalPermissions = computed(() => permissions.value.length);

// Filter permissions
const filteredPermissions = computed(() => {
  return permissions.value.filter((permission) => {
    const query = searchQuery.value.toLowerCase();

    const matchesName =
      permission.name?.toLowerCase().includes(query);

    const matchesDescription =
      permission.description?.toLowerCase().includes(query);

    return matchesName || matchesDescription;
  });
});

// Fetch permissions
const fetchPermissions = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    permissions.value = await getAllPermissions();
  } catch (error) {
    console.error("Failed to fetch permissions:", error);
    errorMessage.value = "Unable to load permissions. Please try again.";
  } finally {
    loading.value = false;
  }
};

// Navigate to create
const goToCreate = () => {
  router.push("/permission/create");
};

// Navigate to update
const goToUpdate = (id: number) => {
  router.push(`/permission/${id}/edit`);
};

// Delete permission
const handleDelete = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this permission?")) {
    return;
  }

  try {
    await deletePermission(id);
    await fetchPermissions();
  } catch (error) {
    console.error("Failed to delete permission:", error);
    window.alert("Unable to delete permission.");
  }
};

// Load data
onMounted(fetchPermissions);
</script>

<template>
  <div class="permission-page">
    <!-- Page header -->
    <div class="page-header">
      <div>
        <h1>Permission Management</h1>
        <p>Manage your system permissions and their descriptions.</p>
      </div>

      <button class="add-button" @click="goToCreate">
        <span>+</span> Add Permission
      </button>
    </div>

    <!-- Statistics -->
    <div class="statistics">
      <div class="stat-card">
        <div class="stat-icon blue">🔐</div>
        <div>
          <p>Total Permissions</p>
          <h2>{{ totalPermissions }}</h2>
        </div>
      </div>
    </div>

    <!-- Search -->
    <div class="filter-section">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search permission name or description..."
        class="search-input"
      />
    </div>

    <!-- Permission table -->
    <div class="table-container">
      <div v-if="loading" class="message">
        Loading permissions...
      </div>

      <div v-else-if="errorMessage" class="message error">
        {{ errorMessage }}
        <button class="retry-button" @click="fetchPermissions">
          Try Again
        </button>
      </div>

      <div v-else-if="filteredPermissions.length === 0" class="message">
        No permissions found.
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>#</th>
            <th>Permission Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(permission, index) in filteredPermissions"
            :key="permission.id"
          >
            <td>{{ index + 1 }}</td>

            <td class="permission-name">
              {{ permission.name }}
            </td>

            <td>{{ permission.description || "-" }}</td>

            <td>
              <div class="action-buttons">
                <button
                  class="action-button edit"
                  title="Edit permission"
                  @click="goToUpdate(permission.id)"
                >
                  Edit
                </button>

                <button
                  class="action-button delete"
                  title="Delete permission"
                  @click="handleDelete(permission.id)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.permission-page {
  padding: 28px;
  min-height: 100%;
  background: #f5f9ff;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.page-header h1 {
  margin: 0;
  color: #23466d;
  font-size: 26px;
}

.page-header p {
  margin: 7px 0 0;
  color: #7a8da5;
  font-size: 14px;
}

.add-button {
  background: #3998e5;
  color: white;
  border: none;
  padding: 11px 18px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.add-button:hover {
  background: #267fc9;
}

.statistics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e3edf8;
}

.stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 20px;
}

.stat-icon.blue {
  background: #e4f2ff;
  color: #2988d4;
}

.stat-card p {
  margin: 0 0 6px;
  color: #8190a4;
  font-size: 13px;
}

.stat-card h2 {
  margin: 0;
  color: #294968;
  font-size: 23px;
}

.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.search-input {
  width: 350px;
  padding: 11px 14px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #36516e;
  outline: none;
  font-size: 14px;
}

.search-input:focus {
  border-color: #3998e5;
}

.table-container {
  background: white;
  border: 1px solid #e3edf8;
  border-radius: 12px;
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 750px;
  border-collapse: collapse;
  text-align: left;
}

th {
  background: #edf5ff;
  color: #56718f;
  font-size: 12px;
  font-weight: 600;
  padding: 15px 13px;
  white-space: nowrap;
}

td {
  padding: 15px 13px;
  border-bottom: 1px solid #edf1f6;
  color: #53677f;
  font-size: 13px;
}

tbody tr:hover {
  background: #f8fbff;
}

.permission-name {
  color: #2c5f91;
  font-weight: 600;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-button {
  padding: 7px 11px;
  border: none;
  border-radius: 5px;
  font-size: 11px;
  cursor: pointer;
}

.action-button.edit {
  background: #e7f2ff;
  color: #267dc1;
}

.action-button.delete {
  background: #ffebeb;
  color: #d34b4b;
}

.message {
  padding: 35px;
  text-align: center;
  color: #7a8da5;
}

.message.error {
  color: #d34b4b;
}

.retry-button {
  margin-left: 10px;
  padding: 7px 12px;
  border: none;
  border-radius: 6px;
  background: #3998e5;
  color: white;
  cursor: pointer;
}

@media (max-width: 768px) {
  .permission-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    gap: 15px;
    flex-direction: column;
  }

  .filter-section {
    flex-direction: column;
  }

  .search-input {
    width: auto;
  }
}
</style>

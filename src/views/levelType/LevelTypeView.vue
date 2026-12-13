
<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { LevelTypeModel } from "@/model/course.model";
import {
  getAllLevelTypes,
  deleteLevelType,
} from "@/api/levelType";

const router = useRouter();

const levelTypes = ref<LevelTypeModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");

const searchName = ref("");

const currentPage = ref(0);
const pageSize = ref(10);
const totalPages = ref(0);
const totalElements = ref(0);

const totalLevelTypes = computed(() => totalElements.value);

const fetchLevelTypes = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getAllLevelTypes(
      currentPage.value,
      pageSize.value,
      searchName.value.trim() || undefined,
    );

    levelTypes.value = response.data.data ?? [];
    totalPages.value = response.data.pagination?.totalPages ?? 0;
    totalElements.value = response.data.pagination?.totalElements ?? 0;
  } catch (error) {
    console.error("Failed to fetch level types:", error);
    errorMessage.value = "Unable to load level types. Please try again.";
    levelTypes.value = [];
  } finally {
    loading.value = false;
  }
};

const searchLevelTypes = async () => {
  currentPage.value = 0;
  await fetchLevelTypes();
};

const resetFilters = async () => {
  searchName.value = "";
  currentPage.value = 0;
  await fetchLevelTypes();
};

const previousPage = async () => {
  if (currentPage.value > 0 && !loading.value) {
    currentPage.value--;
    await fetchLevelTypes();
  }
};

const nextPage = async () => {
  if (currentPage.value < totalPages.value - 1 && !loading.value) {
    currentPage.value++;
    await fetchLevelTypes();
  }
};

const goToCreate = () => {
  router.push("/level-type/create");
};

const goToUpdate = (id: number) => {
  router.push(`/level-type/${id}/edit`);
};

const handleDelete = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this level type?")) {
    return;
  }

  try {
    await deleteLevelType(id);
    await fetchLevelTypes();
    // window.alert("Level type deleted successfully!");
  } catch (error) {
    console.error("Failed to delete level type:", error);
    window.alert("Unable to delete level type.");
  }
};

onMounted(fetchLevelTypes);
</script>

<template>
  <div class="level-type-page">
    <div class="page-header">
      <div>
        <h1>Level Types</h1>
        <p>Manage the levels offered by your school.</p>
      </div>

      <button class="add-button" @click="goToCreate">
        + Add Level Type
      </button>
    </div>

    <div class="summary-card">
      <div class="summary-icon">📚</div>
      <div>
        <p>Total Level Types</p>
        <h2>{{ totalLevelTypes }}</h2>
      </div>
    </div>

    <div class="table-container">
      <div class="table-header">
        <div>
          <h2>Level Type List</h2>
          <p>View and manage all level types.</p>
        </div>
      </div>

      <div class="filter-card">
        <div class="filter-grid">
          <div class="filter-group">
            <label for="searchName">Level Type Name</label>
            <input
              id="searchName"
              v-model="searchName"
              type="text"
              placeholder="Search level type name..."
              @keyup.enter="searchLevelTypes"
            />
          </div>

          <div class="filter-actions">
            <button
              class="search-button"
              @click="searchLevelTypes"
              :disabled="loading"
            >
              Search
            </button>

            <button
              class="reset-button"
              @click="resetFilters"
              :disabled="loading"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" class="message">
        Loading level types...
      </div>

      <div v-else-if="errorMessage" class="message error-message">
        {{ errorMessage }}
      </div>

      <div v-else-if="levelTypes.length === 0" class="message">
        No level types found.
      </div>

      <div v-else class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Level Type Name</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(level, index) in levelTypes"
              :key="level.id"
            >
              <td>{{ currentPage * pageSize + index + 1 }}</td>
              <td class="level-name">{{ level.name }}</td>
              <td>
                <div class="action-buttons">
                  <button
                    class="edit-button"
                    @click="goToUpdate(level.id)"
                  >
                    Edit
                  </button>

                  <button
                    class="delete-button"
                    @click="handleDelete(level.id)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination">
        <span>
          Page {{ totalPages === 0 ? 0 : currentPage + 1 }}
          of {{ totalPages }}
        </span>

        <div class="pagination-buttons">
          <button
            :disabled="currentPage === 0 || loading"
            @click="previousPage"
          >
            Previous
          </button>

          <button
            :disabled="currentPage >= totalPages - 1 || loading"
            @click="nextPage"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.level-type-page {
  min-height: 100%;
  padding: 28px;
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
  margin-top: 7px;
  color: #7a8da5;
  font-size: 14px;
}

.add-button {
  padding: 11px 18px;
  border: none;
  border-radius: 8px;
  background: #3998e5;
  color: white;
  font-size: 14px;
  cursor: pointer;
}

.add-button:hover {
  background: #267fc9;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 16px;
  width: fit-content;
  min-width: 220px;
  margin-bottom: 25px;
  padding: 20px 25px;
  border: 1px solid #e3edf8;
  border-radius: 12px;
  background: white;
}

.summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: #eaf4ff;
  font-size: 23px;
}

.summary-card p {
  margin: 0;
  color: #7a8da5;
  font-size: 13px;
}

.summary-card h2 {
  margin: 5px 0 0;
  color: #23466d;
  font-size: 23px;
}

.table-container {
  padding: 25px;
  border: 1px solid #e3edf8;
  border-radius: 12px;
  background: white;
}

.table-header {
  margin-bottom: 22px;
}

.table-header h2 {
  margin: 0;
  color: #294968;
  font-size: 18px;
}

.table-header p {
  margin: 6px 0 0;
  color: #8998aa;
  font-size: 13px;
}

.filter-card {
  background: #ffffff;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  margin-bottom: 20px;
}

.filter-grid {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
}

.filter-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-group label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.filter-group input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
}

.filter-group input:focus {
  border-color: #38a6d9;
}

.filter-actions {
  display: flex;
  gap: 10px;
}

.search-button,
.reset-button {
  height: 42px;
  padding: 0 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.search-button {
  background: #38a6d9;
  color: white;
}

.search-button:hover {
  background: #2188bd;
}

.reset-button {
  background: #f1f5f9;
  color: #475569;
}

.reset-button:hover {
  background: #e2e8f0;
}

.search-button:disabled,
.reset-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.table-responsive {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th {
  padding: 14px;
  background: #f5f9ff;
  color: #617b98;
  font-size: 13px;
  font-weight: 600;
}

td {
  padding: 15px 14px;
  border-bottom: 1px solid #edf1f6;
  color: #526b86;
  font-size: 14px;
}

.level-name {
  color: #294968;
  font-weight: 600;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.edit-button,
.delete-button {
  padding: 7px 13px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}

.edit-button {
  background: #eaf4ff;
  color: #3187cc;
}

.delete-button {
  background: #fff0f0;
  color: #d34b4b;
}

.message {
  padding: 30px;
  text-align: center;
  color: #7a8da5;
}

.error-message {
  color: #d34b4b;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #edf1f6;
}

.pagination span {
  color: #64748b;
  font-size: 14px;
}

.pagination-buttons {
  display: flex;
  gap: 10px;
}

.pagination-buttons button {
  min-width: 90px;
  height: 38px;
  padding: 0 16px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #3187cc;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.pagination-buttons button:hover:not(:disabled) {
  background: #eaf4ff;
  border-color: #3998e5;
}

.pagination-buttons button:disabled {
  background: #f1f5f9;
  color: #a0aec0;
  border-color: #e2e8f0;
  cursor: not-allowed;
}

@media (max-width: 650px) {
  .level-type-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }

  .table-container {
    padding: 16px;
  }

  .filter-grid {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-actions {
    width: 100%;
  }

  .filter-actions button {
    flex: 1;
  }

  .pagination {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .pagination-buttons button {
    flex: 1;
  }
}
</style>

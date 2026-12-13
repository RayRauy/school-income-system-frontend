
<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { CourseTypeModel } from "@/model/course.model";
import {
  getAllCourseTypes,
  deleteCourseType,
} from "@/api/courseType";

const router = useRouter();

const courseTypes = ref<CourseTypeModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");
// const searchQuery = ref("");
// const searchText = ref("");

// Filters
const searchName = ref('')
// const selectedCourseType = ref<number | ''>('')

const totalCourseTypes = computed(() => totalElements.value);

// const filteredCourseTypes = computed(() => {
//   return courseTypes.value.filter((type) =>
//     type.name.toLowerCase().includes(searchText.value.trim().toLowerCase()),
//   );
// });

// Pagination
const currentPage = ref(0)
const pageSize = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

const resetFilters = async () => {
  searchName.value = "";
  currentPage.value = 0;

  await fetchCourseTypes();
};

const searchCourseTypes = async () => {
  currentPage.value = 0
  await fetchCourseTypes()
}

const previousPage = async () => {
  if (currentPage.value > 0 && !loading.value) {
    currentPage.value--
    await fetchCourseTypes()
  }
}

const nextPage = async () => {
  if (currentPage.value < totalPages.value - 1 && !loading.value) {
    currentPage.value++
    await fetchCourseTypes()
  }
}

// onMounted(async () => {
//   await Promise.all([
//     fetchCourseTypes(),
//   ])
// })

const fetchCourseTypes = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getAllCourseTypes(
      currentPage.value,
      pageSize.value,
      searchName.value.trim() || undefined,
    );

    courseTypes.value = response.data.data ?? [];
    totalPages.value = response.data.pagination?.totalPages ?? 0;
    totalElements.value = response.data.pagination?.totalElements ?? 0;
  } catch (error) {
    console.error("Failed to fetch course types:", error);
    errorMessage.value = "Unable to load course types. Please try again.";
    courseTypes.value = [];
  } finally {
    loading.value = false;
  }
};
  // loading.value = true
  // errorMessage.value = ''

  // try {
  //   const response = await getAllCourseTypes(
  //     currentPage.value,
  //     pageSize.value,
  //     searchName.value.trim() || undefined,
  //     selectedCourseType.value === ''
  //       ? undefined
  //       : selectedCourseType.value,
  //   )

  //   courseTypes.value = response.data.data ?? []
  //   totalPages.value = response.data.pagination?.totalPages ?? 0
  //   totalElements.value = response.data.pagination?.totalElements ?? 0
  // } catch (error) {
  //   console.error(error)
  //   errorMessage.value = "Unable to load course types. Please try again.";
  //   courseTypes.value = []
  // } finally {
  //   loading.value = false
  // }


// Navigate to create page
const goToCreate = () => {
  router.push("/course-type/create");
};

// Navigate to update page
const goToUpdate = (id: number) => {
  router.push(`/course-type/${id}/edit`);
};

// Delete course type
const handleDelete = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this course type?")) {
    return;
  }

  try {
    await deleteCourseType(id);
    await fetchCourseTypes();
    // window.alert("Course type deleted successfully!");
  } catch (error) {
    console.error("Failed to delete course type:", error);
    window.alert("Unable to delete course type.");
  }
};

onMounted(fetchCourseTypes);
</script>

<template>
  <div class="course-type-page">
    <!-- Page heading -->
    <div class="page-header">
      <div>
        <h1>Course Types</h1>
        <p>Manage the types of courses offered by your school.</p>
      </div>

      <button class="add-button" @click="goToCreate">
        + Add Course Type
      </button>
    </div>

    <!-- Summary card -->
    <div class="summary-card">
      <div class="summary-icon">📚</div>
      <div>
        <p>Total Course Types</p>
        <h2>{{ totalCourseTypes }}</h2>
      </div>
    </div>

    <!-- Course type table -->
    <div class="table-container">
      <div class="table-header">
        <div>
          <h2>Course Type List</h2>
          <p>View and manage all course types.</p>
        </div>
        <div class="filter-card">
          <div class="filter-grid">
            <div class="filter-group">
              <label for="searchName">Course Type Name</label>
              <input
                id="searchName"
                v-model="searchName"
                type="text"
                placeholder="Search course type name..."
                @keyup.enter="searchCourseTypes"
              />
            </div>

    <div class="filter-actions">
      <button
        class="search-button"
        @click="searchCourseTypes"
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
      </div>

      <div v-if="loading" class="message">
        Loading course types...
      </div>

      <div v-else-if="errorMessage" class="message error-message">
        {{ errorMessage }}
      </div>

      <div v-else-if="courseTypes.length === 0" class="message">
        No course types found.
      </div>

      <div v-else class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Course Type Name</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(type, index) in courseTypes"
              :key="type.id"
            >
              <td>{{ index + 1 }}</td>
              <td class="type-name">{{ type.name }}</td>
              <td>
                <div class="action-buttons">
                  <button
                    class="edit-button"
                    @click="goToUpdate(type.id)"
                  >
                    Edit
                  </button>

                  <button
                    class="delete-button"
                    @click="handleDelete(type.id)"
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
.course-type-page {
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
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

.search-input {
  width: 250px;
  padding: 11px 13px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  outline: none;
  color: #36516e;
}

.search-input:focus {
  border-color: #3998e5;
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

.type-name {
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
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
  box-sizing: border-box;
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
  cursor: pointer;
  font-weight: 600;
}

.search-button {
  background: #38a6d9;
  color: white;
}

.reset-button {
  background: #f1f5f9;
  color: #475569;
}

.search-button:disabled,
.reset-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 650px) {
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
  background: #ffffff;
  color: #3187cc;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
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

@media (max-width: 500px) {
  .pagination {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }

  .pagination-buttons {
    width: 100%;
  }

  .pagination-buttons button {
    flex: 1;
  }
}
</style>

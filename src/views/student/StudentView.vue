
<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { getStudents, deleteStudent } from "@/api/student";
import type { Student, StudentFilter } from "@/model/student.model";
import type { Pagination } from "@/model/api-response.model";
import { useRouter } from "vue-router";

const router = useRouter();

// ================= NAVIGATION =================

function goToCreateStudent() {
  router.push("/student/create");
}

function goToViewStudent(id: number) {
  router.push(`/student/view/${id}`);
}

function goToUpdateStudent(id: number) {
  router.push(`/student/edit/${id}`);
}

// ================= IMAGE =================

function getImage(image?: string | null): string {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `http://localhost:9005/${image.replace(/^\/+/, "")}`;
}

// ================= STATE =================

const students = ref<Student[]>([]);
const loading = ref(false);
const errorMessage = ref("");

const search = ref("");
const statusFilter = ref("");

const deletingStudentId = ref<number | null>(null);

const pagination = ref<Pagination>({
  empty: true,
  first: true,
  last: true,
  numberOfElements: 0,
  pageNumber: 0,
  pageSize: 10,
  totalElements: 0,
  totalPages: 0,
});

const pageSize = 10;

let searchTimeout: ReturnType<typeof setTimeout> | undefined;

// ================= FETCH STUDENTS =================

async function fetchStudents(page = 0) {
  loading.value = true;
  errorMessage.value = "";

  try {
    const filters: StudentFilter = {
      keyword: search.value.trim() || undefined,
      status: statusFilter.value || undefined,
    };

    const response = await getStudents(page, pageSize, filters);

    students.value = response.data ?? [];
    pagination.value = response.pagination;

  } catch (error: any) {
    console.error("Failed to load students:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to load students. Please try again.";

    students.value = [];

  } finally {
    loading.value = false;
  }
}

// ================= LIFECYCLE =================

onMounted(() => {
  fetchStudents();
});

watch([search, statusFilter], () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }

  searchTimeout = setTimeout(() => {
    fetchStudents(0);
  }, 400);
});

onUnmounted(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
});

// ================= PAGINATION =================

function changePage(page: number) {
  if (
    page >= 0 &&
    page < pagination.value.totalPages &&
    !loading.value
  ) {
    fetchStudents(page);
  }
}

// ================= STUDENT HELPERS =================

function getStudentName(student: Student): string {
  return student.fullNameKh || student.fullNameEn || "-";
}

function getStatusClass(status: string): string {
  return status?.toUpperCase() === "ACTIVE"
    ? "active"
    : "inactive";
}

// ================= DELETE STUDENT =================

async function handleDelete(student: Student) {
  // Prevent multiple delete requests
  if (deletingStudentId.value !== null) {
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to delete ${getStudentName(student)} (${student.studentNo})?`
  );

  if (!confirmed) {
    return;
  }

  deletingStudentId.value = student.id;

  try {
    // Call Delete API
    await deleteStudent(student.id);

    // Go to previous page if current page becomes empty
    const nextPage =
      students.value.length === 1 &&
      pagination.value.pageNumber > 0
        ? pagination.value.pageNumber - 1
        : pagination.value.pageNumber;

    // Refresh student list
    await fetchStudents(nextPage);

  } catch (error: any) {
    console.error("Failed to delete student:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to delete student. Please try again.";

  } finally {
    deletingStudentId.value = null;
  }
}
</script>

<template>
  <div class="student-page">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Student Management</h1>
        <p>Manage and organize student records</p>
      </div>

      <button
        class="create-btn"
        @click="goToCreateStudent"
      >
        + Create Student
      </button>
    </div>

    <!-- Table Container -->
    <div class="table-container">

      <div class="table-heading">
        <h2>All Students</h2>
      </div>

      <!-- Search and Filter -->
      <div class="toolbar">
        <input
          v-model="search"
          type="text"
          placeholder="Search by student number or name..."
        />

        <select v-model="statusFilter">
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <!-- Student Table -->
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>STUDENT NO.</th>
              <th>STUDENT IMAGE</th>
              <th>STUDENT NAME</th>
              <th>GENDER</th>
              <th>DATE OF BIRTH</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>

            <tr v-if="loading">
              <td colspan="7" class="empty">
                Loading students...
              </td>
            </tr>

            <tr v-else-if="errorMessage">
              <td colspan="7" class="error">
                {{ errorMessage }}

                <button
                  class="retry-btn"
                  @click="fetchStudents(pagination.pageNumber)"
                >
                  Retry
                </button>
              </td>
            </tr>

            <tr v-else-if="students.length === 0">
              <td colspan="7" class="empty">
                No students found.
              </td>
            </tr>

            <tr
              v-for="student in students"
              :key="student.id"
            >

              <!-- Student No. -->
              <td class="student-no">
                {{ student.studentNo || "-" }}
              </td>

              <!-- Student Image -->
              <td>
                <img
                  v-if="student.image"
                  :src="getImage(student.image)"
                  alt="Student Image"
                  class="profile-image"
                />

                <span
                  v-else
                  class="student-avatar"
                >
                  {{ getStudentName(student).charAt(0) }}
                </span>
              </td>

              <!-- Student Name -->
              <td class="student-name-text">
                {{ getStudentName(student) }}
              </td>

              <!-- Gender -->
              <td>
                {{ student.gender || "-" }}
              </td>

              <!-- Date of Birth -->
              <td>
                {{ student.dateOfBirth || "-" }}
              </td>

              <!-- Status -->
              <td>
                <span
                  class="status-badge"
                  :class="getStatusClass(student.status)"
                >
                  {{ student.status || "-" }}
                </span>
              </td>

              <!-- Actions -->
              <td>
                <div class="action-buttons">

                  <button
                    class="action-btn view"
                    title="View"
                    :disabled="deletingStudentId !== null"
                    @click="goToViewStudent(student.id)"
                  >
                    View
                  </button>

                  <button
                    class="action-btn edit"
                    title="Update"
                    :disabled="deletingStudentId === student.id"
                    @click="goToUpdateStudent(student.id)"
                  >
                    Update
                  </button>

                  <button
                    class="action-btn delete"
                    title="Delete"
                    :disabled="deletingStudentId !== null"
                    @click="handleDelete(student)"
                  >
                    {{
                      deletingStudentId === student.id
                        ? "Deleting..."
                        : "Delete"
                    }}
                  </button>

                </div>
              </td>

            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination">

        <p>
          Showing
          {{
            pagination.totalElements === 0
              ? 0
              : pagination.pageNumber * pagination.pageSize + 1
          }}
          to
          {{
            pagination.pageNumber * pagination.pageSize +
            pagination.numberOfElements
          }}
          of {{ pagination.totalElements }} students
        </p>

        <div class="page-buttons">

          <button
            :disabled="pagination.first || loading"
            @click="changePage(pagination.pageNumber - 1)"
          >
            Previous
          </button>

          <span class="page-number">
            Page
            {{
              pagination.totalPages === 0
                ? 0
                : pagination.pageNumber + 1
            }}
            of {{ pagination.totalPages }}
          </span>

          <button
            :disabled="pagination.last || loading"
            @click="changePage(pagination.pageNumber + 1)"
          >
            Next
          </button>

        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.student-page {
  min-height: 100%;
  padding: 28px;
  background: #f8fafc;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.page-header h1 {
  margin: 0 0 7px;
  font-size: 24px;
}

.page-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.create-btn {
  padding: 11px 17px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.table-container {
  overflow: hidden;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.table-heading {
  padding: 20px 22px 10px;
}

.table-heading h2 {
  margin: 0;
  font-size: 17px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 22px 20px;
}

.toolbar input,
.toolbar select {
  padding: 11px 13px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  outline: none;
  background: white;
}

.toolbar input {
  width: 350px;
  max-width: 100%;
}

.toolbar input:focus,
.toolbar select:focus {
  border-color: #2563eb;
}

.table-scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

thead {
  background: #f8fafc;
}

th,
td {
  padding: 15px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
  font-size: 12px;
}

th {
  color: #64748b;
  font-weight: 600;
}

.empty {
  padding: 35px;
  text-align: center;
  color: #94a3b8;
}

.error {
  padding: 30px;
  text-align: center;
  color: #dc2626;
}

.retry-btn {
  margin-left: 8px;
  padding: 6px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: white;
  cursor: pointer;
}

.student-no {
  color: #2563eb;
  font-weight: 600;
}

.profile-image,
.student-avatar {
  width: 42px;
  height: 42px;
  min-width: 42px;
  flex-shrink: 0;
  border-radius: 50%;
  object-fit: cover;
}

.student-name-text {
  display: inline-block;
  white-space: nowrap;
}

.student-avatar {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 700;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 600;
}

.status-badge.active {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.inactive {
  background: #f1f5f9;
  color: #64748b;
}

.action-buttons {
  display: flex;
  gap: 6px;
}

.action-btn {
  padding: 6px 9px;
  border: none;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
}

.action-btn.view {
  background: #eff6ff;
  color: #2563eb;
}

.action-btn.edit {
  background: #fff7ed;
  color: #c2410c;
}

.action-btn.delete {
  background: #fef2f2;
  color: #dc2626;
}

.action-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px;
}

.pagination p {
  font-size: 11px;
  color: #64748b;
}

.page-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-buttons button {
  padding: 7px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: white;
  color: #475569;
  cursor: pointer;
  font-size: 11px;
}

.page-buttons button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-number {
  color: #64748b;
  font-size: 11px;
}

@media (max-width: 600px) {
  .student-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }

  .toolbar {
    flex-direction: column;
  }

  .toolbar input {
    width: auto;
  }

  .pagination {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>

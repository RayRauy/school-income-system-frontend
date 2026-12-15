
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";

import {
  getAllStudentEnrollments,
  deleteStudentEnrollment,
} from "@/api/student-enrollment";

import type { StudentEnrollment } from "@/model/student-enrollment.model";

const router = useRouter();

// ================= NAVIGATION =================

function goToCreateEnrollment() {
  router.push("/student-enrollment/create");
}

function goToUpdateEnrollment(id: number) {
  router.push(`/student-enrollment/edit/${id}`);
}

// ================= STATE =================

const enrollments = ref<StudentEnrollment[]>([]);
const loading = ref(false);
const errorMessage = ref("");

const search = ref("");
const statusFilter = ref("");

const deletingEnrollmentId = ref<number | null>(null);

// ================= FETCH ENROLLMENTS =================

async function fetchEnrollments() {
  loading.value = true;
  errorMessage.value = "";

  try {
    enrollments.value = await getAllStudentEnrollments();
  } catch (error: any) {
    console.error("Failed to load student enrollments:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to load student enrollments. Please try again.";

    enrollments.value = [];
  } finally {
    loading.value = false;
  }
}

// ================= FILTER =================

const filteredEnrollments = computed(() => {
  return enrollments.value.filter((enrollment) => {
    const keyword = search.value.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      String(enrollment.studentId).includes(keyword) ||
      (enrollment.studentNameKh || "").toLowerCase().includes(keyword) ||
      (enrollment.studentNameEn || "").toLowerCase().includes(keyword) ||
      (enrollment.courseName || "").toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter.value === "" ||
      (statusFilter.value === "true" && enrollment.status === true) ||
      (statusFilter.value === "false" && enrollment.status === false);

    return matchesSearch && matchesStatus;
  });
});

// ================= HELPERS =================

function getStudentName(enrollment: StudentEnrollment): string {
  return (
    enrollment.studentNameKh ||
    enrollment.studentNameEn ||
    "-"
  );
}

function getStatusClass(status: boolean): string {
  return status ? "active" : "inactive";
}

function getStatusText(status: boolean): string {
  return status ? "Active" : "Inactive";
}

function formatDate(date: string | null | undefined): string {
  if (!date) return "-";

  return date;
}

// ================= DELETE ENROLLMENT =================

async function handleDelete(enrollment: StudentEnrollment) {
  if (deletingEnrollmentId.value !== null) {
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to delete the enrollment of ${getStudentName(enrollment)}?`,
  );

  if (!confirmed) return;

  deletingEnrollmentId.value = enrollment.id;

  try {
    await deleteStudentEnrollment(enrollment.id);

    await fetchEnrollments();
  } catch (error: any) {
    console.error("Failed to delete enrollment:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to delete enrollment. Please try again.";
  } finally {
    deletingEnrollmentId.value = null;
  }
}

// ================= LIFECYCLE =================

onMounted(() => {
  fetchEnrollments();
});
</script>

<template>
  <div class="student-page">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Student Enrollment</h1>
        <p>Manage student course enrollments</p>
      </div>

      <button
        class="create-btn"
        :disabled="loading"
        @click="goToCreateEnrollment"
      >
        + Create Enrollment
      </button>
    </div>

    <!-- Table Container -->
    <div class="table-container">

      <div class="table-heading">
        <h2>All Student Enrollments</h2>
      </div>

      <!-- Search and Filter -->
      <div class="toolbar">
        <input
          v-model="search"
          type="text"
          placeholder="Search by student name or course..."
        />

        <select v-model="statusFilter">
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <!-- Enrollment Table -->
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>NO.</th>
              <th>STUDENT NAME</th>
              <th>COURSE NAME</th>
              <th>ENROLLMENT DATE</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>

            <tr v-if="loading">
              <td colspan="6" class="empty">
                Loading student enrollments...
              </td>
            </tr>

            <tr v-else-if="errorMessage">
              <td colspan="6" class="error">
                {{ errorMessage }}

                <button
                  class="retry-btn"
                  @click="fetchEnrollments"
                >
                  Retry
                </button>
              </td>
            </tr>

            <tr v-else-if="filteredEnrollments.length === 0">
              <td colspan="6" class="empty">
                No student enrollments found.
              </td>
            </tr>

            <tr
              v-for="(enrollment, index) in filteredEnrollments"
              :key="enrollment.id"
            >

              <!-- No. -->
              <td class="enrollment-no">
                {{ index + 1 }}
              </td>

              <!-- Student Name -->
              <td class="student-name-text">
                <div>{{ getStudentName(enrollment) }}</div>

                <small v-if="enrollment.studentNameEn">
                  {{ enrollment.studentNameEn }}
                </small>
              </td>

              <!-- Course Name -->
              <td>
                {{ enrollment.courseName || "-" }}
              </td>

              <!-- Enrollment Date -->
              <td>
                {{ formatDate(enrollment.enrollmentDate) }}
              </td>

              <!-- Status -->
              <td>
                <span
                  class="status-badge"
                  :class="getStatusClass(enrollment.status)"
                >
                  {{ getStatusText(enrollment.status) }}
                </span>
              </td>

              <!-- Actions -->
              <td>
                <div class="action-buttons">

                  <button
                    class="action-btn edit"
                    title="Update"
                    :disabled="deletingEnrollmentId !== null"
                    @click="goToUpdateEnrollment(enrollment.id)"
                  >
                    Update
                  </button>

                  <button
                    class="action-btn delete"
                    title="Delete"
                    :disabled="deletingEnrollmentId !== null"
                    @click="handleDelete(enrollment)"
                  >
                    {{
                      deletingEnrollmentId === enrollment.id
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

      <!-- Table Footer -->
      <div class="table-footer">
        <p>
          Showing {{ filteredEnrollments.length }}
          of {{ enrollments.length }} enrollments
        </p>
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

.create-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

.enrollment-no {
  color: #2563eb;
  font-weight: 600;
}

.student-name-text {
  font-weight: 600;
}

.student-name-text small {
  display: block;
  margin-top: 4px;
  color: #94a3b8;
  font-size: 11px;
  font-weight: normal;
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

.table-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px 22px;
}

.table-footer p {
  margin: 0;
  font-size: 11px;
  color: #64748b;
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
}
</style>

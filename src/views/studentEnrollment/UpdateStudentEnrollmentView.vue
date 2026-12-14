
<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";

import { getStudents } from "@/api/student";
import { getAllCourses } from "@/api/course";

import {
  getStudentEnrollmentById,
  updateStudentEnrollment,
} from "@/api/student-enrollment";

import type { Student } from "@/model/student.model";
import type { CourseModel } from "@/model/course.model";
import type { StudentEnrollmentRequest } from "@/model/student-enrollment.model";

const router = useRouter();
const route = useRoute();

// ==============================
// Form
// ==============================

const form = reactive<StudentEnrollmentRequest>({
  studentId: 0,
  courseId: 0,
  enrollmentDate: "",
  status: true,
});

// ==============================
// State
// ==============================

const students = ref<Student[]>([]);
const courses = ref<CourseModel[]>([]);

const loading = ref(false);
const loadingData = ref(false);

const errorMessage = ref("");
const successMessage = ref("");

// ==============================
// Load Enrollment Data
// ==============================

async function loadEnrollmentData() {
  errorMessage.value = "";

  const id = Number(route.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    errorMessage.value = "Invalid enrollment ID.";
    return;
  }

  loadingData.value = true;

  try {
    const [enrollment, studentResponse, courseResponse] =
      await Promise.all([
        getStudentEnrollmentById(id),
        getStudents(0, 100),
        getAllCourses(),
      ]);

    students.value = studentResponse.data;
    courses.value = courseResponse;

    form.studentId = enrollment.studentId;
    form.courseId = enrollment.courseId;
    form.enrollmentDate = enrollment.enrollmentDate;
    form.status = enrollment.status;
  } catch (error: any) {
    console.error("Failed to load enrollment:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to load student enrollment.";
  } finally {
    loadingData.value = false;
  }
}

// ==============================
// Submit Update
// ==============================

async function handleSubmit() {
  errorMessage.value = "";
  successMessage.value = "";

  const id = Number(route.params.id);

  if (!form.studentId) {
    errorMessage.value = "Please select a student.";
    return;
  }

  if (!form.courseId) {
    errorMessage.value = "Please select a course.";
    return;
  }

  if (!form.enrollmentDate) {
    errorMessage.value = "Please select enrollment date.";
    return;
  }

  loading.value = true;

  try {
    const request: StudentEnrollmentRequest = {
      studentId: form.studentId,
      courseId: form.courseId,
      enrollmentDate: form.enrollmentDate,
      status: form.status,
    };

    await updateStudentEnrollment(id, request);

    successMessage.value =
      "Student enrollment updated successfully.";

    await router.push("/student-enrollment");
  } catch (error: any) {
    console.error("Failed to update enrollment:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to update student enrollment. Please try again.";
  } finally {
    loading.value = false;
  }
}

// ==============================
// Cancel
// ==============================

function handleCancel() {
  router.push("/student-enrollment");
}

onMounted(() => {
  loadEnrollmentData();
});
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Update Student Enrollment</h1>
        <p>Update student course enrollment information.</p>
      </div>

      <button
        type="button"
        class="btn btn-secondary"
        :disabled="loading"
        @click="handleCancel"
      >
        Cancel
      </button>
    </div>

    <form class="enrollment-form" @submit.prevent="handleSubmit">
      <!-- Messages -->
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>

      <div v-if="loadingData" class="loading-text">
        Loading enrollment information...
      </div>

      <template v-else-if="!errorMessage">
        <!-- Enrollment Information -->
        <section class="form-section">
          <h2>Enrollment Information</h2>

          <div class="form-grid">
            <!-- Student -->
            <div class="form-group">
              <label>
                Student <span class="required">*</span>
              </label>

              <select
                v-model.number="form.studentId"
                required
                :disabled="loading"
              >
                <option :value="0">Select Student</option>

                <option
                  v-for="student in students"
                  :key="student.id"
                  :value="student.id"
                >
                  {{ student.studentNo }} -
                  {{ student.fullNameKh || student.fullNameEn }}
                </option>
              </select>
            </div>

            <!-- Course -->
            <div class="form-group">
              <label>
                Course <span class="required">*</span>
              </label>

              <select
                v-model.number="form.courseId"
                required
                :disabled="loading"
              >
                <option :value="0">Select Course</option>

                <option
                  v-for="course in courses"
                  :key="course.id"
                  :value="course.id"
                >
                  {{ course.name }}
                </option>
              </select>
            </div>

            <!-- Enrollment Date -->
            <div class="form-group">
              <label>
                Enrollment Date <span class="required">*</span>
              </label>

              <input
                v-model="form.enrollmentDate"
                type="date"
                required
                :disabled="loading"
              />
            </div>

            <!-- Status -->
            <div class="form-group">
              <label>Status</label>

              <select
                v-model="form.status"
                :disabled="loading"
              >
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
          </div>
        </section>

        <!-- Form Actions -->
        <div class="form-actions">
          <button
            type="button"
            class="btn btn-secondary"
            :disabled="loading"
            @click="handleCancel"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="loading"
          >
            {{ loading ? "Updating..." : "Update Enrollment" }}
          </button>
        </div>
      </template>
    </form>
  </div>
</template>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  color: #1f2937;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 6px;
  font-size: 24px;
  font-weight: 700;
}

.page-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.enrollment-form {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 24px;
}

.form-section {
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.form-section h2 {
  font-size: 17px;
  font-weight: 600;
  margin: 0 0 20px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
}

.required {
  color: #dc2626;
}

.form-group input,
.form-group select {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  background: #fff;
  outline: none;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
}

.form-group select:disabled,
.form-group input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.loading-text {
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 12px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn {
  border: none;
  border-radius: 6px;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #2563eb;
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
}

.btn-secondary:hover:not(:disabled) {
  background: #e5e7eb;
}

.alert {
  padding: 12px 14px;
  border-radius: 6px;
  margin-bottom: 18px;
  font-size: 14px;
}

.alert-error {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.alert-success {
  background: #f0fdf4;
  color: #15803d;
  border: 1px solid #bbf7d0;
}

@media (max-width: 768px) {
  .page-container {
    padding: 16px;
  }

  .enrollment-form {
    padding: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .page-header {
    align-items: flex-start;
    gap: 12px;
  }
}
</style>

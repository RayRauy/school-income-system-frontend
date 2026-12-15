
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getStudentById } from "@/api/student";
import type { Student } from "@/model/student.model";

const route = useRoute();
const router = useRouter();

// ================= STATE =================

const student = ref<Student | null>(null);
const loading = ref(false);
const errorMessage = ref("");

// ================= IMAGE =================

function getImage(image?: string | null): string {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `http://localhost:9005/${image.replace(/^\/+/, "")}`;
}

// ================= FETCH STUDENT =================

async function fetchStudent() {
  const id = Number(route.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    errorMessage.value = "Invalid student ID.";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    student.value = await getStudentById(id);
  } catch (error: any) {
    console.error("Failed to load student:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to load student details. Please try again.";
  } finally {
    loading.value = false;
  }
}

// ================= NAVIGATION =================

function goBack() {
  router.push("/student");
}

function goToEdit() {
  if (student.value) {
    router.push(`/student/edit/${student.value.id}`);
  }
}

// ================= HELPERS =================

function getStatusClass(status?: string | null): string {
  return status?.toUpperCase() === "ACTIVE"
    ? "active"
    : "inactive";
}

function displayValue(value?: string | number | null): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  return String(value);
}

// ================= LIFECYCLE =================

onMounted(() => {
  fetchStudent();
});
</script>

<template>
  <div class="student-page">

    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Student Details</h1>
        <p>View complete student information</p>
      </div>

      <div class="header-actions">
        <button class="back-btn" @click="goBack">
          ← Back
        </button>

        <button
          v-if="student"
          class="edit-btn"
          @click="goToEdit"
        >
          Edit Student
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="message-card">
      Loading student details...
    </div>

    <!-- Error -->
    <div v-else-if="errorMessage" class="message-card error">
      <p>{{ errorMessage }}</p>

      <button class="back-btn" @click="goBack">
        Back to Students
      </button>
    </div>

    <!-- Student Details -->
    <template v-else-if="student">

      <!-- Profile Section -->
      <div class="profile-card">

        <div class="profile-image-container">
          <img
            v-if="student.image"
            :src="getImage(student.image)"
            alt="Student Profile"
            class="profile-image"
          />

          <div v-else class="profile-placeholder">
            {{ student.fullNameEn?.charAt(0) || "S" }}
          </div>
        </div>

        <div class="profile-info">
          <h2>
            {{ student.fullNameKh || student.fullNameEn || "-" }}
          </h2>

          <p class="english-name">
            {{ student.fullNameEn || "-" }}
          </p>

          <p class="student-number">
            Student No: {{ student.studentNo || "-" }}
          </p>

          <span
            class="status-badge"
            :class="getStatusClass(student.status)"
          >
            {{ student.status || "-" }}
          </span>
        </div>

      </div>

      <!-- Personal Information -->
      <div class="details-card">

        <div class="section-header">
          <h2>Personal Information</h2>
        </div>

        <div class="details-grid">

          <div class="detail-item">
            <label>Student Number</label>
            <p>{{ displayValue(student.studentNo) }}</p>
          </div>

          <div class="detail-item">
            <label>Gender</label>
            <p>{{ displayValue(student.gender) }}</p>
          </div>

          <div class="detail-item">
            <label>Full Name (Khmer)</label>
            <p>{{ displayValue(student.fullNameKh) }}</p>
          </div>

          <div class="detail-item">
            <label>Full Name (English)</label>
            <p>{{ displayValue(student.fullNameEn) }}</p>
          </div>

          <div class="detail-item">
            <label>Date of Birth</label>
            <p>{{ displayValue(student.dateOfBirth) }}</p>
          </div>

          <div class="detail-item">
            <label>Start Date</label>
            <p>{{ displayValue(student.startDate) }}</p>
          </div>

          <div class="detail-item">
            <label>Place of Birth</label>
            <p>{{ displayValue(student.placeOfBirth) }}</p>
          </div>

          <div class="detail-item">
            <label>Village ID</label>
            <p>{{ displayValue(student.villageId) }}</p>
          </div>

          <div class="detail-item full-width">
            <label>Current Address</label>
            <p>{{ displayValue(student.currentAddress) }}</p>
          </div>

          <div class="detail-item full-width">
            <label>Note</label>
            <p>{{ displayValue(student.note) }}</p>
          </div>

        </div>
      </div>

      <!-- Documents -->
      <div class="details-card">

        <div class="section-header">
          <h2>Student Documents</h2>
        </div>

        <div class="document-grid">

          <!-- Birth Certificate -->
          <div class="document-item">
            <label>Birth Certificate</label>

            <a
              v-if="student.birthCertificate"
              :href="getImage(student.birthCertificate)"
              target="_blank"
              rel="noopener noreferrer"
              class="document-link"
            >
              <img
                :src="getImage(student.birthCertificate)"
                alt="Birth Certificate"
                class="document-image"
              />
              <span>View Birth Certificate ↗</span>
            </a>

            <p v-else class="no-document">
              No birth certificate uploaded.
            </p>
          </div>

          <!-- Student Image -->
          <div class="document-item">
            <label>Student Profile Image</label>

            <a
              v-if="student.image"
              :href="getImage(student.image)"
              target="_blank"
              rel="noopener noreferrer"
              class="document-link"
            >
              <img
                :src="getImage(student.image)"
                alt="Student Image"
                class="document-image"
              />
              <span>View Profile Image ↗</span>
            </a>

            <p v-else class="no-document">
              No profile image uploaded.
            </p>
          </div>

        </div>
      </div>

      <!-- Record Information -->
      <div class="details-card">

        <div class="section-header">
          <h2>Record Information</h2>
        </div>

        <div class="details-grid">

          <div class="detail-item">
            <label>Created At</label>
            <p>{{ displayValue(student.createdAt) }}</p>
          </div>

          <div class="detail-item">
            <label>Updated By</label>
            <p>{{ displayValue(student.updatedBy) }}</p>
          </div>

        </div>
      </div>

      <!-- Bottom Actions -->
      <div class="bottom-actions">
        <button class="back-btn" @click="goBack">
          ← Back to Students
        </button>

        <button class="edit-btn" @click="goToEdit">
          Edit Student
        </button>
      </div>

    </template>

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
  gap: 15px;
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

.header-actions,
.bottom-actions {
  display: flex;
  gap: 10px;
}

.back-btn,
.edit-btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.back-btn {
  background: white;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.edit-btn {
  background: #2563eb;
  color: white;
}

.profile-card,
.details-card,
.message-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  margin-bottom: 20px;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 25px;
}

.profile-image-container {
  flex-shrink: 0;
}

.profile-image,
.profile-placeholder {
  width: 105px;
  height: 105px;
  border-radius: 50%;
}

.profile-image {
  object-fit: cover;
  border: 3px solid #f1f5f9;
}

.profile-placeholder {
  display: grid;
  place-items: center;
  background: #eff6ff;
  color: #2563eb;
  font-size: 35px;
  font-weight: 700;
}

.profile-info h2 {
  margin: 0 0 6px;
  font-size: 21px;
}

.english-name {
  margin: 0 0 8px;
  color: #64748b;
  font-size: 13px;
}

.student-number {
  margin: 0 0 12px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 11px;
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

.details-card {
  padding: 22px;
}

.section-header {
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #f1f5f9;
}

.section-header h2 {
  margin: 0;
  font-size: 16px;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 30px;
}

.detail-item label,
.document-item label {
  display: block;
  margin-bottom: 8px;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
}

.detail-item p {
  margin: 0;
  color: #1e293b;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.full-width {
  grid-column: 1 / -1;
}

.document-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 25px;
}

.document-item {
  min-width: 0;
}

.document-link {
  display: inline-flex;
  flex-direction: column;
  gap: 10px;
  color: #2563eb;
  font-size: 12px;
  text-decoration: none;
}

.document-image {
  width: 100%;
  max-width: 250px;
  height: 170px;
  object-fit: contain;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.no-document {
  color: #94a3b8;
  font-size: 12px;
}

.message-card {
  padding: 35px;
  text-align: center;
  color: #64748b;
}

.message-card.error {
  color: #dc2626;
}

.bottom-actions {
  justify-content: flex-end;
  margin-top: 25px;
}

@media (max-width: 600px) {
  .student-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .profile-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .details-grid,
  .document-grid {
    grid-template-columns: 1fr;
  }

  .header-actions {
    width: 100%;
  }
}
</style>

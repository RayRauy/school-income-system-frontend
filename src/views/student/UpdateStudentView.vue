

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

import type { StudentRequest, Student } from "@/model/student.model";
import type { Address } from "@/api/address";

import {
  getProvinces,
  getDistricts,
  getCommunes,
  getVillages,
} from "@/api/address";

import {
  getStudentById,
  updateStudent,
  uploadStudentImage,
  uploadBirthCertificateImage,
} from "@/api/student";

const route = useRoute();
const router = useRouter();

const studentId = Number(route.params.id);

// ==============================
// Student Form
// ==============================

const form = reactive<StudentRequest>({
  villageId: null,
  studentNo: "",
  fullNameKh: "",
  fullNameEn: "",
  birthCertificate: null,
  image: null,
  gender: "",
  startDate: null,
  dateOfBirth: null,
  placeOfBirth: "",
  currentAddress: "",
  status: "ACTIVE",
  note: "",
  manualAddress: false,
});

// ==============================
// State
// ==============================

const loading = ref(false);
const loadingStudent = ref(true);
const loadingAddresses = ref(false);

const errorMessage = ref("");
const successMessage = ref("");

const currentStudent = ref<Student | null>(null);

const currentImage = ref<string | null>(null);
const currentCertificate = ref<string | null>(null);

// Track address changes
const addressChanged = ref(false);

// ==============================
// Address Dropdown
// ==============================

const provinces = ref<Address[]>([]);
const districts = ref<Address[]>([]);
const communes = ref<Address[]>([]);
const villages = ref<Address[]>([]);

const selectedProvince = ref<number | null>(null);
const selectedDistrict = ref<number | null>(null);
const selectedCommune = ref<number | null>(null);

// ==============================
// Load Provinces
// ==============================

async function loadProvinces() {
  try {
    loadingAddresses.value = true;
    provinces.value = await getProvinces();
  } catch (error) {
    console.error("Failed to load provinces:", error);
    errorMessage.value = "Unable to load provinces.";
  } finally {
    loadingAddresses.value = false;
  }
}

// ==============================
// Restore Existing Address
// ==============================

async function loadExistingAddress(villageId: number) {
  try {
    loadingAddresses.value = true;

    for (const province of provinces.value) {
      const districtList = await getDistricts(province.id);

      for (const district of districtList) {
        const communeList = await getCommunes(district.id);

        for (const commune of communeList) {
          const villageList = await getVillages(commune.id);

          const matchedVillage = villageList.find(
            (village) => village.id === villageId
          );

          if (matchedVillage) {
            selectedProvince.value = province.id;
            selectedDistrict.value = district.id;
            selectedCommune.value = commune.id;

            districts.value = districtList;
            communes.value = communeList;
            villages.value = villageList;

            form.villageId = matchedVillage.id;

            return;
          }
        }
      }
    }

    console.warn("Existing village was not found:", villageId);
  } catch (error) {
    console.error("Failed to restore existing address:", error);
    errorMessage.value = "Unable to load the existing address.";
  } finally {
    loadingAddresses.value = false;
  }
}

// ==============================
// Address Dropdown Changes
// ==============================

async function handleProvinceChange() {
  districts.value = [];
  communes.value = [];
  villages.value = [];

  selectedDistrict.value = null;
  selectedCommune.value = null;

  form.villageId = null;
  addressChanged.value = true;

  errorMessage.value = "";

  if (!selectedProvince.value) return;

  try {
    loadingAddresses.value = true;
    districts.value = await getDistricts(selectedProvince.value);
  } catch (error) {
    console.error("Failed to load districts:", error);
    errorMessage.value = "Unable to load districts.";
  } finally {
    loadingAddresses.value = false;
  }
}

async function handleDistrictChange() {
  communes.value = [];
  villages.value = [];

  selectedCommune.value = null;
  form.villageId = null;

  addressChanged.value = true;
  errorMessage.value = "";

  if (!selectedDistrict.value) return;

  try {
    loadingAddresses.value = true;
    communes.value = await getCommunes(selectedDistrict.value);
  } catch (error) {
    console.error("Failed to load communes:", error);
    errorMessage.value = "Unable to load communes.";
  } finally {
    loadingAddresses.value = false;
  }
}

async function handleCommuneChange() {
  villages.value = [];
  form.villageId = null;

  addressChanged.value = true;
  errorMessage.value = "";

  if (!selectedCommune.value) return;

  try {
    loadingAddresses.value = true;
    villages.value = await getVillages(selectedCommune.value);
  } catch (error) {
    console.error("Failed to load villages:", error);
    errorMessage.value = "Unable to load villages.";
  } finally {
    loadingAddresses.value = false;
  }
}

// ==============================
// Address Type
// ==============================

function handleAddressTypeChange() {
  // User has changed the address type.
  addressChanged.value = true;

  // Clear selected village and dropdown hierarchy.
  form.villageId = null;

  selectedProvince.value = null;
  selectedDistrict.value = null;
  selectedCommune.value = null;

  districts.value = [];
  communes.value = [];
  villages.value = [];

  errorMessage.value = "";
}

// ==============================
// Image Upload
// ==============================

const studentImage = ref<File | null>(null);
const certificateImage = ref<File | null>(null);

function handleStudentImage(event: Event) {
  const target = event.target as HTMLInputElement;
  studentImage.value = target.files?.[0] ?? null;
}

function handleCertificateImage(event: Event) {
  const target = event.target as HTMLInputElement;
  certificateImage.value = target.files?.[0] ?? null;
}

// ==============================
// Load Student
// ==============================

async function loadStudent() {
  if (!Number.isInteger(studentId) || studentId <= 0) {
    errorMessage.value = "Invalid student ID.";
    loadingStudent.value = false;
    return;
  }

  try {
    loadingStudent.value = true;
    errorMessage.value = "";

    const student = await getStudentById(studentId);

    currentStudent.value = student;

    form.studentNo = student.studentNo ?? "";
    form.fullNameKh = student.fullNameKh ?? "";
    form.fullNameEn = student.fullNameEn ?? "";

    form.birthCertificate = student.birthCertificate;
    form.image = student.image;

    form.gender = student.gender ?? "";
    form.startDate = student.startDate;
    form.dateOfBirth = student.dateOfBirth;

    form.placeOfBirth = student.placeOfBirth ?? "";
    form.currentAddress = student.currentAddress ?? "";

    form.status = student.status ?? "ACTIVE";
    form.note = student.note ?? "";

    form.villageId = student.villageId;

    // If villageId is null, this student uses manual address.
    form.manualAddress = student.villageId == null;

    currentImage.value = student.image;
    currentCertificate.value = student.birthCertificate;

    // Load address dropdown data.
    await loadProvinces();

    // Restore existing dropdown selection if student has a village.
    if (student.villageId != null) {
      await loadExistingAddress(student.villageId);
    }

    // Student is initially loaded, so address is not changed.
    addressChanged.value = false;
  } catch (error: any) {
    console.error("Failed to load student:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to load student information.";
  } finally {
    loadingStudent.value = false;
  }
}

onMounted(() => {
  loadStudent();
});

// ==============================
// Submit Update
// ==============================

async function handleSubmit() {
  errorMessage.value = "";
  successMessage.value = "";

  if (!form.studentNo.trim()) {
    errorMessage.value = "Student No. is required.";
    return;
  }

  if (!form.fullNameKh.trim() && !form.fullNameEn.trim()) {
    errorMessage.value = "Please enter at least one student name.";
    return;
  }

  if (!form.gender) {
    errorMessage.value = "Please select gender.";
    return;
  }

  // Validate address.
  if (!(form.currentAddress ?? "").trim()) {
    errorMessage.value = "Please enter the manual address.";
    return;
  } else {
    if (!form.villageId) {
      errorMessage.value = "Please select a village.";
      return;
    }
  }

  loading.value = true;

  try {
    const request: StudentRequest = {
      ...form,

      studentNo: form.studentNo.trim(),
      fullNameKh: form.fullNameKh.trim(),
      fullNameEn: form.fullNameEn.trim(),

      manualAddress: form.manualAddress,

      // If address was changed:
      // - Manual address: villageId = null
      // - Existing address: use selected villageId
      //
      // If address was not changed:
      // - Keep the original villageId.
      villageId: addressChanged.value
        ? (form.manualAddress ? null : form.villageId)
        : currentStudent.value?.villageId ?? null,
    };

    await updateStudent(studentId, request);

    // Upload new student image only if selected.
    if (studentImage.value) {
      await uploadStudentImage(
        studentId,
        studentImage.value,
      );
    }

    // Upload new birth certificate only if selected.
    if (certificateImage.value) {
      await uploadBirthCertificateImage(
        studentId,
        certificateImage.value,
      );
    }

    successMessage.value = "Student updated successfully.";

    await router.push("/student");
  } catch (error: any) {
    console.error("Failed to update student:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to update student. Please try again.";
  } finally {
    loading.value = false;
  }
}

// ==============================
// Cancel
// ==============================

function handleCancel() {
  router.push("/student");
}
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Update Student</h1>
        <p>Modify student information and documents.</p>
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

    <!-- Loading -->
    <div v-if="loadingStudent" class="loading-card">
      Loading student information...
    </div>

    <!-- Form -->
    <form
      v-else-if="currentStudent"
      class="student-form"
      @submit.prevent="handleSubmit"
    >
      <!-- Messages -->
      <div v-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <div v-if="successMessage" class="alert alert-success">
        {{ successMessage }}
      </div>

      <!-- Basic Information -->
      <section class="form-section">
        <h2>Basic Information</h2>

        <div class="form-grid">
          <div class="form-group">
            <label>
              Student No. <span class="required">*</span>
            </label>
            <input
              v-model="form.studentNo"
              type="text"
              placeholder="Enter student number"
              required
            />
          </div>

          <div class="form-group">
            <label>
              Gender <span class="required">*</span>
            </label>
            <select v-model="form.gender" required>
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div class="form-group">
            <label>Full Name (Khmer)</label>
            <input
              v-model="form.fullNameKh"
              type="text"
              placeholder="Enter Khmer name"
            />
          </div>

          <div class="form-group">
            <label>Full Name (English)</label>
            <input
              v-model="form.fullNameEn"
              type="text"
              placeholder="Enter English name"
            />
          </div>

          <div class="form-group">
            <label>Date of Birth</label>
            <input
              v-model="form.dateOfBirth"
              type="date"
            />
          </div>

          <div class="form-group">
            <label>Start Date</label>
            <input
              v-model="form.startDate"
              type="date"
            />
          </div>

          <div class="form-group">
            <label>Place of Birth</label>
            <input
              v-model="form.placeOfBirth"
              type="text"
              placeholder="Enter place of birth"
            />
          </div>

          <div class="form-group">
            <label>Status</label>
            <select v-model="form.status">
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Address Information -->
      <section class="form-section">
        <h2>Address Information</h2>

        <!-- Current Address Information -->
        <div v-if="!addressChanged" class="current-village">
          <strong>Current Address Type:</strong>

          {{
            currentStudent.villageId != null
              ? "Existing Village"
              : "Manual Address"
          }}

          <p>
            The current address will be kept unless you change the address type
            or select another village.
          </p>
        </div>

        <!-- Address Type -->
        <div class="form-group address-type-group">
          <label>
            Address Type <span class="required">*</span>
          </label>

          <select
            v-model="form.manualAddress"
            @change="handleAddressTypeChange"
          >
            <option :value="false">Select Existing Address</option>
            <option :value="true">Not Listed</option>
          </select>
        </div>

        <div v-if="loadingAddresses" class="loading-text">
          Loading addresses...
        </div>

        <!-- Existing Address -->
        <div v-if="!form.manualAddress">
          <div class="form-grid">
            <div class="form-group">
              <label>Province</label>
              <select
                v-model="selectedProvince"
                :disabled="loadingAddresses"
                @change="handleProvinceChange"
              >
                <option :value="null">Select Province</option>
                <option
                  v-for="province in provinces"
                  :key="province.id"
                  :value="province.id"
                >
                  {{ province.nameKh }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>District</label>
              <select
                v-model="selectedDistrict"
                :disabled="!selectedProvince || loadingAddresses"
                @change="handleDistrictChange"
              >
                <option :value="null">Select District</option>
                <option
                  v-for="district in districts"
                  :key="district.id"
                  :value="district.id"
                >
                  {{ district.nameKh }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Commune</label>
              <select
                v-model="selectedCommune"
                :disabled="!selectedDistrict || loadingAddresses"
                @change="handleCommuneChange"
              >
                <option :value="null">Select Commune</option>
                <option
                  v-for="commune in communes"
                  :key="commune.id"
                  :value="commune.id"
                >
                  {{ commune.nameKh }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>
                Village <span class="required">*</span>
              </label>
              <select
                v-model="form.villageId"
                :disabled="!selectedCommune || loadingAddresses"
                required
              >
                <option :value="null">Select Village</option>
                <option
                  v-for="village in villages"
                  :key="village.id"
                  :value="village.id"
                >
                  {{ village.nameKh }}
                </option>
              </select>
            </div>

            <div class="form-group full-width">
              <label>Additional Address Details</label>
              <textarea
                v-model="form.currentAddress"
                rows="3"
                placeholder="Enter additional address details (optional)"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Manual Address -->
        <div v-else class="form-grid">
          <div class="form-group full-width">
            <label>
              Enter Address <span class="required">*</span>
            </label>

            <textarea
              v-model="form.currentAddress"
              rows="4"
              placeholder="Enter village, commune, district and province..."
              required
            ></textarea>

            <small>
              This address will be saved in the student's current address.
              It will not create a new village record.
            </small>
          </div>
        </div>
      </section>

      <!-- Student Documents -->
      <section class="form-section">
        <h2>Student Documents</h2>

        <div class="form-grid">
          <!-- Student Image -->
          <div class="form-group">
            <label>Student Image</label>

            <div v-if="currentImage" class="current-image">
              <img
                :src="currentImage"
                alt="Current student image"
              />
              <small>Current student image</small>
            </div>

            <div v-else class="no-image">
              No student image uploaded.
            </div>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              @change="handleStudentImage"
            />

            <small v-if="studentImage">
              New image: {{ studentImage.name }}
            </small>

            <small v-else>
              Select a new image only if you want to replace the current one.
            </small>
          </div>

          <!-- Birth Certificate -->
          <div class="form-group">
            <label>Birth Certificate Image</label>

            <div
              v-if="currentCertificate"
              class="current-image certificate-preview"
            >
              <img
                :src="currentCertificate"
                alt="Current birth certificate"
              />
              <small>Current birth certificate</small>
            </div>

            <div v-else class="no-image">
              No birth certificate uploaded.
            </div>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              @change="handleCertificateImage"
            />

            <small v-if="certificateImage">
              New file: {{ certificateImage.name }}
            </small>

            <small v-else>
              Select a new image only if you want to replace the current one.
            </small>
          </div>
        </div>
      </section>

      <!-- Additional Information -->
      <section class="form-section">
        <h2>Additional Information</h2>

        <div class="form-group">
          <label>Note</label>
          <textarea
            v-model="form.note"
            rows="3"
            placeholder="Enter additional information"
          ></textarea>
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
          :disabled="loading || loadingStudent || loadingAddresses"
        >
          {{ loading ? "Updating..." : "Update Student" }}
        </button>
      </div>
    </form>

    <!-- Student Not Found / Load Error -->
    <div v-else class="loading-card error-card">
      {{ errorMessage || "Student information not found." }}

      <button
        type="button"
        class="btn btn-secondary"
        @click="handleCancel"
      >
        Back to Students
      </button>
    </div>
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

.student-form {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 24px;
}

.form-section {
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e5e7eb;
}

.form-section:last-of-type {
  border-bottom: none;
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
  min-width: 0;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
}

.required {
  color: #dc2626;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 10px 12px;
  font-size: 14px;
  font-family: inherit;
  background: #ffffff;
  outline: none;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
}

.form-group select:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}

.form-group textarea {
  resize: vertical;
}

.form-group small {
  color: #6b7280;
  font-size: 12px;
  line-height: 1.5;
}

.full-width {
  grid-column: 1 / -1;
}

.current-village {
  padding: 12px 14px;
  margin-bottom: 18px;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  background: #eff6ff;
  color: #1e40af;
  font-size: 13px;
}

.current-village p {
  margin: 5px 0 0;
  color: #475569;
}

.current-image {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 6px;
}

.current-image img {
  width: 130px;
  height: 130px;
  object-fit: cover;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
}

.certificate-preview img {
  width: 180px;
  height: 130px;
  object-fit: contain;
}

.no-image {
  padding: 20px;
  border: 1px dashed #d1d5db;
  border-radius: 8px;
  color: #9ca3af;
  font-size: 13px;
  background: #f9fafb;
}

.loading-text {
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 12px;
}

.loading-card {
  padding: 35px;
  text-align: center;
  color: #64748b;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.error-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #dc2626;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 8px;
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
  color: #ffffff;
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

  .student-form {
    padding: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .page-header {
    align-items: flex-start;
    gap: 12px;
  }
}
</style>

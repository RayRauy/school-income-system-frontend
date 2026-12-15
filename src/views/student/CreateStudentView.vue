

<script setup lang="ts">
import { reactive, ref, onMounted } from "vue";
import { useRouter } from "vue-router";

import type { StudentCreateRequest } from "@/model/student.model";
import type { Address } from "@/api/address";

import {
  getProvinces,
  getDistricts,
  getCommunes,
  getVillages,
} from "@/api/address";

import {
  createStudent,
  uploadStudentImage,
  uploadBirthCertificateImage,
} from "@/api/student";

const router = useRouter();

// ==============================
// Student Form
// ==============================

const form = reactive<StudentCreateRequest>({
  villageId: null,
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
const loadingAddresses = ref(false);

const errorMessage = ref("");
const successMessage = ref("");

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

async function handleProvinceChange() {
  districts.value = [];
  communes.value = [];
  villages.value = [];

  selectedDistrict.value = null;
  selectedCommune.value = null;
  form.villageId = null;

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
// Submit Form
// ==============================

async function handleSubmit() {
  errorMessage.value = "";
  successMessage.value = "";

  // Validate student name
  if (!form.fullNameKh.trim() && !form.fullNameEn.trim()) {
    errorMessage.value = "Please enter at least one student name.";
    return;
  }

  // Validate gender
  if (!form.gender) {
    errorMessage.value = "Please select gender.";
    return;
  }
    // Validate address
  if (form.manualAddress) {
    if (!(form.currentAddress ?? "").trim()) {
      errorMessage.value = "Please enter the manual address.";
      return;
    }
  } else {
    if (!form.villageId) {
      errorMessage.value = "Please select a village.";
      return;
    }
  }

  loading.value = true;

  try {
    const request: StudentCreateRequest = {
      ...form,
      fullNameKh: form.fullNameKh.trim(),
      fullNameEn: form.fullNameEn.trim(),

      // Manual address does not use a village record.
      villageId: form.manualAddress ? null : form.villageId,

      // Image upload is handled separately.
      birthCertificate: null,
      image: null,
    };

    const createdStudent = await createStudent(request);

    // Upload student image if selected.
    if (studentImage.value) {
      await uploadStudentImage(
        createdStudent.id,
        studentImage.value,
      );
    }

    // Upload birth certificate if selected.
    if (certificateImage.value) {
      await uploadBirthCertificateImage(
        createdStudent.id,
        certificateImage.value,
      );
    }

    successMessage.value = "Student created successfully.";

    await router.push("/student");
  } catch (error: any) {
    console.error("Failed to create student:", error);

    errorMessage.value =
      error.response?.data?.message ||
      "Unable to create student. Please try again.";
  } finally {
    loading.value = false;
  }
}

// ==============================
// Cancel
// ==============================

async function handleCancel() {
  await router.push("/student");
}

onMounted(() => {
  loadProvinces();
});
</script>

<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Create Student</h1>
        <p>Add a new student to the system.</p>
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

    <form class="student-form" @submit.prevent="handleSubmit">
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
            <label>Gender <span class="required">*</span></label>
            <select v-model="form.gender" required>
              <option value="">Select Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div class="form-group">
            <label>Start Date</label>
            <input
              v-model="form.startDate"
              type="date"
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

        <!-- Existing Address -->
        <div v-if="!form.manualAddress">
          <div v-if="loadingAddresses" class="loading-text">
            Loading addresses...
          </div>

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
          <div class="form-group">
            <label>Student Image</label>
            <input
              type="file"
              accept="image/*"
              @change="handleStudentImage"
            />

            <small v-if="studentImage">
              Selected: {{ studentImage.name }}
            </small>
          </div>

          <div class="form-group">
            <label>Birth Certificate Image</label>
            <input
              type="file"
              accept="image/*"
              @change="handleCertificateImage"
            />

            <small v-if="certificateImage">
              Selected: {{ certificateImage.name }}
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
          :disabled="loading || loadingAddresses"
        >
          {{ loading ? "Saving..." : "Create Student" }}
        </button>
      </div>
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

.full-width {
  grid-column: 1 / -1;
}

.form-group small {
  color: #6b7280;
  font-size: 12px;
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

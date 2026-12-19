
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

import type { TeacherRequest } from "@/api/teacher";
import { getTeacherById, updateTeacher } from "@/api/teacher";

const route = useRoute();
const router = useRouter();

const teacherId = Number(route.params.id);

const form = ref<TeacherRequest>({
  name: "",
  gender: "",
  dateOfBirth: "",
  phone: "",
  address: "",
  status: false,
});

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

// Load teacher information
const fetchTeacherData = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const teacher = await getTeacherById(teacherId);

    form.value = {
      name: teacher.name ?? "",
      gender: teacher.gender ?? "",
      dateOfBirth: teacher.dateOfBirth ?? "",
      phone: teacher.phone ?? "",
      address: teacher.address ?? "",
      status: teacher.status ?? false,
    };
  } catch (error) {
    console.error("Failed to load teacher:", error);
    errorMessage.value = "Unable to load teacher information.";
  } finally {
    loading.value = false;
  }
};

// Update teacher
const handleSubmit = async () => {
  errorMessage.value = "";

  if (!form.value.name.trim()) {
    errorMessage.value = "Please enter teacher name.";
    return;
  }

  if (!form.value.gender) {
    errorMessage.value = "Please select gender.";
    return;
  }

  saving.value = true;

  try {
    await updateTeacher(teacherId, form.value);
    router.push("/teacher");
  } catch (error) {
    console.error("Failed to update teacher:", error);
    errorMessage.value = "Unable to update teacher. Please try again.";
  } finally {
    saving.value = false;
  }
};

// Return to teacher list
const goBack = () => {
  router.push("/teacher");
};

onMounted(fetchTeacherData);
</script>

<template>
  <div class="create-teacher-page">
    <div class="page-header">
      <div>
        <h1>Update Teacher</h1>
        <p>Edit the existing teacher information.</p>
      </div>

      <button class="back-button" @click="goBack">
        ← Back to Teachers
      </button>
    </div>

    <div class="form-container">
      <div class="form-heading">
        <h2>Teacher Information</h2>
        <p>Update the teacher details below.</p>
      </div>

      <div v-if="loading" class="message">
        Loading teacher information...
      </div>

      <form v-else @submit.prevent="handleSubmit">
        <!-- Teacher name -->
        <div class="form-group">
          <label for="teacherName">Teacher Name <span>*</span></label>
          <input
            id="teacherName"
            v-model.trim="form.name"
            type="text"
            placeholder="Enter teacher name"
            required
          />
        </div>

        <!-- Gender and date of birth -->
        <div class="form-row">

          <div class="form-group">
            <label for="gender">Gender  </label>
            <select id="gender" v-model="form.gender">
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div class="form-group">
            <label for="dateOfBirth">Date of Birth</label>
            <input
              id="dateOfBirth"
              v-model="form.dateOfBirth"
              type="date"
            />
          </div>
        </div>

        <!-- Phone -->
        <div class="form-group">
          <label for="phone">Phone Number</label>
          <input
            id="phone"
            v-model.trim="form.phone"
            type="tel"
            maxlength="10"
            placeholder="Enter phone number"
          />
        </div>

        <!-- Address -->
        <div class="form-group">
          <label for="address">Address</label>
          <textarea
            id="address"
            v-model.trim="form.address"
            maxlength="100"
            rows="3"
            placeholder="Enter teacher address"
          ></textarea>
        </div>

        <!-- Status -->
        <div class="form-group">
          <label for="status">Status</label>
          <select id="status" v-model="form.status">
            <option :value="true">Active</option>
            <option :value="false">Inactive</option>
          </select>
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <!-- Form actions -->
        <div class="form-actions">
          <button
            type="button"
            class="cancel-button"
            @click="goBack"
            :disabled="saving"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="save-button"
            :disabled="saving || loading"
          >
            {{ saving ? "Updating..." : "Update Teacher" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-teacher-page {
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

.back-button {
  padding: 10px 15px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #3989ce;
  cursor: pointer;
}

.form-container {
  max-width: 850px;
  padding: 28px;
  background: white;
  border: 1px solid #e3edf8;
  border-radius: 12px;
}

.form-heading {
  margin-bottom: 25px;
  padding-bottom: 18px;
  border-bottom: 1px solid #edf1f6;
}

.form-heading h2 {
  margin: 0;
  color: #294968;
  font-size: 19px;
}

.form-heading p {
  margin: 7px 0 0;
  color: #8998aa;
  font-size: 13px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
}

.form-group label {
  color: #45617f;
  font-size: 14px;
  font-weight: 600;
}

.form-group label span {
  color: #e45b5b;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 13px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  outline: none;
  background: white;
  color: #36516e;
  font-size: 14px;
  font-family: inherit;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #3998e5;
  box-shadow: 0 0 0 3px #3998e51a;
}

.form-group textarea {
  resize: vertical;
}

.error-message {
  margin-bottom: 18px;
  padding: 12px;
  border-radius: 7px;
  background: #fff0f0;
  color: #d34b4b;
  font-size: 13px;
}

.message {
  padding: 30px;
  text-align: center;
  color: #7a8da5;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 15px;
  padding-top: 20px;
  border-top: 1px solid #edf1f6;
}

.cancel-button,
.save-button {
  padding: 11px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.cancel-button {
  background: #edf2f7;
  color: #64748b;
}

.save-button {
  background: #3998e5;
  color: white;
}

.save-button:hover {
  background: #267fc9;
}

.save-button:disabled,
.cancel-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 650px) {
  .create-teacher-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }

  .form-container {
    padding: 18px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>

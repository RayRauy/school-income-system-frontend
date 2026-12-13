
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getCourseTypeById,
  updateCourseType,
} from "@/api/courseType";
import type { CourseTypeRequest } from "@/model/course.model";

const route = useRoute();
const router = useRouter();

const courseTypeId = Number(route.params.id);

const form = ref<CourseTypeRequest>({
  name: "",
});

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const fetchCourseType = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getCourseTypeById(courseTypeId);
    form.value.name = response.name;
  } catch (error) {
    console.error("Failed to fetch course type:", error);
    errorMessage.value = "Unable to load course type.";
  } finally {
    loading.value = false;
  }
};

const handleUpdate = async () => {
  errorMessage.value = "";

  if (!form.value.name.trim()) {
    errorMessage.value = "Course type name is required.";
    return;
  }

  saving.value = true;

  try {
    await updateCourseType(courseTypeId, {
      name: form.value.name.trim(),
    });

    // window.alert("Course type updated successfully!");
    router.push("/course-type");
  } catch (error) {
    console.error("Failed to update course type:", error);
    errorMessage.value = "Unable to update course type. Please try again.";
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push("/course-type");
};

onMounted(fetchCourseType);
</script>

<template>
  <div class="edit-course-type-page">
    <div class="page-header">
      <div>
        <h1>Edit Course Type</h1>
        <p>Update the course type information.</p>
      </div>
    </div>

    <div class="form-container">
      <div class="form-header">
        <h2>Course Type Information</h2>
        <p>Modify the course type details below.</p>
      </div>

      <div v-if="loading" class="message">
        Loading course type...
      </div>

      <form v-else @submit.prevent="handleUpdate">
        <div class="form-group">
          <label for="name">Course Type Name <span>*</span></label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            placeholder="Enter course type name"
            maxlength="100"
          />
        </div>

        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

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
            class="submit-button"
            :disabled="saving"
          >
            {{ saving ? "Updating..." : "Update Course Type" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.edit-course-type-page {
  min-height: 100%;
  padding: 28px;
  background: #f5f9ff;
}

.page-header {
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

.form-container {
  max-width: 750px;
  padding: 28px;
  border: 1px solid #e3edf8;
  border-radius: 12px;
  background: white;
}

.form-header {
  margin-bottom: 25px;
  padding-bottom: 18px;
  border-bottom: 1px solid #edf1f6;
}

.form-header h2 {
  margin: 0;
  color: #294968;
  font-size: 18px;
}

.form-header p {
  margin: 7px 0 0;
  color: #8998aa;
  font-size: 13px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.form-group label {
  color: #334e6c;
  font-size: 14px;
  font-weight: 600;
}

.form-group label span {
  color: #e05252;
}

.form-group input {
  width: 100%;
  height: 44px;
  padding: 0 13px;
  box-sizing: border-box;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  outline: none;
  color: #36516e;
  font-size: 14px;
}

.form-group input:focus {
  border-color: #3998e5;
  box-shadow: 0 0 0 3px rgba(57, 152, 229, 0.1);
}

.message {
  padding: 25px;
  text-align: center;
  color: #7a8da5;
}

.error-message {
  margin-top: 12px;
  color: #d34b4b;
  font-size: 13px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 30px;
}

.cancel-button,
.submit-button {
  min-width: 110px;
  height: 42px;
  padding: 0 18px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-button {
  background: #f1f5f9;
  color: #475569;
}

.submit-button {
  background: #3998e5;
  color: white;
}

.submit-button:hover {
  background: #267fc9;
}

.cancel-button:disabled,
.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 650px) {
  .edit-course-type-page {
    padding: 16px;
  }

  .form-container {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>


<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { createLevelType } from "@/api/levelType";
import type { LevelTypeRequest } from "@/model/course.model";

const router = useRouter();

const form = ref<LevelTypeRequest>({
  name: "",
});

const loading = ref(false);
const errorMessage = ref("");

const handleSubmit = async () => {
  if (!form.value.name.trim()) {
    errorMessage.value = "Please enter level type name.";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    await createLevelType({
      name: form.value.name.trim(),
    });

    // alert("Level type created successfully!");
    router.push("/level-type");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.title || "Failed to create level type.";
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push("/level-type");
};
</script>

<template>
  <div class="create-container">
    <div class="page-header">
      <button class="back-button" @click="$router.push('/level-type')">
          <i class="fas fa-arrow-left"></i>
          ← Back
        </button>
      <div>
        <h2>Create Level Type</h2>
        <p>Add a new level type to your school system.</p>
      </div>
    </div>

    <div class="form-card">
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="name">Level Type Name</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            placeholder="Enter level type name"
            required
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
            :disabled="loading"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="submit-button"
            :disabled="loading"
          >
            {{ loading ? "Saving..." : "Create Level Type" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-container {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 6px;
  color: #1e293b;
  font-size: 24px;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.form-card {
  max-width: 650px;
  padding: 28px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  color: #334155;
  font-weight: 600;
  font-size: 14px;
}

.form-group input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

.form-group input:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15);
}

.error-message {
  margin-top: 14px;
  color: #dc2626;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 28px;
}

.cancel-button,
.submit-button {
  padding: 11px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.cancel-button {
  background: #e2e8f0;
  color: #334155;
}

.cancel-button:hover {
  background: #cbd5e1;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  margin-left: auto;
  background: #e8f4ff;
  color: #2584c7;
  border: 1px solid #c8e3f8;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: 0.2s;
}

.back-button:hover {
  background: #d5ebfc;
}
.submit-button {
  background: #0ea5e9;
  color: white;
}

.submit-button:hover {
  background: #0284c7;
}

.cancel-button:disabled,
.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>

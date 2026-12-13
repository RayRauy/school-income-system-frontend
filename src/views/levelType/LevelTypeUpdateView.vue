
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getLevelTypeById,
  updateLevelType,
} from "@/api/levelType";
import type { LevelTypeRequest } from "@/model/course.model";

const route = useRoute();
const router = useRouter();

const levelTypeId = Number(route.params.id);

const form = ref<LevelTypeRequest>({
  name: "",
});

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const fetchLevelType = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await getLevelTypeById(levelTypeId);
    form.value.name = response.name;
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.title || "Failed to load level type.";
  } finally {
    loading.value = false;
  }
};

const handleUpdate = async () => {
  if (!form.value.name.trim()) {
    errorMessage.value = "Please enter level type name.";
    return;
  }

  saving.value = true;
  errorMessage.value = "";

  try {
    await updateLevelType(levelTypeId, {
      name: form.value.name.trim(),
    });

    // alert("Level type updated successfully!");
    router.push("/level-type");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.title || "Failed to update level type.";
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push("/level-type");
};

onMounted(fetchLevelType);
</script>

<template>
  <div class="edit-container">
    <div class="page-header">
      <div>
        <h2>Edit Level Type</h2>
        <p>Update the level type information.</p>
      </div>
    </div>

    <div class="form-card">
      <div v-if="loading" class="loading-message">
        Loading level type...
      </div>

      <form v-else @submit.prevent="handleUpdate">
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
            :disabled="saving"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="submit-button"
            :disabled="saving"
          >
            {{ saving ? "Updating..." : "Update Level Type" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.edit-container {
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
  box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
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

.loading-message {
  color: #64748b;
  text-align: center;
  padding: 20px;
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

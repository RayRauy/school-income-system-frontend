
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

import type { PermissionRequest } from "@/model/permission.model";
import {
  getPermissionById,
  updatePermission,
} from "@/api/permission";

const route = useRoute();
const router = useRouter();

const permissionId = Number(route.params.id);

const form = ref<PermissionRequest>({
  name: "",
  description: "",
});

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const fetchPermission = async () => {
  try {
    loading.value = true;
    errorMessage.value = "";

    const response = await getPermissionById(permissionId);

    form.value = {
      name: response.name,
      description: response.description ?? "",
    };
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.title ||
      "Failed to load permission information.";
  } finally {
    loading.value = false;
  }
};

const handleUpdate = async () => {
  if (!form.value.name.trim()) {
    errorMessage.value = "Permission name is required.";
    return;
  }

  try {
    saving.value = true;
    errorMessage.value = "";

    const request: PermissionRequest = {
      name: form.value.name.trim(),
      description: form.value.description.trim(),
    };

    await updatePermission(permissionId, request);

    router.push("/permission");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.title ||
      "Failed to update permission.";
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push("/permission");
};

onMounted(() => {
  if (!permissionId || isNaN(permissionId)) {
    errorMessage.value = "Invalid permission ID.";
    return;
  }

  fetchPermission();
});
</script>

<template>
  <div class="permission-update">
    <div class="page-header">
      <div>
        <h2>Update Permission</h2>
        <p>Update permission information</p>
      </div>

      <button class="back-btn" @click="goBack">
        Back
      </button>
    </div>

    <div v-if="loading" class="loading">
      Loading permission information...
    </div>

    <div v-else class="form-card">
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleUpdate">
        <div class="form-group">
          <label for="name">Permission Name</label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            placeholder="Enter permission name"
            required
          />
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <textarea
            id="description"
            v-model="form.description"
            placeholder="Enter permission description"
            rows="4"
          ></textarea>
        </div>

        <div class="form-actions">
          <button
            type="button"
            class="cancel-btn"
            @click="goBack"
            :disabled="saving"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="submit-btn"
            :disabled="saving"
          >
            {{ saving ? "Updating..." : "Update Permission" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.permission-update {
  padding: 24px;
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #1e293b;
}

.page-header p {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 14px;
}

.back-btn,
.cancel-btn,
.submit-btn {
  padding: 10px 18px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.back-btn {
  background: #e2e8f0;
  color: #334155;
}

.form-card {
  max-width: 800px;
  padding: 28px;
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

.form-group label {
  margin-bottom: 8px;
  font-weight: 600;
  color: #334155;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #38bdf8;
}

.form-group textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 28px;
}

.cancel-btn {
  background: #e2e8f0;
  color: #334155;
}

.submit-btn {
  background: #0284c7;
  color: white;
}

.submit-btn:hover {
  background: #0369a1;
}

.submit-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading {
  padding: 30px;
  text-align: center;
  color: #64748b;
}

.error-message {
  padding: 12px;
  margin-bottom: 18px;
  background: #fee2e2;
  color: #b91c1c;
  border-radius: 6px;
  font-size: 14px;
}
</style>

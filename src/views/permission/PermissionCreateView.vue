
<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

import type { PermissionRequest } from "@/model/permission.model";
import { createPermission } from "@/api/permission";

const router = useRouter();

const form = ref<PermissionRequest>({
  name: "",
  description: "",
});

const saving = ref(false);
const errorMessage = ref("");

// Create permission
const handleSubmit = async () => {
  errorMessage.value = "";

  if (!form.value.name.trim()) {
    errorMessage.value = "Please enter permission name.";
    return;
  }

  saving.value = true;

  try {
    await createPermission({
      name: form.value.name.trim(),
      description: form.value.description.trim(),
    });

    router.push("/permission");
  } catch (error) {
    console.error("Failed to create permission:", error);
    errorMessage.value = "Unable to create permission. Please try again.";
  } finally {
    saving.value = false;
  }
};

// Return to permission list
const goBack = () => {
  router.push("/permission");
};
</script>

<template>
  <div class="create-permission-page">
    <!-- Page header -->
    <div class="page-header">
      <div>
        <h1>Create Permission</h1>
        <p>Add a new permission to your system.</p>
      </div>

      <button class="back-button" @click="goBack">
        ← Back to Permissions
      </button>
    </div>

    <!-- Form container -->
    <div class="form-container">
      <div class="form-heading">
        <h2>Permission Information</h2>
        <p>Enter the permission details below.</p>
      </div>

      <form @submit.prevent="handleSubmit">
        <!-- Permission name -->
        <div class="form-group">
          <label for="permissionName">
            Permission Name <span>*</span>
          </label>

          <input
            id="permissionName"
            v-model.trim="form.name"
            type="text"
            maxlength="255"
            placeholder="Enter permission name"
            required
          />
        </div>

        <!-- Description -->
        <div class="form-group">
          <label for="description">Description</label>

          <textarea
            id="description"
            v-model.trim="form.description"
            maxlength="255"
            rows="4"
            placeholder="Enter permission description"
          ></textarea>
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
            :disabled="saving"
          >
            {{ saving ? "Creating..." : "Create Permission" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-permission-page {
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
  .create-permission-page {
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
}
</style>

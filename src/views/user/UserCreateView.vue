
<script setup lang="ts">
import { onMounted, reactive, ref, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { createUser, getRole, uploadProfileImage } from "@/api/user";
import type { Role } from "@/model/role.model";

const router = useRouter();

const roles = ref<Role[]>([]);
const loadingRoles = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const selectedImage = ref<File | null>(null);
const imagePreview = ref("");
const createdUserId = ref<number | null>(null);

const form = reactive({
  name: "",
  email: "",
  password: "",
  roleId: [] as number[],
});

function selectImage(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    errorMessage.value = "Please select an image file.";
    input.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = "Image size must be 5 MB or less.";
    input.value = "";
    return;
  }

  errorMessage.value = "";

  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value);
  }

  selectedImage.value = file;
  imagePreview.value = URL.createObjectURL(file);
}

function removeImage() {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value);
  }

  selectedImage.value = null;
  imagePreview.value = "";

  const input = document.querySelector<HTMLInputElement>(
    "#profileImage",
  );

  if (input) input.value = "";
}

async function loadRoles() {
  loadingRoles.value = true;

  try {
    roles.value = await getRole();
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ?? "Unable to load roles.";
  } finally {
    loadingRoles.value = false;
  }
}

async function saveUser() {
  errorMessage.value = "";

  if (!createdUserId.value) {
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password
    ) {
      errorMessage.value =
        "Name, email, and password are required.";
      return;
    }
  }

  saving.value = true;

  try {
    // Step 1: Create the user only once.
    if (!createdUserId.value) {
      const user = await createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        profile: "",
        roleId: form.roleId,
      });

      createdUserId.value = user.id;
    }

    // Step 2: Upload the selected image using the user's ID.
    if (selectedImage.value) {
      await uploadProfileImage(
        createdUserId.value,
        selectedImage.value,
      );
    }

    // Step 3: Go to the user list after success.
    await router.push("/users");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.errors ??
      error.response?.data?.message ??
      error.response?.data?.title ??
      (createdUserId.value
        ? "User created, but the image upload failed. Try again."
        : "Unable to create user.");
  } finally {
    saving.value = false;
  }
}

onMounted(loadRoles);

onUnmounted(() => {
  if (imagePreview.value) {
    URL.revokeObjectURL(imagePreview.value);
  }
});
</script>

<template>
  <main class="page">
    <section class="form-card">
      <h1>Create User</h1>
      <p class="subtitle">
        Enter user information, select a profile image, and assign roles.
      </p>

      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <form @submit.prevent="saveUser">
        <div class="image-section">
          <label class="image-label">Profile Image</label>

          <div class="image-preview">
            <img
              v-if="imagePreview"
              :src="imagePreview"
              alt="Selected profile image"
            />

            <span v-else class="image-placeholder">
              No image
            </span>
          </div>

          <div class="image-actions">
            <label for="profileImage" class="upload-button">
              Choose Image
            </label>

            <input
              id="profileImage"
              class="file-input"
              type="file"
              accept="image/*"
              @change="selectImage"
            />

            <button
              v-if="selectedImage"
              class="secondary"
              type="button"
              @click="removeImage"
            >
              Remove
            </button>
          </div>

          <p v-if="selectedImage" class="file-name">
            {{ selectedImage.name }}
          </p>

          <p class="hint">PNG, JPG, or other image formats. Max 5 MB.</p>
        </div>

        <label>
          Name
          <input v-model="form.name" required />
        </label>

        <label>
          Email
          <input v-model="form.email" type="email" required />
        </label>

        <label>
          Password
          <input
            v-model="form.password"
            type="password"
            minlength="6"
            required
          />
        </label>

        <fieldset>
          <legend>Assign Roles</legend>

          <p v-if="loadingRoles">Loading roles...</p>
          <p v-else-if="roles.length === 0">
            No roles available.
          </p>

          <label
            v-for="role in roles"
            :key="role.id"
            class="role-option"
          >
            <input
              v-model="form.roleId"
              type="checkbox"
              :value="role.id"
            />
            <span>{{ role.name }}</span>
          </label>
        </fieldset>

        <div class="actions">
          <button
            class="primary"
            type="submit"
            :disabled="saving || loadingRoles"
          >
            {{ saving ? "Creating..." : "Create User" }}
          </button>

          <button
            class="secondary"
            type="button"
            @click="router.push('/users')"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  </main>
</template>

<style scoped>
.page {
  min-height: 100vh;
  padding: 28px;
  background: #f8fafc;
  color: #1e293b;
}

.form-card {
  max-width: 760px;
  margin: auto;
  padding: 26px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

h1 {
  margin: 0 0 8px;
  font-size: 28px;
}

.subtitle {
  margin-bottom: 24px;
  color: #64748b;
}

form {
  display: grid;
  gap: 18px;
}

form > label {
  display: grid;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}

input:not([type="checkbox"]):not([type="file"]) {
  box-sizing: border-box;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font-size: 15px;
}

.image-section {
  display: grid;
  justify-items: start;
  gap: 12px;
}

.image-label {
  font-size: 14px;
  font-weight: 600;
}

.image-preview {
  display: flex;
  width: 120px;
  height: 120px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  border-radius: 50%;
  background: #f1f5f9;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  color: #64748b;
  font-size: 13px;
}

.image-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.file-input {
  display: none;
}

.upload-button {
  display: inline-block;
  padding: 11px 16px;
  border-radius: 7px;
  background: #0f766e;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.file-name,
.hint {
  margin: 0;
  color: #64748b;
  font-size: 13px;
  overflow-wrap: anywhere;
}

fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

legend {
  padding: 0 6px;
  font-weight: 700;
}

.role-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

button {
  padding: 11px 16px;
  border: 0;
  border-radius: 7px;
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.primary {
  color: white;
  background: #0f766e;
}

.secondary {
  color: #334155;
  background: #e2e8f0;
}

.error {
  padding: 12px;
  color: #b91c1c;
  background: #fee2e2;
  border-radius: 8px;
}

@media (max-width: 600px) {
  .page {
    padding: 16px;
  }

  .form-card {
    padding: 18px;
  }
}
</style>
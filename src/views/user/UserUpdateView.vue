
<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getRole, getUserById, updateUser, uploadProfileImage, } from "@/api/user";
import type { Role } from "@/model/role.model";

const route = useRoute();
const router = useRouter();

const userId = Number(route.params.id);
const roles = ref<Role[]>([]);
const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

const selectedImage = ref<File | null>(null);
const imagePreview = ref("");

const form = reactive({
  name: "",
  email: "",
  password: "",
  profile: "",
  roleId: [] as number[],
});

function getProfileUrl(profile?: string | null): string {
  if (!profile) return "";

  if (/^https?:\/\//i.test(profile)) {
    return profile;
  }

  return `http://localhost:9005/${profile.replace(/^\/+/, "")}`;
}

function selectImage(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    errorMessage.value = "Please select a valid image.";
    input.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = "Image size must be 5 MB or less.";
    input.value = "";
    return;
  }

  errorMessage.value = "";

  if (imagePreview.value.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview.value);
  }

  selectedImage.value = file;
  imagePreview.value = URL.createObjectURL(file);
}

function cancelImageChange() {
  if (imagePreview.value.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview.value);
  }

  selectedImage.value = null;
  imagePreview.value = getProfileUrl(form.profile);

  const input = document.querySelector<HTMLInputElement>(
    "#profileImage",
  );

  if (input) input.value = "";
}

async function loadUser() {
  if (!Number.isInteger(userId) || userId <= 0) {
    errorMessage.value = "Invalid user ID.";
    return;
  }

  loading.value = true;
  errorMessage.value = "";

  try {
    const [user, allRoles] = await Promise.all([
      getUserById(userId),
      getRole(),
    ]);

    roles.value = allRoles;

    form.name = user.name;
    form.email = user.email;
    form.profile = user.profile ?? "";

    imagePreview.value = getProfileUrl(form.profile);

    const currentRoleNames = new Set(user.roles ?? []);

    form.roleId = allRoles
      .filter((role) => currentRoleNames.has(role.name))
      .map((role) => role.id);
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to load user.";
  } finally {
    loading.value = false;
  }
}

async function saveUser() {
  errorMessage.value = "";

  if (!form.name.trim() || !form.email.trim()) {
    errorMessage.value = "Name and email are required.";
    return;
  }

  saving.value = true;

  try {
    // 1. Update user information and roles.
    await updateUser(userId, {
      name: form.name,
      email: form.email,
      password: form.password || undefined,
      profile: form.profile,
      roleId: form.roleId,
    });

    // 2. Upload a new image only if one was selected.
    if (selectedImage.value) {
      const updatedUser = await uploadProfileImage(
        userId,
        selectedImage.value,
      );

      // Keep the returned profile path in the form.
      form.profile = updatedUser.profile ?? "";
    }

    // 3. Refresh the user list.
    await router.push("/users");
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.errors ??
      error.response?.data?.message ??
      error.response?.data?.title ??
      "Unable to update user or upload profile image.";
  } finally {
    saving.value = false;
  }
}

onMounted(loadUser);

onUnmounted(() => {
  if (imagePreview.value.startsWith("blob:")) {
    URL.revokeObjectURL(imagePreview.value);
  }
});
</script>

<template>
  <main class="page">
    <section class="form-card">
      <h1>Update User</h1>
      <p class="subtitle">
        Update the user information, profile image, and assigned roles.
      </p>

      <p v-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <p v-if="loading">Loading user...</p>

      <form v-else @submit.prevent="saveUser">
        <div class="image-section">
          <label class="field-title">Profile Image</label>

          <div class="image-preview">
            <img
              v-if="imagePreview"
              :src="imagePreview"
              alt="User profile"
            />

            <span v-else class="placeholder">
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
              @click="cancelImageChange"
            >
              Cancel Image Change
            </button>
          </div>

          <p v-if="selectedImage" class="hint">
            Selected: {{ selectedImage.name }}
          </p>

          <p class="hint">
            Maximum file size: 5 MB.
          </p>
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
          New Password (optional)
          <input
            v-model="form.password"
            type="password"
            minlength="6"
            placeholder="Leave blank to keep current password"
          />
        </label>

        <fieldset>
          <legend>Assign Roles</legend>

          <p v-if="roles.length === 0">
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
          <button class="primary" type="submit" :disabled="saving">
            {{ saving ? "Saving..." : "Save Changes" }}
          </button>

          <button
            class="secondary"
            type="button"
            :disabled="saving"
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
  font-weight: 600;
  font-size: 14px;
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

.field-title {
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

.placeholder {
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
  color: white;
  background: #0f766e;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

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

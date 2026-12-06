
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createGuardianType } from '@/api/guardianType'

const router = useRouter()

const name = ref('')
const loading = ref(false)
const errorMessage = ref('')

const saveGuardianType = async () => {
  if (!name.value.trim()) {
    errorMessage.value = 'Please enter guardian type name.'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    await createGuardianType({
      name: name.value.trim(),
    })

    router.push('/guardian-types')
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Failed to create guardian type.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="form-card">
      <h1>Create Guardian Type</h1>
      <p>Add a new guardian type to your system.</p>

      <form @submit.prevent="saveGuardianType">
        <div class="form-group">
          <label>Guardian Type Name</label>
          <input
            v-model="name"
            type="text"
            placeholder="Enter guardian type name"
            maxlength="100"
          />
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <div class="form-actions">
          <button
            type="button"
            class="cancel-button"
            @click="router.push('/guardian-types')"
          >
            Cancel
          </button>

          <button type="submit" :disabled="loading">
            {{ loading ? 'Saving...' : 'Create' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  min-height: 100vh;
  padding: 24px;
  background: #f8fafb;
}

.form-card {
  max-width: 600px;
  margin: 0 auto;
  padding: 28px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

h1 {
  margin: 0 0 8px;
  font-size: 24px;
  color: #263238;
}

p {
  margin-bottom: 28px;
  color: #718096;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 24px;
}

label {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

input {
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  outline: none;
}

input:focus {
  border-color: #00897b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

button {
  padding: 10px 18px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  cursor: pointer;
}

button[type="submit"] {
  background: #00897b;
  border-color: #00897b;
  color: white;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cancel-button {
  background: white;
  color: #334155;
}

.error-message {
  margin-bottom: 16px;
  color: #dc2626;
  font-size: 14px;
}
</style>

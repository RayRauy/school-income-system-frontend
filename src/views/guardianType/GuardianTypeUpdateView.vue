
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { updateGuardianType, getGuardianTypes } from '@/api/guardianType'
import type { GuardianType } from '@/model/guardian-type.model'

const route = useRoute()
const router = useRouter()

const guardianType = ref<GuardianType | null>(null)
const name = ref('')

const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

const guardianTypeId = Number(route.params.id)

// Fetch existing guardian type
const fetchGuardianType = async () => {
  loading.value = true

  try {
    // Find the selected guardian type from the list.
    // This example assumes the record is on the first page.
    const response = await getGuardianTypes(0, 30)

    const guardianTypes = response.data.data

    const selected = guardianTypes.find(
      (item) => item.id === guardianTypeId,
    )

    if (!selected) {
      errorMessage.value = 'Guardian type not found.'
      return
    }

    guardianType.value = selected
    name.value = selected.name

  } catch (error) {
    console.error(error)
    errorMessage.value = 'Unable to load guardian type.'
  } finally {
    loading.value = false
  }
}

// Update guardian type
const saveChanges = async () => {
  if (!name.value.trim()) {
    errorMessage.value = 'Please enter guardian type name.'
    return
  }

  saving.value = true
  errorMessage.value = ''

  try {
    await updateGuardianType(guardianTypeId, {
      name: name.value.trim(),
    })

    router.push('/guardian-type')
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Failed to update guardian type.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchGuardianType()
})
</script>

<template>
  <div class="page-container">
    <div class="form-card">
      <h1>Update Guardian Type</h1>
      <p>Edit your guardian type information.</p>

      <div v-if="loading" class="message">
        Loading guardian type...
      </div>

      <form v-else @submit.prevent="saveChanges">
        <div class="form-group">
          <label>Guardian Type ID</label>
          <input
            :value="guardianType?.id ?? ''"
            type="text"
            disabled
          />
        </div>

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
            @click="router.push('/guardian-type')"
          >
            Cancel
          </button>

          <button type="submit" :disabled="saving || !guardianType">
            {{ saving ? 'Updating...' : 'Update' }}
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
  margin-bottom: 20px;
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

input:disabled {
  background: #f1f5f9;
  cursor: not-allowed;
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

.message {
  padding: 20px;
  text-align: center;
  color: #64748b;
}
</style>

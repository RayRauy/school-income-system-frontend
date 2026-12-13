
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  getGuardianById,
  updateGuardian,
} from '@/api/guardian'
import { getGuardianTypes } from '@/api/guardianType'
import type { GuardianFormData } from '@/model/guardian.model'
import type { GuardianType } from '@/model/guardian-type.model'

const route = useRoute()
const router = useRouter()

const guardianTypes = ref<GuardianType[]>([])
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

const form = ref<GuardianFormData>({
  guardianTypeId: 0,
  fullName: '',
  job: '',
  phone: '',
  currentAddress: '',
})

const guardianId = Number(route.params.id)

// Load Guardian and Guardian Types
const fetchGuardianData = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const [guardianResponse, typesResponse] = await Promise.all([
      getGuardianById(guardianId),
      getGuardianTypes(0, 30),
    ])

    const guardian = guardianResponse.data.data

    guardianTypes.value = typesResponse.data.data ?? []

    form.value = {
      guardianTypeId: guardian.guardianTypeId,
      fullName: guardian.fullName ?? '',
      job: guardian.job ?? '',
      phone: guardian.phone ?? '',
      currentAddress: guardian.currentAddress ?? '',
    }
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Unable to load guardian information.'
  } finally {
    loading.value = false
  }
}

// Update Guardian
const saveGuardian = async () => {
  errorMessage.value = ''

  if (!form.value.guardianTypeId) {
    errorMessage.value = 'Please select a guardian type.'
    return
  }

  if (!form.value.fullName.trim()) {
    errorMessage.value = 'Please enter guardian full name.'
    return
  }

  saving.value = true

  try {
    await updateGuardian(guardianId, {
      ...form.value,
      fullName: form.value.fullName.trim(),
      job: form.value.job.trim(),
      phone: form.value.phone.trim(),
      currentAddress: form.value.currentAddress.trim(),
    })

    // window.alert('Guardian updated successfully.')
    await router.push('/guardian')
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Unable to update guardian. Please try again.'
  } finally {
    saving.value = false
  }
}

const cancel = () => {
  router.push('/guardians')
}

onMounted(fetchGuardianData)
</script>

<template>
  <div class="page-container">

    <div class="page-header">
      <div>
        <h1>Update Guardian</h1>
        <p>Edit guardian information.</p>
      </div>
    </div>

    <div class="form-card">

      <div v-if="loading" class="loading-message">
        Loading guardian information...
      </div>

      <form v-else @submit.prevent="saveGuardian">

        <div class="form-grid">

          <div class="form-group">
            <label for="guardianType">Guardian Type *</label>

            <select
              id="guardianType"
              v-model.number="form.guardianTypeId"
              required
            >
              <option :value="0" disabled>
                Select Guardian Type
              </option>

              <option
                v-for="type in guardianTypes"
                :key="type.id"
                :value="type.id"
              >
                {{ type.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="fullName">Full Name *</label>
            <input
              id="fullName"
              v-model="form.fullName"
              type="text"
              placeholder="Enter guardian full name"
              maxlength="100"
              required
            />
          </div>

          <div class="form-group">
            <label for="job">Job</label>
            <input
              id="job"
              v-model="form.job"
              type="text"
              placeholder="Enter guardian job"
              maxlength="100"
            />
          </div>

          <div class="form-group">
            <label for="phone">Phone</label>
            <input
              id="phone"
              v-model="form.phone"
              type="text"
              placeholder="Enter phone number"
              maxlength="20"
            />
          </div>

          <div class="form-group full-width">
            <label for="currentAddress">Current Address</label>
            <textarea
              id="currentAddress"
              v-model="form.currentAddress"
              placeholder="Enter current address"
              maxlength="250"
              rows="3"
            />
          </div>

        </div>

        <div v-if="errorMessage" class="form-error">
          {{ errorMessage }}
        </div>

        <div class="form-actions">
          <button
            type="button"
            class="cancel-button"
            :disabled="saving"
            @click="cancel"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="save-button"
            :disabled="saving"
          >
            {{ saving ? 'Updating...' : 'Update Guardian' }}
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
  color: #263238;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  margin: 0 0 8px;
  font-size: 26px;
}

.page-header p {
  margin: 0;
  color: #718096;
}

.form-card {
  max-width: 850px;
  padding: 24px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.form-group input,
.form-group select,
.form-group textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  outline: none;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #00897b;
}

.full-width {
  grid-column: 1 / -1;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

button {
  padding: 10px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  color: #334155;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.save-button {
  background: #00897b;
  border-color: #00897b;
  color: white;
}

.save-button:hover {
  background: #00796b;
}

.form-error {
  margin-top: 18px;
  padding: 12px;
  border-radius: 6px;
  color: #dc2626;
  background: #fef2f2;
  font-size: 14px;
}

.loading-message {
  padding: 32px;
  text-align: center;
  color: #94a3b8;
}

@media (max-width: 600px) {
  .page-container {
    padding: 12px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }
}
</style>

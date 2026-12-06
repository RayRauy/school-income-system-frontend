
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  getGuardians,
  deleteGuardian,
} from '@/api/guardian'
import { getGuardianTypes } from '@/api/guardianType'
import type { Guardian } from '@/model/guardian.model'
import type { GuardianType } from '@/model/guardian-type.model'

const router = useRouter()

const guardians = ref<Guardian[]>([])
const guardianTypes = ref<GuardianType[]>([])

const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Pagination
const currentPage = ref(0)
const pageSize = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

// Filters
const searchName = ref('')
const searchPhone = ref('')
const selectedGuardianType = ref<number | ''>('')

// Get guardians
const fetchGuardians = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await getGuardians(
      currentPage.value,
      pageSize.value,
      searchName.value.trim() || undefined,
      searchPhone.value.trim() || undefined,
      selectedGuardianType.value === ''
        ? undefined
        : selectedGuardianType.value,
    )

    guardians.value = response.data.data ?? []
    totalPages.value = response.data.pagination?.totalPages ?? 0
    totalElements.value = response.data.pagination?.totalElements ?? 0
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Unable to load guardians.'
    guardians.value = []
  } finally {
    loading.value = false
  }
}

// Get Guardian Types for filter
const fetchGuardianTypes = async () => {
  try {
    const response = await getGuardianTypes(0, 30)
    guardianTypes.value = response.data.data ?? []
  } catch (error) {
    console.error('Unable to load guardian types:', error)
  }
}

// Search
const searchGuardians = async () => {
  currentPage.value = 0
  await fetchGuardians()
}

// Reset filters
const resetFilters = async () => {
  searchName.value = ''
  searchPhone.value = ''
  selectedGuardianType.value = ''
  currentPage.value = 0
  await fetchGuardians()
}

// Navigate to Create
const goToCreate = () => {
  router.push('/guardians/create')
}

// Navigate to Update
const goToUpdate = (id: number) => {
  router.push(`/guardians/update/${id}`)
}

// Delete guardian
const removeGuardian = async (id: number) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this guardian?',
  )

  if (!confirmed) return

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await deleteGuardian(id)

    successMessage.value = 'Guardian deleted successfully.'

    if (guardians.value.length === 1 && currentPage.value > 0) {
      currentPage.value--
    }

    await fetchGuardians()
  } catch (error) {
    console.error(error)
    errorMessage.value = 'Unable to delete guardian.'
  } finally {
    loading.value = false
  }
}

// Pagination
const previousPage = async () => {
  if (currentPage.value > 0 && !loading.value) {
    currentPage.value--
    await fetchGuardians()
  }
}

const nextPage = async () => {
  if (currentPage.value < totalPages.value - 1 && !loading.value) {
    currentPage.value++
    await fetchGuardians()
  }
}

onMounted(async () => {
  await Promise.all([
    fetchGuardians(),
    fetchGuardianTypes(),
  ])
})
</script>

<template>
  <div class="page-container">

    <div class="page-header">
      <div>
        <h1>Guardians</h1>
        <p>Manage guardian information.</p>
      </div>

      <button class="create-button" @click="goToCreate">
        + Add Guardian
      </button>
    </div>

    <div v-if="successMessage" class="success-message">
      {{ successMessage }}
      <button @click="successMessage = ''">×</button>
    </div>

    <div v-if="errorMessage" class="error-message">
      {{ errorMessage }}
      <button @click="fetchGuardians">Try Again</button>
    </div>

    <!-- Filters -->
    <div class="filter-card">
      <div class="filter-grid">
        <div class="form-group">
          <label>Full Name</label>
          <input
            v-model="searchName"
            type="text"
            placeholder="Search guardian name"
            @keyup.enter="searchGuardians"
          />
        </div>

        <div class="form-group">
          <label>Phone</label>
          <input
            v-model="searchPhone"
            type="text"
            placeholder="Search phone number"
            @keyup.enter="searchGuardians"
          />
        </div>

        <div class="form-group">
          <label>Guardian Type</label>
          <select v-model="selectedGuardianType">
            <option value="">All Guardian Types</option>
            <option
              v-for="type in guardianTypes"
              :key="type.id"
              :value="type.id"
            >
              {{ type.name }}
            </option>
          </select>
        </div>
      </div>

      <div class="filter-actions">
        <button class="search-button" @click="searchGuardians" :disabled="loading">
          Search
        </button>

        <button @click="resetFilters" :disabled="loading">
          Reset
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="table-card">

      <div class="table-info">
        <span>Total records: {{ totalElements }}</span>

        <button :disabled="loading" @click="fetchGuardians">
          Refresh
        </button>
      </div>

      <div v-if="loading" class="message">
        Loading guardians...
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Guardian Type</th>
              <th>Job</th>
              <th>Phone</th>
              <th>Current Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="guardian in guardians" :key="guardian.id">
              <td>{{ guardian.id }}</td>
              <td>{{ guardian.fullName }}</td>
              <td>{{ guardian.guardianTypeName }}</td>
              <td>{{ guardian.job || '-' }}</td>
              <td>{{ guardian.phone || '-' }}</td>
              <td>{{ guardian.currentAddress || '-' }}</td>

              <td>
                <div class="action-buttons">
                  <button
                    class="edit-button"
                    @click="goToUpdate(guardian.id)"
                  >
                    Edit
                  </button>

                  <button
                    class="delete-button"
                    :disabled="loading"
                    @click="removeGuardian(guardian.id)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="guardians.length === 0">
              <td colspan="7" class="empty">
                No guardians found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination">
        <span>
          Page {{ totalPages === 0 ? 0 : currentPage + 1 }}
          of {{ totalPages }}
        </span>

        <div class="pagination-buttons">
          <button
            :disabled="currentPage === 0 || loading"
            @click="previousPage"
          >
            Previous
          </button>

          <button
            :disabled="currentPage >= totalPages - 1 || loading"
            @click="nextPage"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-container {
  padding: 24px;
  color: #263238;
  background: #f8fafb;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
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

button {
  border: 1px solid #cbd5e1;
  background: white;
  color: #334155;
  border-radius: 6px;
  padding: 9px 14px;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.create-button,
.search-button {
  background: #00897b;
  border-color: #00897b;
  color: white;
}

.create-button:hover,
.search-button:hover {
  background: #00796b;
}

.filter-card,
.table-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  margin-bottom: 20px;
  overflow: hidden;
}

.filter-card {
  padding: 20px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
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
.form-group select {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #00897b;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.table-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 14px;
  color: #64748b;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 14px 20px;
  border-bottom: 1px solid #edf0f2;
  white-space: nowrap;
}

th {
  background: #f1f5f9;
  color: #334155;
  font-size: 14px;
  font-weight: 600;
}

td {
  font-size: 14px;
}

tbody tr:hover {
  background: #f8fafc;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.edit-button {
  background: #eff6ff;
  color: #2563eb;
  border-color: #bfdbfe;
}

.delete-button {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fecaca;
}

.message,
.empty {
  padding: 32px 20px;
  text-align: center;
  color: #94a3b8;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  color: #64748b;
  font-size: 14px;
}

.pagination-buttons {
  display: flex;
  gap: 8px;
}

.success-message,
.error-message {
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.success-message {
  color: #047857;
  background: #ecfdf5;
}

.error-message {
  color: #dc2626;
  background: #fef2f2;
}

@media (max-width: 800px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .page-container {
    padding: 12px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .pagination {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
  }
}
</style>

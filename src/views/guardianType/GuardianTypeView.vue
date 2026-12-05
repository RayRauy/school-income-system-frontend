
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getGuardianTypes } from '@/api/guardianType'
import type { GuardianType } from '@/model/gurdian-type.model'

const guardianTypes = ref<GuardianType[]>([])

const loading = ref(false)
const errorMessage = ref('')

const currentPage = ref(0)
const pageSize = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

// Fetch guardian types from the backend
const fetchGuardianTypes = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await getGuardianTypes(
      currentPage.value,
      pageSize.value,
    )
  const pageData = response.data

    guardianTypes.value = pageData.data ?? []
    totalPages.value = pageData.pagination?.totalPages ?? 0
    totalElements.value = pageData.pagination?.totalElements ?? 0


  } catch (error) {
    console.error('Failed to fetch guardian types:', error)

    guardianTypes.value = []
    totalPages.value = 0
    totalElements.value = 0

    errorMessage.value =
      'Unable to load guardian types. Please try again.'
  } finally {
    loading.value = false
  }
}

// Go to the previous page
const previousPage = async () => {
  if (currentPage.value > 0 && !loading.value) {
    currentPage.value--
    await fetchGuardianTypes()
  }
}

// Go to the next page
const nextPage = async () => {
  if (
    currentPage.value < totalPages.value - 1 &&
    !loading.value
  ) {
    currentPage.value++
    await fetchGuardianTypes()
  }
}

// Refresh the current page
const refreshTable = async () => {
  await fetchGuardianTypes()
}

// Fetch data when the component first loads
onMounted(() => {
  fetchGuardianTypes()
})
</script>

<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1>Guardian Types</h1>
        <p>Manage your guardian type information.</p>
      </div>

      <button
        class="refresh-button"
        :disabled="loading"
        @click="refreshTable"
      >
        {{ loading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>

    <div class="table-card">
      <div class="table-info">
        <span>Total records: {{ totalElements }}</span>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="message">
        Loading guardian types...
      </div>

      <!-- Error -->
      <div v-else-if="errorMessage" class="message error">
        {{ errorMessage }}

        <button @click="refreshTable">
          Try Again
        </button>
      </div>

      <!-- Data table -->
      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Guardian Type Name</th>
              <th>Created At</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="guardian,  in guardianTypes"
              :key="guardian.id"
            >
              <td>{{ guardian.id }}</td>
              <td>{{ guardian.name }}</td>
            </tr>

            <tr v-if="guardianTypes.length === 0">
              <td colspan="3" class="empty">
                No guardian types found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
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
            :disabled="
              currentPage >= totalPages - 1 || loading
            "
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

.table-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.table-info {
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
  font-weight: 600;
  font-size: 14px;
}

td {
  font-size: 14px;
}

tbody tr:hover {
  background: #f8fafc;
}

.message {
  padding: 32px 20px;
  text-align: center;
  color: #64748b;
}

.error {
  color: #dc2626;
}

.empty {
  padding: 32px;
  text-align: center;
  color: #94a3b8;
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
  opacity: 0.45;
}

.refresh-button {
  background: #00897b;
  border-color: #00897b;
  color: white;
}

.refresh-button:hover:not(:disabled) {
  background: #00796b;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  color: #64748b;
  font-size: 14px;
}

.pagination-buttons {
  display: flex;
  gap: 8px;
}

@media (max-width: 600px) {
  .page-container {
    padding: 12px;
  }

  .page-header {
    align-items: flex-start;
  }

  .pagination {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>

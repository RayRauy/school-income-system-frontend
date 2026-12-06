
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  getGuardianTypes,
  createGuardianType,
  updateGuardianType,
  deleteGuardianType,
} from '@/api/guardianType'
import type { GuardianType } from '@/model/guardian-type.model'

const guardianTypes = ref<GuardianType[]>([])

const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

// Pagination
const currentPage = ref(0)
const pageSize = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

// Form
const showModal = ref(false)
const isEditing = ref(false)
const selectedId = ref<number | null>(null)
const guardianTypeName = ref('')

// Fetch guardian types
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

    errorMessage.value = 'Unable to load guardian types.'
  } finally {
    loading.value = false
  }
}

// Open create modal
const openCreateModal = () => {
  isEditing.value = false
  selectedId.value = null
  guardianTypeName.value = ''
  errorMessage.value = ''
  showModal.value = true
}

// Open edit modal
const openEditModal = (guardian: GuardianType) => {
  isEditing.value = true
  selectedId.value = guardian.id
  guardianTypeName.value = guardian.name
  errorMessage.value = ''
  showModal.value = true
}

// Close modal
const closeModal = () => {
  showModal.value = false
  guardianTypeName.value = ''
  selectedId.value = null
  errorMessage.value = ''
}

// Create or update guardian type
const saveGuardianType = async () => {
  const name = guardianTypeName.value.trim()

  if (!name) {
    errorMessage.value = 'Please enter guardian type name.'
    return
  }

  saving.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    if (isEditing.value && selectedId.value !== null) {
      await updateGuardianType(selectedId.value, { name })

      successMessage.value = 'Guardian type updated successfully.'
    } else {
      await createGuardianType({ name })

      successMessage.value = 'Guardian type created successfully.'
      currentPage.value = 0
    }

    closeModal()
    await fetchGuardianTypes()

  } catch (error) {
    console.error('Failed to save guardian type:', error)
    errorMessage.value = 'Unable to save guardian type. Please try again.'
  } finally {
    saving.value = false
  }
}

// Delete guardian type
const removeGuardianType = async (id: number) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this guardian type?',
  )

  if (!confirmed) return

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await deleteGuardianType(id)

    successMessage.value = 'Guardian type deleted successfully.'

    // Move to previous page if current page becomes empty
    if (
      guardianTypes.value.length === 1 &&
      currentPage.value > 0
    ) {
      currentPage.value--
    }

    await fetchGuardianTypes()

  } catch (error) {
    console.error('Failed to delete guardian type:', error)
    errorMessage.value = 'Unable to delete guardian type.'
  } finally {
    loading.value = false
  }
}

// Previous page
const previousPage = async () => {
  if (currentPage.value > 0 && !loading.value) {
    currentPage.value--
    await fetchGuardianTypes()
  }
}

// Next page
const nextPage = async () => {
  if (
    currentPage.value < totalPages.value - 1 &&
    !loading.value
  ) {
    currentPage.value++
    await fetchGuardianTypes()
  }
}

// Initial loading
onMounted(() => {
  fetchGuardianTypes()
})
</script>



<template>
  <div class="page-container">

    <!-- Header -->
    <div class="page-header">
      <div>
        <h1>Guardian Types</h1>
        <p>Manage your guardian type information.</p>
      </div>

      <button
        class="create-button"
        @click="openCreateModal"
      >
        + Add Guardian Type
      </button>
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="success-message">
      {{ successMessage }}

      <button @click="successMessage = ''">
        ×
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="errorMessage && !showModal" class="error-message">
      {{ errorMessage }}

      <button @click="fetchGuardianTypes">
        Try Again
      </button>
    </div>

    <!-- Table -->
    <div class="table-card">

      <div class="table-info">
        <span>Total records: {{ totalElements }}</span>

        <button
          class="refresh-button"
          :disabled="loading"
          @click="fetchGuardianTypes"
        >
          Refresh
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="message">
        Loading guardian types...
      </div>

      <!-- Data Table -->
      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Guardian Type Name</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="guardian in guardianTypes"
              :key="guardian.id"
            >
              <td>{{ guardian.id }}</td>

              <td>{{ guardian.name }}</td>


              <!-- Actions -->
              <td>
                <div class="action-buttons">

                  <button
                    class="edit-button"
                    @click="openEditModal(guardian)"
                    :disabled="loading"
                  >
                    Edit
                  </button>

                  <button
                    class="delete-button"
                    @click="removeGuardianType(guardian.id)"
                    :disabled="loading"
                  >
                    Delete
                  </button>

                </div>
              </td>
            </tr>

            <!-- Empty -->
            <tr v-if="guardianTypes.length === 0">
              <td colspan="4" class="empty">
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
            :disabled="currentPage >= totalPages - 1 || loading"
            @click="nextPage"
          >
            Next
          </button>
        </div>
      </div>

    </div>

    <!-- Create / Update Modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal">

        <div class="modal-header">
          <h2>
            {{
              isEditing
                ? 'Update Guardian Type'
                : 'Create Guardian Type'
            }}
          </h2>

          <button
            class="close-button"
            @click="closeModal"
            :disabled="saving"
          >
            ×
          </button>
        </div>

        <form @submit.prevent="saveGuardianType">

          <div class="form-group">
            <label for="guardianName">
              Guardian Type Name
            </label>

            <input
              id="guardianName"
              v-model="guardianTypeName"
              type="text"
              placeholder="Enter guardian type name"
              required
              maxlength="100"
            />
          </div>

          <div v-if="errorMessage" class="form-error">
            {{ errorMessage }}
          </div>

          <div class="modal-actions">
            <button
              type="button"
              class="cancel-button"
              @click="closeModal"
              :disabled="saving"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="save-button"
              :disabled="saving"
            >
              {{
                saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update'
                    : 'Create'
              }}
            </button>
          </div>

        </form>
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
.save-button {
  background: #00897b;
  border-color: #00897b;
  color: white;
}

.create-button:hover,
.save-button:hover {
  background: #00796b;
}

.table-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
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

.error-message,
.form-error {
  color: #dc2626;
  background: #fef2f2;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
  z-index: 1000;
}

.modal {
  background: white;
  width: 100%;
  max-width: 450px;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
}

.close-button {
  border: none;
  font-size: 24px;
  padding: 0 6px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.form-group input {
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
}

.form-group input:focus {
  border-color: #00897b;
}

.form-error {
  padding: 10px;
  border-radius: 6px;
  font-size: 13px;
  margin-bottom: 16px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-button {
  background: #f1f5f9;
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

.edit-button:hover:not(:disabled) {
  background: #dbeafe;
}

.delete-button:hover:not(:disabled) {
  background: #fee2e2;
}

.refresh-button:hover:not(:disabled) {
  background: #f1f5f9;
}
</style>

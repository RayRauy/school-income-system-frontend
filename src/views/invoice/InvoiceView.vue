
<script setup lang="ts">
import { computed, onMounted, ref } from "vue"
import { useRouter } from "vue-router"

import {
  getInvoices,
  markInvoicePaid,
  deleteInvoice,
} from "@/api/invoice"

import type {
  InvoiceModel,
  InvoiceFilter,
} from "@/model/invoice.model"

const router = useRouter()

const invoices = ref<InvoiceModel[]>([])
const loading = ref(false)
const errorMessage = ref("")

const search = ref("")
const fromDate = ref("")
const toDate = ref("")
const selectedStatus = ref("ALL")

const page = ref(0)
const size = ref(10)
const totalPages = ref(0)
const totalElements = ref(0)

const filteredInvoices = computed(() => {
  if (selectedStatus.value === "ALL") {
    return invoices.value
  }

  return invoices.value.filter((invoice) => {
    if (selectedStatus.value === "OVERDUE") {
      return invoice.overdue
    }

    return invoice.status === selectedStatus.value
  })
})

const paidCount = computed(
  () => invoices.value.filter((i) => i.status === "PAID").length,
)

const unpaidCount = computed(
  () => invoices.value.filter((i) => i.status === "UNPAID" && !i.overdue).length,
)

const overdueCount = computed(
  () => invoices.value.filter((i) => i.overdue).length,
)

const totalAmount = computed(
  () => invoices.value.reduce((sum, i) => sum + Number(i.totalAmount || 0), 0),
)

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

const formatDate = (date: string | null) => {
  if (!date) return "-"

  return new Date(date).toLocaleDateString("en-GB")
}

const loadInvoices = async () => {
  loading.value = true
  errorMessage.value = ""

  try {
    const filter: InvoiceFilter = {
      page: page.value,
      size: size.value,
      sortBy: "invoiceDate",
      direction: "desc",
    }

    if (search.value.trim()) {
      filter.invoiceNo = search.value.trim()
    }

    if (fromDate.value) {
      filter.fromDate = fromDate.value
    }

    if (toDate.value) {
      filter.toDate = toDate.value
    }

    const response = await getInvoices(filter)

    invoices.value = response.data
    totalPages.value = response.pagination.totalPages
    totalElements.value = response.pagination.totalElements
  } catch (error) {
    console.error("Failed to load invoices:", error)
    errorMessage.value = "Unable to load invoices. Please try again."
  } finally {
    loading.value = false
  }
}

const searchInvoices = () => {
  page.value = 0
  loadInvoices()
}

const resetFilters = () => {
  search.value = ""
  fromDate.value = ""
  toDate.value = ""
  selectedStatus.value = "ALL"
  page.value = 0
  loadInvoices()
}

const changePage = (newPage: number) => {
  if (newPage < 0 || newPage >= totalPages.value) return

  page.value = newPage
  loadInvoices()
}

const viewInvoice = (id: number) => {
  router.push(`/invoices/${id}`)
}

const editInvoice = (id: number) => {
  router.push(`/invoices/${id}/edit`)
}

const confirmMarkPaid = async (invoice: InvoiceModel) => {
  if (invoice.status === "PAID") return

  if (!window.confirm(`Mark ${invoice.invoiceNo} as paid?`)) return

  try {
    await markInvoicePaid(invoice.id)
    await loadInvoices()
  } catch (error) {
    console.error("Failed to mark invoice as paid:", error)
    window.alert("Unable to update invoice payment status.")
  }
}

const confirmDelete = async (invoice: InvoiceModel) => {
  if (!window.confirm(`Delete invoice ${invoice.invoiceNo}?`)) return

  try {
    await deleteInvoice(invoice.id)
    await loadInvoices()
  } catch (error) {
    console.error("Failed to delete invoice:", error)
    window.alert("Unable to delete invoice.")
  }
}

const getStatus = (invoice: InvoiceModel) => {
  if (invoice.overdue && invoice.status !== "PAID") {
    return "OVERDUE"
  }

  return invoice.status
}

onMounted(loadInvoices)
</script>

<template>
  <div class="invoice-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1>Invoice Management</h1>
        <p>Manage student invoices and track tuition payments.</p>
      </div>

      <button class="create-btn" @click="router.push('/invoices/create')">
        <span>＋</span> Create Invoice
      </button>
    </div>

    <!-- Summary Cards -->
    <div class="summary-grid">
      <div class="summary-card blue">
        <div class="summary-icon">▤</div>
        <div>
          <p>Total Invoices</p>
          <h2>{{ totalElements }}</h2>
          <small>All invoice records</small>
        </div>
      </div>

      <div class="summary-card green">
        <div class="summary-icon">✓</div>
        <div>
          <p>Paid</p>
          <h2>{{ paidCount }}</h2>
          <small>Current page</small>
        </div>
      </div>

      <div class="summary-card orange">
        <div class="summary-icon">◷</div>
        <div>
          <p>Unpaid</p>
          <h2>{{ unpaidCount }}</h2>
          <small>Current page</small>
        </div>
      </div>

      <div class="summary-card red">
        <div class="summary-icon">!</div>
        <div>
          <p>Overdue</p>
          <h2>{{ overdueCount }}</h2>
          <small>Current page</small>
        </div>
      </div>
    </div>

    <!-- Total Amount -->
    <div class="amount-card">
      <div>
        <p>Total value on current page</p>
        <h2>{{ formatCurrency(totalAmount) }}</h2>
      </div>
      <span>💰</span>
    </div>

    <!-- Filters -->
    <div class="filter-section">
      <div class="filter-heading">
        <div>
          <h3>Invoice Records</h3>
          <p>Search and manage your invoices.</p>
        </div>
      </div>

      <div class="filters">
        <input
          v-model="search"
          placeholder="Search invoice number..."
          @keyup.enter="searchInvoices"
        />

        <input v-model="fromDate" type="date" />

        <input v-model="toDate" type="date" />

        <select v-model="selectedStatus">
          <option value="ALL">All Status</option>
          <option value="PAID">Paid</option>
          <option value="UNPAID">Unpaid</option>
          <option value="OVERDUE">Overdue</option>
        </select>

        <button class="search-btn" @click="searchInvoices">
          Search
        </button>

        <button class="reset-btn" @click="resetFilters">
          Reset
        </button>
      </div>

      <!-- Error -->
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <!-- Table -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Invoice No.</th>
              <th>Student</th>
              <th>Invoice Date</th>
              <th>Due Date</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="empty-message">
                Loading invoices...
              </td>
            </tr>

            <tr v-else-if="filteredInvoices.length === 0">
              <td colspan="7" class="empty-message">
                No invoices found.
              </td>
            </tr>

            <tr v-for="invoice in filteredInvoices" :key="invoice.id">
              <td class="invoice-number">{{ invoice.invoiceNo }}</td>

              <td>
                <strong>{{ invoice.studentName }}</strong>
                <small class="student-no">{{ invoice.studentNo }}</small>
              </td>

              <td>{{ formatDate(invoice.invoiceDate) }}</td>

              <td>{{ formatDate(invoice.dueDate) }}</td>

              <td class="amount">
                {{ formatCurrency(invoice.totalAmount) }}
              </td>

              <td>
                <span
                  class="status-badge"
                  :class="getStatus(invoice).toLowerCase()"
                >
                  {{ getStatus(invoice) }}
                </span>
              </td>

              <td>
                <div class="actions">
                  <button
                    title="View"
                    class="action-btn view"
                    @click="viewInvoice(invoice.id)"
                  >
                    View
                  </button>

                  <button
                    v-if="invoice.status !== 'PAID'"
                    title="Mark as paid"
                    class="action-btn paid"
                    @click="confirmMarkPaid(invoice)"
                  >
                    Paid
                  </button>

                  <button
                    v-if="invoice.status !== 'PAID'"
                    title="Edit"
                    class="action-btn edit"
                    @click="editInvoice(invoice.id)"
                  >
                    Edit
                  </button>

                  <button
                    title="Delete"
                    class="action-btn delete"
                    @click="confirmDelete(invoice)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination">
        <span>
          Total {{ totalElements }} invoices
        </span>

        <div>
          <button
            :disabled="page === 0 || loading"
            @click="changePage(page - 1)"
          >
            Previous
          </button>

          <span>{{ page + 1 }} / {{ Math.max(totalPages, 1) }}</span>

          <button
            :disabled="page >= totalPages - 1 || loading"
            @click="changePage(page + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.invoice-page {
  padding: 28px;
  background: #f5f9ff;
  min-height: 100%;
  color: #26384b;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  gap: 16px;
}

.page-header h1 {
  font-size: 25px;
  margin: 0 0 7px;
  font-weight: 700;
}

.page-header p,
.filter-heading p {
  color: #8795a7;
  font-size: 13px;
  margin: 0;
}

.create-btn {
  background: #398bd9;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 18px;
  cursor: pointer;
  font-weight: 600;
}

.create-btn:hover,
.search-btn:hover {
  background: #2676c1;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  padding: 20px;
  background: white;
  border-radius: 12px;
  display: flex;
  gap: 15px;
  align-items: center;
  box-shadow: 0 3px 12px rgba(50, 90, 130, 0.05);
}

.summary-icon {
  width: 45px;
  height: 45px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 23px;
  background: #eaf3ff;
  color: #398bd9;
}

.summary-card.green .summary-icon {
  background: #e7f8ef;
  color: #27a36a;
}

.summary-card.orange .summary-icon {
  background: #fff3df;
  color: #df9630;
}

.summary-card.red .summary-icon {
  background: #ffebeb;
  color: #df5c5c;
}

.summary-card p {
  font-size: 13px;
  color: #8795a7;
  margin: 0 0 5px;
}

.summary-card h2 {
  margin: 0 0 4px;
  font-size: 23px;
}

.summary-card small {
  font-size: 11px;
  color: #9aa6b5;
}

.amount-card {
  background: white;
  border-radius: 12px;
  padding: 18px 22px;
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 3px 12px rgba(50, 90, 130, 0.05);
}

.amount-card p {
  color: #8795a7;
  font-size: 13px;
  margin: 0 0 6px;
}

.amount-card h2 {
  color: #287dc6;
  margin: 0;
  font-size: 23px;
}

.amount-card span {
  font-size: 28px;
}

.filter-section {
  background: white;
  margin-top: 22px;
  padding: 22px;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(50, 90, 130, 0.05);
}

.filter-heading {
  margin-bottom: 20px;
}

.filter-heading h3 {
  margin: 0 0 6px;
  font-size: 17px;
}

.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}

.filters input,
.filters select {
  min-width: 140px;
  flex: 1;
  border: 1px solid #dce6f1;
  border-radius: 7px;
  padding: 10px 12px;
  font-size: 12px;
  outline: none;
  color: #52657a;
  background: white;
}

.filters input:focus,
.filters select:focus {
  border-color: #398bd9;
}

.search-btn,
.reset-btn {
  border: none;
  border-radius: 7px;
  padding: 10px 17px;
  cursor: pointer;
  font-size: 12px;
}

.search-btn {
  background: #398bd9;
  color: white;
}

.reset-btn {
  background: #edf3f9;
  color: #60758c;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  border-collapse: collapse;
  width: 100%;
  min-width: 900px;
}

th {
  background: #f4f8fd;
  color: #71849a;
  text-align: left;
  font-size: 11px;
  padding: 15px 12px;
  font-weight: 600;
  white-space: nowrap;
}

td {
  padding: 15px 12px;
  border-bottom: 1px solid #edf1f6;
  font-size: 12px;
  white-space: nowrap;
}

.invoice-number {
  color: #3689d5;
  font-weight: 700;
}

.student-no {
  display: block;
  color: #9aa6b5;
  margin-top: 5px;
  font-size: 10px;
}

.amount {
  font-weight: 700;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
}

.status-badge.paid {
  background: #e5f7ed;
  color: #26945b;
}

.status-badge.unpaid {
  background: #fff2dc;
  color: #c78925;
}

.status-badge.overdue {
  background: #ffe8e8;
  color: #d64d4d;
}

.actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  border: none;
  border-radius: 5px;
  padding: 6px 8px;
  font-size: 10px;
  cursor: pointer;
}

.action-btn.view {
  background: #eaf3ff;
  color: #337fca;
}

.action-btn.paid {
  background: #e5f7ed;
  color: #26945b;
}

.action-btn.edit {
  background: #fff3df;
  color: #c78925;
}

.action-btn.delete {
  background: #ffe8e8;
  color: #d64d4d;
}

.empty-message {
  text-align: center;
  padding: 35px;
  color: #91a0b0;
}

.error-message {
  background: #fff0f0;
  color: #c74646;
  padding: 12px;
  border-radius: 7px;
  margin-bottom: 15px;
  font-size: 13px;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  color: #8998a9;
  font-size: 12px;
  gap: 12px;
}

.pagination div {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination button {
  border: 1px solid #dce6f1;
  background: white;
  padding: 8px 12px;
  border-radius: 6px;
  color: #52657a;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 1000px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .invoice-page {
    padding: 15px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .filters {
    flex-direction: column;
  }

  .filters input,
  .filters select {
    width: 100%;
  }

  .pagination {
    align-items: flex-start;
    flex-direction: column;
  }
}
 </style> 

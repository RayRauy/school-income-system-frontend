
<script setup lang="ts">
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getInvoiceById } from "@/api/invoice"
import type { InvoiceModel } from "@/model/invoice.model"

const route = useRoute()
const router = useRouter()

const invoice = ref<InvoiceModel | null>(null)
const loading = ref(false)
const errorMessage = ref("")

const fetchInvoice = async () => {
  loading.value = true
  errorMessage.value = ""

  try {
    const id = Number(route.params.id)

    if (!Number.isFinite(id) || id <= 0) {
      throw new Error("Invalid invoice ID")
    }

    const response = await getInvoiceById(id)
    invoice.value = response.data
  } catch (error) {
    console.error("Failed to fetch invoice:", error)
    errorMessage.value = "Unable to load invoice. Please try again."
  } finally {
    loading.value = false
  }
}

const formatMoney = (amount: number | null | undefined) => {
  return `$${Number(amount ?? 0).toFixed(2)}`
}

const formatDate = (date: string | null | undefined) => {
  if (!date) return "-"

  const parsedDate = new Date(`${date}T00:00:00`)

  if (Number.isNaN(parsedDate.getTime())) return date

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

const goBack = () => {
  router.push("/invoice")
}

const printInvoice = () => {
  window.print()
}

onMounted(fetchInvoice)
</script>

<template>
  <div class="invoice-detail-page">
    <!-- Screen Header -->
    <div class="page-header">
      <button class="back-button" @click="goBack">
        ← Back
      </button>

      <button
        class="print-button"
        :disabled="!invoice"
        @click="printInvoice"
      >
        <span>🖨</span>
        Print Invoice
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="message">
      Loading invoice...
    </div>

    <!-- Error -->
    <div v-else-if="errorMessage" class="message error-message">
      {{ errorMessage }}
    </div>

    <!-- Invoice -->
    <div v-else-if="invoice" class="invoice-card">
      <!-- School Header -->
      <div class="school-header">
        <img
          src="@/assets/photo/OSLC Logo (remove bg).webp"
          alt="OSLC School Logo"
          class="school-logo"
        />

        <h1>OVERSEAS LANGUAGE CENTRE</h1>
        <p class="school-subtitle">OFFICIAL PAYMENT INVOICE</p>
      </div>

      <div class="header-divider"></div>

      <!-- Invoice Information -->
      <div class="invoice-heading">
        <div>
          <h2>INVOICE</h2>
          <p class="invoice-number">
            {{ invoice.invoiceNo }}
          </p>
        </div>

        <div class="status-section">
          <span class="status-label">Payment Status</span>
          <span
            class="status-badge"
            :class="invoice.status.toLowerCase()"
          >
            {{ invoice.status }}
          </span>

          <span v-if="invoice.overdue" class="overdue-label">
            OVERDUE
          </span>
        </div>
      </div>

      <!-- Student and Date Information -->
      <div class="information-section">
        <div class="information-column">
          <h3>STUDENT INFORMATION</h3>

          <div class="info-row">
            <span>Student Name</span>
            <strong>{{ invoice.studentName }}</strong>
          </div>

          <div class="info-row">
            <span>Student ID</span>
            <strong>{{ invoice.studentNo }}</strong>
          </div>
        </div>

        <div class="information-column">
          <h3>INVOICE INFORMATION</h3>

          <div class="info-row">
            <span>Invoice Date</span>
            <strong>{{ formatDate(invoice.invoiceDate) }}</strong>
          </div>

          <div class="info-row">
            <span>Due Date</span>
            <strong>{{ formatDate(invoice.dueDate) }}</strong>
          </div>
        </div>
      </div>

      <!-- Course Details -->
      <div class="table-section">
        <h3>INVOICE DETAILS</h3>

        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Name</th>
              <th>Level</th>
              <th>Duration</th>
              <th>Tuition Fee</th>
              <th>Discount</th>
              <th class="text-right">Amount</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(detail, index) in invoice.details"
              :key="detail.id"
            >
              <td>{{ index + 1 }}</td>

              <td>{{ detail.courseName }}</td>

              <td>{{ detail.levelName }}</td>

              <td>{{ detail.durationMinutes }} min</td>

              <td>{{ formatMoney(detail.tuitionFee) }}</td>

              <td>{{ formatMoney(detail.discountAmount) }}</td>

              <td class="text-right amount-cell">
                {{ formatMoney(detail.amount) }}
              </td>
            </tr>

            <tr v-if="!invoice.details?.length">
              <td colspan="6" class="empty-row">
                No invoice details available.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Payment Summary -->
      <div class="summary-section">
        <div class="summary-row">
          <span>Subtotal</span>
          <strong>{{ formatMoney(invoice.subtotal) }}</strong>
        </div>

        <div class="summary-row">
          <span>Invoice Discount</span>
          <strong>
            - {{ formatMoney(invoice.discountAmount) }}
          </strong>
        </div>

        <div class="summary-divider"></div>

        <div class="summary-row total-row">
          <span>Total Amount</span>
          <strong>{{ formatMoney(invoice.totalAmount) }}</strong>
        </div>
      </div>

      <!-- Remark -->
      <div v-if="invoice.remark" class="remark-section">
        <h3>REMARK</h3>
        <p>{{ invoice.remark }}</p>
      </div>

      <!-- Footer -->
      <div class="invoice-footer">
        <p>Thank you for choosing Overseas Language Centre!</p>
        <p class="footer-small">
          Please keep this invoice for your records.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.invoice-detail-page {
  min-height: 100vh;
  padding: 28px;
  background: #f1f5f9;
}

/* Screen Buttons */
.page-header {
  max-width: 900px;
  margin: 0 auto 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-button,
.print-button {
  border: none;
  border-radius: 8px;
  padding: 11px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.back-button {
  background: white;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.back-button:hover {
  background: #e2e8f0;
}

.print-button {
  background: #0284c7;
  color: white;
}

.print-button:hover {
  background: #0369a1;
}

.print-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Invoice Card */
.invoice-card {
  max-width: 900px;
  min-height: 900px;
  margin: 0 auto;
  padding: 55px 60px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
  color: #1e293b;
  font-family: Arial, sans-serif;
}

/* School Header */
.school-header {
  text-align: center;
}

.school-logo {
  width: 1200px;
  height: 100px;
  object-fit: contain;
  margin-bottom: 10px;
  justify-content: center;
  align-items: center;
}

.school-header h1 {
  margin: 0;
  color: #075985;
  font-size: 23px;
  font-weight: 800;
  letter-spacing: 1px;
}


.school-subtitle {
  margin-top: 7px;
  color: #64748b;
  font-size: 12px;
  letter-spacing: 3px;
}

.header-divider {
  height: 2px;
  background: #0284c7;
  margin: 25px 0 30px;
}

/* Invoice Heading */
.invoice-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 35px;
}

.invoice-heading h2 {
  margin: 0 0 8px;
  font-size: 27px;
  color: #0f172a;
  letter-spacing: 2px;
}

.invoice-number {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.status-section {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 7px;
}

.status-label {
  color: #64748b;
  font-size: 12px;
}

.status-badge {
  padding: 7px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  background: #fef3c7;
  color: #92400e;
}

.status-badge.paid {
  background: #dcfce7;
  color: #166534;
}

.status-badge.unpaid {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.overdue-label {
  color: #dc2626;
  font-size: 11px;
  font-weight: 700;
}

/* Information */
.information-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 45px;
  margin-bottom: 35px;
}

.information-column h3,
.table-section h3,
.remark-section h3 {
  color: #075985;
  font-size: 12px;
  letter-spacing: 1px;
  margin: 0 0 17px;
}

.info-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 15px;
}

.info-row span {
  color: #64748b;
  font-size: 12px;
}

.info-row strong {
  color: #1e293b;
  font-size: 14px;
}

/* Details Table */
.table-section {
  margin-top: 25px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

thead {
  background: #e0f2fe;
}

th {
  padding: 13px 10px;
  text-align: left;
  color: #075985;
  font-weight: 700;
}

td {
  padding: 15px 10px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.text-right {
  text-align: right;
}

.amount-cell {
  font-weight: 700;
}

.empty-row {
  text-align: center;
  color: #94a3b8;
}

/* Summary */
.summary-section {
  width: 310px;
  margin: 30px 0 0 auto;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  font-size: 13px;
}

.summary-row span {
  color: #64748b;
}

.summary-row strong {
  color: #1e293b;
}

.summary-divider {
  height: 1px;
  background: #cbd5e1;
  margin: 18px 0;
}

.total-row {
  font-size: 17px;
}

.total-row span,
.total-row strong {
  color: #075985;
  font-weight: 800;
}

/* Remark */
.remark-section {
  margin-top: 40px;
  padding: 17px;
  background: #f8fafc;
  border-left: 3px solid #0284c7;
}

.remark-section p {
  margin: 0;
  color: #475569;
  font-size: 13px;
  line-height: 1.6;
}

/* Footer */
.invoice-footer {
  margin-top: 65px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
  text-align: center;
}

.invoice-footer p {
  color: #075985;
  font-size: 13px;
  font-weight: 600;
}

.footer-small {
  color: #94a3b8 !important;
  font-size: 11px !important;
  font-weight: 400 !important;
}

.message {
  max-width: 900px;
  margin: 50px auto;
  padding: 30px;
  background: white;
  border-radius: 10px;
  text-align: center;
  color: #475569;
}

.error-message {
  color: #dc2626;
}

/* PRINT */
@media print {
  @page {
    size: A4 portrait;
    margin: 12mm;
  }

  /*
   * Hide all application content first.
   * Then show only the invoice and its children.
   */
  :global(body *) {
    visibility: hidden !important;
  }

  .invoice-detail-page {
    position: static !important;
    min-height: 0 !important;
    padding: 0 !important;
    margin: 0 !important;
    background: white !important;
  }

  .page-header {
    display: none !important;
  }

  .invoice-card,
  .invoice-card * {
    visibility: visible !important;
  }

  .invoice-card {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    color: #000 !important;
  }

  .school-header,
  .invoice-heading,
  .information-section,
  .table-section,
  .summary-section,
  .remark-section,
  .invoice-footer {
    break-inside: avoid;
  }

  thead {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  .status-badge,
  .remark-section {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}
</style>

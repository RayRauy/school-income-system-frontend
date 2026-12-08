
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const notificationOpen = ref(false)

interface DashboardSummary {
  totalStudents: number
  totalTeachers: number
  totalCourses: number
  unpaidInvoices: number
  totalRevenue: number
}

interface Reminder {
  id: number
  studentName: string
  invoiceNo: string
  amount: number
  dueDate: string
  status: 'Overdue' | 'Pending'
}

// Connect these values to your backend API later.
const summary = ref<DashboardSummary>({
  totalStudents: 0,
  totalTeachers: 0,
  totalCourses: 0,
  unpaidInvoices: 0,
  totalRevenue: 0,
})

const reminders = ref<Reminder[]>([])

const menuItems = [
  // { name: 'Dashboard', icon: '▦', path: '/dashboard' },
  { name: 'Students', icon: '♙', path: '/student' },
  { name: 'Teachers', icon: '♟', path: '/teacher' },
  { name: 'Guardians', icon: '♧', path: '/guardian' },
  { name: 'Courses', icon: '▤', path: '/course' },
  { name: 'Invoices', icon: '▧', path: '/invoice' },
  { name: 'Reports', icon: '▥', path: '/report' },
  { name: 'Students', icon: '♙', path: '/student' },
  { name: 'Guardian Type', icon: '♙', path: '/guardian-type' },
  { name: 'Student Guardian', icon: '♙', path: '/student-guardian'},
  { name: 'Users', icon: '♙', path: '/user'},
  { name: 'Roles', icon: '♙', path: '/role'},
  { name: 'Invoice Details', icon: '♙', path: '/invoice-detail'},
  { name: 'Course Teacher', icon: '♙', path: '/course-teacher' },
]

const quickAccess = [
  { name: 'Add Student', icon: '♙', path: '/student/create' },
  { name: 'Add Teacher', icon: '♟', path: '/teacher/create' },
  { name: 'Create Invoice', icon: '▧', path: '/invoice/create' },
  { name: 'View Reports', icon: '▥', path: '/report' },
]

const goTo = (path: string) => {
  router.push(path)
}

const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)

const toggleNotifications = () => {
  notificationOpen.value = !notificationOpen.value
}

const closeNotifications = () => {
  notificationOpen.value = false
}

const openInvoices = () => {
  closeNotifications()
  goTo('/invoice')
}
</script>

<template>
  <div class="dashboard-layout">

    <!-- LEFT SIDEBAR -->
    
<!-- LEFT SIDEBAR -->
<aside class="sidebar">

  <!-- School picture -->
  <div class="sidebar-header">
    <img
      src="@/assets/photo/OSLC Logo (remove bg).webp"
      alt="OSLC School Logo"
      class="school-logo"
    />
  </div>

  <!-- Main menu -->
  <!-- <div class="menu-label">MAIN MENU</div> -->

  <nav class="sidebar-menu">
    <button
      v-for="item in menuItems"
      :key="item.name"
      class="menu-item"
      :class="{ active: item.name === 'Dashboard' }"
      @click="goTo(item.path)"
    >
      <span class="menu-icon">{{ item.icon }}</span>
      <span>{{ item.name }}</span>
    </button>
  </nav>

  <!-- Bottom section -->
  <div class="sidebar-bottom">

    <div class="sidebar-help">
      <div class="help-icon">?</div>
      <div>
        <strong>Need Help?</strong>
        <p>Contact your administrator</p>
      </div>
    </div>

    <button class="logout-button" @click="router.push('/login')">
      <span>⇥</span>
      Logout
    </button>

  </div>

</aside>


    <!-- MAIN CONTENT -->
    <main class="main-content">

      <!-- TOP HEADER / NAVBAR -->
      <header class="top-navbar">

        <div class="navbar-left">
          <h2>Hello Admin</h2>
          <p>Welcome back! Here's what's happening today.</p>
        </div>

        <div class="navbar-right">

          <!-- NOTIFICATION -->
          <div class="notification-wrapper">

            <button
              class="notification-button"
              @click="toggleNotifications"
            >
              <span class="bell-icon">♧</span>

              <span
                v-if="reminders.length > 0"
                class="notification-badge"
              >
                {{ reminders.length }}
              </span>
            </button>

            <!-- NOTIFICATION DROPDOWN -->
            <div
              v-if="notificationOpen"
              class="notification-dropdown"
            >
              <div class="notification-header">
                <div>
                  <h3>Notifications</h3>
                  <p>Payment reminders</p>
                </div>

                <button
                  class="close-button"
                  @click="closeNotifications"
                >
                  ×
                </button>
              </div>

              <div
                v-if="reminders.length === 0"
                class="no-notifications"
              >
                <span>♧</span>
                <p>No new payment reminders</p>
              </div>

              <div v-else class="notification-list">
                <div
                  v-for="reminder in reminders"
                  :key="reminder.id"
                  class="notification-item"
                  @click="openInvoices"
                >
                  <div class="reminder-icon">▧</div>

                  <div class="reminder-content">
                    <strong>{{ reminder.studentName }}</strong>
                    <p>
                      Invoice {{ reminder.invoiceNo }} -
                      {{ formatMoney(reminder.amount) }}
                    </p>
                    <small>Due: {{ reminder.dueDate }}</small>
                  </div>

                  <span
                    class="reminder-status"
                    :class="reminder.status.toLowerCase()"
                  >
                    {{ reminder.status }}
                  </span>
                </div>
              </div>

              <button
                class="notification-footer"
                @click="openInvoices"
              >
                View All Invoices →
              </button>
            </div>

          </div>

          <!-- ADMIN PROFILE -->
          <div class="profile-section">
            <div class="profile-avatar">A</div>
            <div class="profile-info">
              <strong>Administrator</strong>
              <span>Super Admin</span>
            </div>
          </div>

        </div>
      </header>

      <!-- DASHBOARD BODY -->
      <div class="dashboard-body">

        <!-- SUMMARY CARDS -->
        <section class="stats-grid">

          <div class="stat-card">
            <div class="stat-top">
              <div class="stat-icon student-icon">♙</div>
              <span class="stat-arrow">↗</span>
            </div>
            <p>Total Students</p>
            <h2>{{ summary.totalStudents.toLocaleString() }}</h2>
            <span class="stat-description">Registered students</span>
          </div>

          <div class="stat-card">
            <div class="stat-top">
              <div class="stat-icon teacher-icon">♟</div>
              <span class="stat-arrow">↗</span>
            </div>
            <p>Total Teachers</p>
            <h2>{{ summary.totalTeachers.toLocaleString() }}</h2>
            <span class="stat-description">Registered teachers</span>
          </div>

          <div class="stat-card">
            <div class="stat-top">
              <div class="stat-icon course-icon">▤</div>
              <span class="stat-arrow">↗</span>
            </div>
            <p>Total Courses</p>
            <h2>{{ summary.totalCourses.toLocaleString() }}</h2>
            <span class="stat-description">Available courses</span>
          </div>

          <div class="stat-card">
            <div class="stat-top">
              <div class="stat-icon invoice-icon">▧</div>
              <span class="stat-arrow">↗</span>
            </div>
            <p>Unpaid Invoices</p>
            <h2>{{ summary.unpaidInvoices.toLocaleString() }}</h2>
            <span class="stat-description">Awaiting payment</span>
          </div>

        </section>

        <!-- INCOME AND QUICK ACCESS -->
        <section class="content-grid">

          <!-- INCOME OVERVIEW -->
          <div class="content-card income-card">

            <div class="card-header">
              <div>
                <h3>Income Overview</h3>
                <p>Overview of collected school income</p>
              </div>

              <span class="income-icon">＄</span>
            </div>

            <div class="income-total">
              {{ formatMoney(summary.totalRevenue) }}
            </div>

            <span class="income-label">Total Collected Revenue</span>

            <div class="chart-placeholder">
              <div class="chart-bars">
                <div
                  v-for="(height, index) in [35, 50, 42, 65, 55, 80, 60, 90, 70, 85, 65, 95]"
                  :key="index"
                  class="chart-bar"
                  :style="{ height: `${height}%` }"
                ></div>
              </div>

              <div class="chart-months">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
                <span>Aug</span>
                <span>Sep</span>
                <span>Oct</span>
                <span>Nov</span>
                <span>Dec</span>
              </div>
            </div>

            <p class="chart-note">
              Connect monthly revenue data to display actual income.
            </p>

          </div>

          <!-- QUICK ACCESS -->
          <div class="content-card quick-card">

            <div class="card-header">
              <div>
                <h3>Quick Access</h3>
                <p>Frequently used functions</p>
              </div>
            </div>

            <div class="quick-list">
              <button
                v-for="item in quickAccess"
                :key="item.name"
                class="quick-item"
                @click="goTo(item.path)"
              >
                <span class="quick-icon">{{ item.icon }}</span>
                <span>{{ item.name }}</span>
                <span class="quick-arrow">›</span>
              </button>
            </div>

          </div>

        </section>

        <!-- RECENT ACTIVITY -->
        <section class="content-card activity-card">

          <div class="card-header">
            <div>
              <h3>Recent Payment Reminders</h3>
              <p>Overview of outstanding student invoices</p>
            </div>

            <button class="view-all-button" @click="goTo('/invoice')">
              View All →
            </button>
          </div>

          <div v-if="reminders.length === 0" class="empty-state">
            <div class="empty-icon">▧</div>
            <h4>No payment reminders</h4>
            <p>There are currently no reminders to display.</p>
          </div>

          <div v-else class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Invoice No.</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="item in reminders"
                  :key="item.id"
                >
                  <td>{{ item.studentName }}</td>
                  <td>{{ item.invoiceNo }}</td>
                  <td>{{ formatMoney(item.amount) }}</td>
                  <td>{{ item.dueDate }}</td>
                  <td>
                    <span
                      class="status-badge"
                      :class="item.status.toLowerCase()"
                    >
                      {{ item.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        </section>

      </div>
    </main>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.dashboard-layout {
  display: flex;
  min-height: 100vh;
  background: #f4f7fb;
  color: #34465a;
  font-family: Arial, sans-serif;
}

/* SIDEBAR */
.sidebar {
  width: 250px;
  min-width: 250px;
  min-height: 100vh;
  background: #8fdaf8;
  border-right: 1px solid #e8edf3;
  display: flex;
  flex-direction: column;
  padding: 20px 16px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 8px 35px;
}

.logo-icon {
  width: 43px;
  height: 43px;
  background: #247bb8;
  color: white;
  display: grid;
  place-items: center;
  border-radius: 11px;
  font-size: 24px;
  font-weight: bold;
}

.logo-text h2 {
  margin: 0;
  font-size: 17px;
  color: #24577e;
  letter-spacing: 1px;
}

.logo-text span {
  display: block;
  color: #91a0b0;
  font-size: 10px;
  margin-top: 4px;
}

.menu-label {
  color: #031d3a;
  font-size: 11px;
  font-weight: bold;
  letter-spacing: 1px;
  padding: 0 12px;
  margin-bottom: 13px;
}

.sidebar-menu {
  display: flex;
  flex-direction: column;
  gap: 0px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 5px 0 2px 17px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: #04214d;
  font-size: 17px;
  text-align: left;
  cursor: pointer;
  transition: 0.2s;
}



.menu-item:hover {
  background: #95bee7;
  color: #247bb8;
  
}

.menu-item.active {
  background: #eaf4fc;
  color: #247bb8;
  font-weight: 700;
}

.menu-icon {
  width: 21px;
  font-size: 25px;
  text-align: center;
}

.sidebar-bottom {
  margin-top: auto;
}

.sidebar-help {
  display: flex;
  gap: 10px;
  padding: 13px 9px;
  background: #f4f8fc;
  border-radius: 9px;
  margin-bottom: 15px;
}

.help-icon {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #dcecf9;
  color: #247bb8;
  display: grid;
  place-items: center;
  font-weight: bold;
}

.sidebar-help strong {
  font-size: 12px;
  color: #46647f;
}

.sidebar-help p {
  font-size: 10px;
  color: #91a0b0;
  margin: 4px 0 0;
}

.logout-button {
  width: 100%;
  border: none;
  background: transparent;
  color: #d16b6b;
  padding: 12px;
  display: flex;
  gap: 12px;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
}

/* MAIN CONTENT */
.main-content {
  flex: 1;
  min-width: 0;
}

/* TOP NAVBAR */
.top-navbar {
  height: 85px;
  background: #ffffff;
  border-bottom: 1px solid #e8edf3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
}

.navbar-left h2 {
  font-size: 21px;
  color: #284c6c;
  margin: 0 0 6px;
}

.navbar-left p {
  color: #96a3b1;
  font-size: 12px;
  margin: 0;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 25px;
}

.notification-wrapper {
  position: relative;
}

.notification-button {
  width: 42px;
  height: 42px;
  background: #f3f7fb;
  border: 1px solid #e9eff5;
  border-radius: 50%;
  cursor: pointer;
  position: relative;
  font-size: 22px;
  color: #52718d;
}

.notification-button:hover {
  background: #eaf4fc;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 20px;
  background: #e85c5c;
  color: white;
  font-size: 10px;
  display: grid;
  place-items: center;
}

.profile-section {
  display: flex;
  align-items: center;
  gap: 11px;
}

.profile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #dcecf9;
  color: #247bb8;
  display: grid;
  place-items: center;
  font-weight: bold;
  font-size: 17px;
}

.profile-info strong {
  display: block;
  color: #0f23d1;
  font-size: 16px;
}

.profile-info span {
  display: block;
  color: #0f1720;
  font-size: 15px;
  margin-top: 2px;
}

/* NOTIFICATION DROPDOWN */
.notification-dropdown {
  position: absolute;
  top: 55px;
  right: 0;
  width: 340px;
  background: white;
  border: 1px solid #e7edf3;
  border-radius: 12px;
  box-shadow: 0 10px 35px rgba(40, 70, 100, 0.14);
  z-index: 100;
  overflow: hidden;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 17px;
  border-bottom: 1px solid #edf1f5;
}

.notification-header h3 {
  font-size: 15px;
  color: #34546f;
  margin: 0 0 5px;
}

.notification-header p {
  font-size: 11px;
  color: #9aa8b7;
  margin: 0;
}

.close-button {
  background: transparent;
  border: none;
  color: #91a0b0;
  font-size: 23px;
  cursor: pointer;
}

.no-notifications {
  text-align: center;
  padding: 30px 10px;
  color: #9aa8b7;
}

.no-notifications span {
  font-size: 30px;
}

.no-notifications p {
  font-size: 12px;
}

.notification-item {
  display: flex;
  gap: 10px;
  padding: 14px;
  border-bottom: 1px solid #edf1f5;
  cursor: pointer;
}

.notification-item:hover {
  background: #f7faff;
}

.reminder-icon {
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: #fff0e8;
  color: #d18b55;
  font-size: 18px;
}

.reminder-content {
  min-width: 0;
  flex: 1;
}

.reminder-content strong {
  display: block;
  font-size: 12px;
  color: #405b75;
}

.reminder-content p {
  font-size: 10px;
  color: #7d8da0;
  margin: 5px 0;
}

.reminder-content small {
  font-size: 10px;
  color: #a1adba;
}

.reminder-status {
  font-size: 9px;
  height: fit-content;
  padding: 4px 6px;
  border-radius: 10px;
}

.reminder-status.overdue {
  background: #fff0f0;
  color: #d34b4b;
}

.reminder-status.pending {
  background: #fff6e6;
  color: #b27b22;
}

.notification-footer {
  width: 100%;
  padding: 13px;
  border: none;
  background: white;
  color: #287bb7;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.notification-footer:hover {
  background: #f4f8fc;
}

/* DASHBOARD BODY */
.dashboard-body {
  padding: 28px 32px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 23px;
}

.stat-card {
  background: white;
  padding: 21px;
  border-radius: 11px;
  border: 1px solid #e9eef4;
  box-shadow: 0 3px 10px rgba(40, 70, 100, 0.03);
}

.stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-icon {
  width: 43px;
  height: 43px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 29px;
}

.student-icon {
  background: #e8f1ff;
  color: #4c86c6;
}

.teacher-icon {
  background: #e8f8f0;
  color: #42a77c;
}

.course-icon {
  background: #fff4e5;
  color: #d29b48;
}

.invoice-icon {
  background: #ffecec;
  color: #d46c6c;
}

.stat-arrow {
  color: #a2b2c1;
}

.stat-card p {
  color: #0b0d0f;
  font-size: 16px;
  margin: 18px 0 7px;
}

.stat-card h2 {
  font-size: 29px;
  color: #304f6c;
  margin: 0;
}

.stat-description {
  display: block;
  color: #12151a;
  font-size: 15px;
  margin-top: 8px;
}

/* CONTENT CARDS */
.content-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 20px;
  margin-bottom: 22px;
}

.content-card {
  background: white;
  padding: 22px;
  border-radius: 11px;
  border: 1px solid #e9eef4;
  box-shadow: 0 3px 10px rgba(40, 70, 100, 0.03);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.card-header h3 {
  color: #365570;
  font-size: 20px;
  margin: 0 0 6px;
}

.card-header p {
  color: #044080;
  font-size: 15px;
  margin: 0;
}

.income-icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  background: #eaf4fc;
  color: #287bb7;
  border-radius: 9px;
  font-size: 21px;
}

.income-total {
  color: #287bb7;
  font-size: 29px;
  font-weight: bold;
  margin-top: 25px;
}

.income-label {
  color: #9aa8b7;
  font-size: 11px;
}

.chart-placeholder {
  height: 155px;
  margin-top: 20px;
  border-bottom: 1px solid #e8eef5;
}

.chart-bars {
  height: 125px;
  display: flex;
  align-items: end;
  justify-content: space-around;
  gap: 9px;
}

.chart-bar {
  width: 100%;
  max-width: 27px;
  background: #8ec2e8;
  border-radius: 4px 4px 0 0;
}

.chart-bar:hover {
  background: #287bb7;
}

.chart-months {
  display: flex;
  justify-content: space-around;
  color: #9aa8b7;
  font-size: 9px;
  margin-top: 9px;
}

.chart-note {
  color: #a0acb9;
  font-size: 10px;
  margin-top: 12px;
}

/* QUICK ACCESS */
.quick-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 20px;
}

.quick-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #edf1f5;
  border-radius: 8px;
  background: #dae3ec;
  color: #150a3a;
  font-size: 17px;
  text-align: left;
  cursor: pointer;
  transition: 0.2s;
}

.quick-item:hover {
  background: #edf6ff;
  border-color: #c9e2f7;
}

.quick-icon {
  color: #287bb7;
  font-size: 23px;
}

.quick-arrow {
  margin-left: auto;
  font-size: 17px;
  color: #9aa8b7;
}

/* RECENT ACTIVITY */
.activity-card {
  margin-bottom: 25px;
}

.view-all-button {
  background: transparent;
  border: none;
  color: #287bb7;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

.empty-state {
  text-align: center;
  padding: 35px 10px 20px;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #f0f6fc;
  color: #7da9cf;
  font-size: 23px;
}

.empty-state h4 {
  font-size: 13px;
  color: #60768c;
  margin: 0 0 7px;
}

.empty-state p {
  font-size: 11px;
  color: #a0acb9;
  margin: 0;
}

.table-container {
  overflow-x: auto;
  margin-top: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

th {
  padding: 13px;
  text-align: left;
  background: #f5f9fd;
  color: #8292a5;
  font-size: 11px;
}

td {
  padding: 14px 13px;
  border-bottom: 1px solid #edf1f5;
  color: #53677e;
  font-size: 12px;
}

.status-badge {
  padding: 5px 9px;
  border-radius: 15px;
  font-size: 10px;
}

.status-badge.overdue {
  color: #d34b4b;
  background: #fff0f0;
}

.status-badge.pending {
  color: #b27b22;
  background: #fff7e7;
}

/* RESPONSIVE */
@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .sidebar {
  width: 250px;
  min-width: 250px;
  min-height: 100vh;
  background: #87CEEB !important;
  border-right: 1px solid #75BFE3;
  display: flex;
  flex-direction: column;
  padding: 25px 17px;
}

  .logo-section {
    justify-content: center;
    padding: 5px 0 30px;
  }

  .logo-text,
  .menu-label,
  .menu-item span:not(.menu-icon),
  .sidebar-help,
  .logout-button {
    display: none;
  }

  .menu-item {
    justify-content: center;
    padding: 13px 5px;
  }

  .menu-icon {
    font-size: 21px;
  }

  .top-navbar {
    padding: 0 15px;
  }

  .navbar-left p,
  .profile-info {
    display: none;
  }

  .navbar-right {
    gap: 12px;
  }



  .dashboard-body {
    padding: 18px 14px;
  }

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 14px;
  }

  .stat-card h2 {
    font-size: 21px;
  }

  .notification-dropdown {
    width: min(320px, calc(100vw - 100px));
  }

  /* SCHOOL PICTURE */
.sidebar-header {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 5px 0 20px;
  margin-bottom: 35px;
}

.school-logo {
  width: 190px;
  height: 110px;
  object-fit: contain;
}
}

@media (max-width: 400px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>

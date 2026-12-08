<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

interface DashboardSummary {
  totalStudents: number;
  totalTeachers: number;
  totalCourses: number;
  unpaidInvoices: number;
  totalRevenue: number;
}

interface Reminder {
  id: number;
  studentName: string;
  invoiceNo: string;
  amount: number;
  dueDate: string;
  status: "Overdue" | "Pending";
}

// Connect these values to your backend API later.
const summary = ref<DashboardSummary>({
  totalStudents: 0,
  totalTeachers: 0,
  totalCourses: 0,
  unpaidInvoices: 0,
  totalRevenue: 0,
});

const reminders = ref<Reminder[]>([]);

const quickAccess = [
  { name: "Add Student", icon: "♙", path: "/student/create" },
  { name: "Add Teacher", icon: "♟", path: "/teacher/create" },
  { name: "Create Invoice", icon: "▧", path: "/invoice/create" },
  { name: "View Reports", icon: "▥", path: "/report" },
];

const goTo = (path: string) => {
  router.push(path);
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
</script>

<template>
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

        <p class="chart-note">Connect monthly revenue data to display actual income.</p>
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

        <button class="view-all-button" @click="goTo('/invoice')">View All →</button>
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
            <tr v-for="item in reminders" :key="item.id">
              <td>{{ item.studentName }}</td>
              <td>{{ item.invoiceNo }}</td>
              <td>{{ formatMoney(item.amount) }}</td>
              <td>{{ item.dueDate }}</td>
              <td>
                <span class="status-badge" :class="item.status.toLowerCase()">
                  {{ item.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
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

/* MAIN CONTENT */
.main-content {
  flex: 1;
  min-width: 0;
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
    background: #87ceeb !important;
    border-right: 1px solid #75bfe3;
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

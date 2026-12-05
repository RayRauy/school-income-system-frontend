
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useI18n } from "vue-i18n";

const { t, locale } = useI18n();

function changeLanguage(language: "en" | "km" | "zh") {
  locale.value = language;
  localStorage.setItem("language", language);
}
const router = useRouter()
const activeMenu = ref('Dashboard')


const menuItems = [
  { name: "Dashboard", icon: "▦", path: "/dashboard" },
  { name: "Students", icon: "♙", path: "/students" },
  { name: "Invoices", icon: "▤", path: "/invoices" },
  { name: "Payments", icon: "＄", path: "/payments" },
  { name: "Guardians", icon: "♧", path: "/guardians" },
  { name: "Guardian Type", icon: "♧", path: "/guardian-type" },
  { name: "Reports", icon: "▥", path: "/reports" },
  { name: "Users", icon: "♙", path: "/users" },
  { name: "Roles", icon: "⚙", path: "/roles" },
];


const payments = ref([
  { id: 'INV-2026-001', student: 'Sok Dara', initials: 'SD', course: 'English Level 1', date: 'Oct 19, 2026', amount: 120, status: 'Paid' },
  { id: 'INV-2026-002', student: 'Chan Sreymom', initials: 'CS', course: 'English Level 2', date: 'Oct 19, 2026', amount: 150, status: 'Pending' },
  { id: 'INV-2026-003', student: 'Kim Vicheka', initials: 'KV', course: 'Chinese Level 1', date: 'Oct 18, 2026', amount: 100, status: 'Paid' },
  { id: 'INV-2026-004', student: 'Lim Sophea', initials: 'LS', course: 'English Level 3', date: 'Oct 18, 2026', amount: 130, status: 'Overdue' },
  { id: 'INV-2026-005', student: 'Meas Ratha', initials: 'MR', course: 'Computer Basic', date: 'Oct 17, 2026', amount: 90, status: 'Paid' },
])

const searchTerm = ref('')
const selectedStatus = ref('All')

const filteredPayments = computed(() => {
  return payments.value.filter((payment) => {
    const matchesSearch =
      payment.student.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchTerm.value.toLowerCase())

    const matchesStatus =
      selectedStatus.value === 'All' ||
      payment.status === selectedStatus.value

    return matchesSearch && matchesStatus
  })
})

const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)


function navigateTo(item: { name: string; path: string }) {
  activeMenu.value = item.name;
  router.push(item.path);
}


function logout() {
  router.push('/login')
}
</script>

<template>
  <div class="dashboard-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">O</div>
        <div class="brand-text">
          <h2>Ocean Center</h2>
          <span>Management System</span>
        </div>
      </div>

      <div class="menu-label">MAIN MENU</div>

      <nav class="navigation">
        <button
          v-for="item in menuItems"
          :key="item.name"
          class="nav-item"
          :class="{ active: activeMenu === item.name }"
          @click="navigateTo(item)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span>{{ item.name }}</span>
          <span v-if="item.name === 'Invoices'" class="nav-arrow">›</span>
        </button>
      </nav>

      <div class="sidebar-bottom">
        <div class="help-card">
          <div class="help-icon">?</div>
          <h4>Need help?</h4>
          <p>Contact your system administrator for support.</p>
        </div>

        <button class="nav-item settings-button" @click="logout">
          <span class="nav-icon">↪</span>
          <span>Log out</span>
        </button>

        <div class="profile">
          <div class="avatar admin-avatar">A</div>
          <div class="profile-info">
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
          <span class="profile-more">•••</span>
        </div>
      </div>
    </aside>

    <!-- Main content -->
    <main class="main-content">
      <header class="topbar">
        <div class="breadcrumb">
          <span>{{ t("breadcrumb.pages") }}</span>
          <span>/</span>
          <strong>{{ t("menu.dashboard") }}</strong>
        </div>

        
<div class="topbar-right">
  <div class="current-date">📅 October 19, 2026</div>

  <!-- Language selector -->
  <select
    class="language-selector"
    :value="locale"
    aria-label="Select language"
    @change="changeLanguage(($event.target as HTMLSelectElement).value as 'en' | 'km' | 'zh')"
  >
    <option value="en">🇬🇧 English</option>
    <option value="km">🇰🇭 ភាសាខ្មែរ</option>
    <option value="zh">🇨🇳 中文</option>
  </select>

  <button class="notification-button" aria-label="Notifications">
    ♧
    <span class="notification-dot"></span>
  </button>

  <div class="avatar top-avatar">A</div>
</div>

      </header>

      <section class="page-content">
        <div class="welcome-row">
          <div>
            <p class="eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p class="welcome-text">
              Welcome back! Here's what's happening at your school today.
            </p>
          </div>

          <button class="primary-button" @click="router.push('/invoices')">
            <span>＋</span> Create Invoice
          </button>
        </div>

        <!-- Statistics -->
        <div class="stats-grid">
          <article class="stat-card">
            <div class="stat-top">
              <div class="stat-icon teal-icon">♙</div>
              <span class="trend positive">↗ 8.2%</span>
            </div>
            <p class="stat-label">Total Students</p>
            <h2>1,248</h2>
            <p class="stat-foot">Compared with last month</p>
            <div class="mini-line teal-line">
              <span v-for="height in [30, 45, 35, 60, 44, 75, 57, 90]" :key="height" :style="{ height: `${height}%` }"></span>
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <div class="stat-icon blue-icon">▤</div>
              <span class="trend positive">↗ 5.4%</span>
            </div>
            <p class="stat-label">Total Invoices</p>
            <h2>356</h2>
            <p class="stat-foot">Invoices created this month</p>
            <div class="mini-line blue-line">
              <span v-for="height in [40, 55, 35, 70, 50, 65, 80, 72]" :key="height" :style="{ height: `${height}%` }"></span>
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <div class="stat-icon green-icon">$</div>
              <span class="trend positive">↗ 12.6%</span>
            </div>
            <p class="stat-label">Total Revenue</p>
            <h2>$24,680</h2>
            <p class="stat-foot">Collected this month</p>
            <div class="mini-line green-line">
              <span v-for="height in [25, 40, 36, 55, 48, 70, 65, 95]" :key="height" :style="{ height: `${height}%` }"></span>
            </div>
          </article>

          <article class="stat-card">
            <div class="stat-top">
              <div class="stat-icon orange-icon">◷</div>
              <span class="trend warning">Needs attention</span>
            </div>
            <p class="stat-label">Pending Payments</p>
            <h2>$3,240</h2>
            <p class="stat-foot">Outstanding payment balance</p>
            <div class="mini-line orange-line">
              <span v-for="height in [75, 60, 80, 45, 65, 40, 55, 35]" :key="height" :style="{ height: `${height}%` }"></span>
            </div>
          </article>
        </div>

        <!-- Chart and collection summary -->
        <div class="middle-grid">
          <section class="panel revenue-panel">
            <div class="panel-heading">
              <div>
                <h3>Revenue Overview</h3>
                <p>Monthly payment collection</p>
              </div>
              <select class="period-select" aria-label="Revenue period" disabled>
                <option>Last 6 months</option>
              </select>
            </div>

            <div class="chart-summary">
              <h2>$24,680</h2>
              <span class="trend positive">↗ 12.6%</span>
              <span class="chart-summary-label">vs. previous period</span>
            </div>

            <div class="chart">
              <div class="y-axis">
                <span>$30k</span>
                <span>$20k</span>
                <span>$10k</span>
                <span>$0</span>
              </div>

              <div class="chart-body">
                <div class="grid-line line-one"></div>
                <div class="grid-line line-two"></div>
                <div class="grid-line line-three"></div>
                <div class="grid-line line-four"></div>

                <div class="bar-group" v-for="month in [
                  { name: 'May', value: 42, previous: 30 },
                  { name: 'Jun', value: 55, previous: 40 },
                  { name: 'Jul', value: 48, previous: 35 },
                  { name: 'Aug', value: 68, previous: 50 },
                  { name: 'Sep', value: 60, previous: 46 },
                  { name: 'Oct', value: 86, previous: 58 }
                ]" :key="month.name">
                  <div class="bars">
                    <div class="bar previous-bar" :style="{ height: `${month.previous}%` }"></div>
                    <div class="bar current-bar" :style="{ height: `${month.value}%` }"></div>
                  </div>
                  <span class="month-label">{{ month.name }}</span>
                </div>
              </div>
            </div>

            <div class="chart-legend">
              <span><i class="legend-dot current-dot"></i>This period</span>
              <span><i class="legend-dot previous-dot"></i>Previous period</span>
            </div>
          </section>

          <section class="panel collection-panel">
            <div class="panel-heading">
              <div>
                <h3>Payment Summary</h3>
                <p>Invoice collection status</p>
              </div>
              <span class="more-button">•••</span>
            </div>

            <div class="donut-wrap">
              <div class="donut">
                <div class="donut-center">
                  <strong>356</strong>
                  <span>Invoices</span>
                </div>
              </div>
            </div>

            <div class="status-list">
              <div class="status-row">
                <span class="status-name"><i class="status-dot paid-dot"></i>Paid</span>
                <strong>248</strong>
                <span class="status-percent">69.7%</span>
              </div>
              <div class="status-row">
                <span class="status-name"><i class="status-dot pending-dot"></i>Pending</span>
                <strong>78</strong>
                <span class="status-percent">21.9%</span>
              </div>
              <div class="status-row">
                <span class="status-name"><i class="status-dot overdue-dot"></i>Overdue</span>
                <strong>30</strong>
                <span class="status-percent">8.4%</span>
              </div>
            </div>
          </section>
        </div>

        <!-- Transactions -->
        <section class="panel transactions-panel">
          <div class="panel-heading transaction-heading">
            <div>
              <h3>Recent Payments</h3>
              <p>Track the latest student payment records</p>
            </div>

            <button class="text-button" @click="router.push('/invoices')">
              View all <span>→</span>
            </button>
          </div>

          <div class="table-toolbar">
            <div class="search-box">
              <span>⌕</span>
              <input
                v-model="searchTerm"
                placeholder="Search student or invoice..."
                aria-label="Search payments"
              />
            </div>

            <select v-model="selectedStatus" class="filter-select" aria-label="Filter by payment status">
              <option>All</option>
              <option>Paid</option>
              <option>Pending</option>
              <option>Overdue</option>
            </select>
          </div>

          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>INVOICE ID</th>
                  <th>STUDENT</th>
                  <th>COURSE</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="payment in filteredPayments" :key="payment.id">
                  <td class="invoice-id">{{ payment.id }}</td>
                  <td>
                    <div class="student-cell">
                      <div class="avatar student-avatar">{{ payment.initials }}</div>
                      <strong>{{ payment.student }}</strong>
                    </div>
                  </td>
                  <td class="muted-cell">{{ payment.course }}</td>
                  <td class="muted-cell">{{ payment.date }}</td>
                  <td class="amount-cell">{{ formatMoney(payment.amount) }}</td>
                  <td>
                    <span class="status-badge" :class="payment.status.toLowerCase()">
                      <i></i>{{ payment.status }}
                    </span>
                  </td>
                </tr>

                <tr v-if="filteredPayments.length === 0">
                  <td colspan="6" class="empty-state">
                    No payment records match your search.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            Showing {{ filteredPayments.length }} of {{ payments.length }} sample records
            <span>Sample data · Not connected to the API</span>
          </div>
        </section>

        <footer class="page-footer">
          <span>© 2026 Ocean Center. All rights reserved.</span>
          <span>School Income Management System</span>
        </footer>
      </section>
    </main>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.dashboard-layout {
  --teal: #0d9488;
  --teal-dark: #087f75;
  --text: #020303;
  --muted: #010101;
  --border: #e9eef2;
  display: flex;
  min-height: 100vh;
  background: #f7f9fb;
  color: var(--text);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 20px;
}

button,
input,
select {
  font: inherit;
}

button {
  cursor: pointer;
}

/* Sidebar */
.sidebar {
  width: 248px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid var(--border);
  padding: 26px 17px 16px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 5px;
  margin-bottom: 42px;
}

.brand-logo {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  border-radius: 13px;
  background: var(--teal);
  color: white;
  font-size: 25px;
  font-weight: 800;
  box-shadow: 0 5px 13px #0d948829;
}

.brand-text h2 {
  font-size: 15px;
  margin: 0 0 5px;
  letter-spacing: -0.4px;
}

.brand-text span {
  color: var(--muted);
  font-size: 10px;
}

.menu-label,
.eyebrow {
  font-size: 20px;
  font-weight: 750;
  letter-spacing: 1.3px;
  color: #9ba6b3;
}

.menu-label {
  padding: 0 12px;
  margin-bottom: 13px;
}

.navigation {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  min-height: 44px;
  padding: 0 13px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #728092;
  text-align: left;
  transition: background 0.2s, color 0.2s;
}

.nav-item:hover {
  background: #f2f8f8;
  color: var(--teal);
}

.nav-item.active {
  background: #e8f7f5;
  color: var(--teal-dark);
  font-weight: 650;
}

.nav-icon {
  display: inline-grid;
  place-items: center;
  width: 19px;
  font-size: 20px;
}

.nav-arrow {
  margin-left: auto;
  font-size: 20px;
}

.sidebar-bottom {
  margin-top: auto;
}

.help-card {
  padding: 18px 15px;
  margin: 35px 0 18px;
  border: 1px solid #e1efee;
  background: #f5fbfa;
  border-radius: 12px;
}

.help-icon {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 8px;
  background: #d9f2ed;
  color: var(--teal-dark);
  font-weight: 800;
}

.help-card h4 {
  margin: 12px 0 6px;
  font-size: 12px;
}

.help-card p {
  margin: 0;
  color: #81909d;
  font-size: 11px;
  line-height: 1.7;
}

.settings-button {
  margin-bottom: 15px;
}

.profile {
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid var(--border);
  padding: 18px 2px 0;
}

.avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 50%;
  font-weight: 700;
}

.admin-avatar,
.top-avatar {
  width: 36px;
  height: 36px;
  background: #dff3ef;
  color: #087f75;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.profile-info strong {
  font-size: 11px;
}

.profile-info span {
  color: var(--muted);
  font-size: 10px;
}

.profile-more {
  margin-left: auto;
  color: #8c9aaa;
}

/* Main area */
.main-content {
  flex: 1;
  min-width: 0;
}

.topbar {
  height: 73px;
  background: white;
  border-bottom: 1px solid var(--border);
  padding: 0 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.breadcrumb,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 13px;
}

.breadcrumb {
  color: #94a0ad;
  font-size: 12px;
}

.breadcrumb strong {
  color: #354657;
  font-weight: 650;
}

.topbar-right {
  gap: 20px;
}

.current-date {
  color: #647487;
  font-size: 11px;
}

.notification-button {
  position: relative;
  border: 0;
  background: transparent;
  font-size: 21px;
  color: #647487;
}

.notification-dot {
  position: absolute;
  width: 7px;
  height: 7px;
  background: #ef746e;
  border: 1px solid white;
  border-radius: 50%;
  top: 2px;
  right: 1px;
}

.page-content {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 30px 34px 18px;
}

.welcome-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 26px;
}

.eyebrow {
  color: var(--teal);
  margin: 0 0 8px;
}

.welcome-row h1 {
  margin: 0;
  font-size: clamp(24px, 2.2vw, 30px);
  letter-spacing: -1px;
  font-weight: 750;
}

.welcome-text {
  color: #8a98a7;
  font-size: 12px;
  margin: 9px 0 0;
}

.primary-button {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 17px;
  background: var(--teal);
  border: 1px solid var(--teal);
  border-radius: 8px;
  color: white;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
  box-shadow: 0 4px 9px #0d94881c;
}

.primary-button:hover {
  background: var(--teal-dark);
}

.primary-button span {
  font-size: 19px;
  line-height: 12px;
}

/* Summary cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 22px;
}

.stat-card,
.panel {
  background: white;
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 2px 5px #233c5005;
}

.stat-card {
  min-width: 0;
  position: relative;
  overflow: hidden;
  padding: 19px 19px 20px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 7px;
  margin-bottom: 18px;
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  border-radius: 10px;
  font-size: 21px;
  font-weight: 650;
}

.teal-icon {
  background: #e4f6f2;
  color: #119a8a;
}

.blue-icon {
  background: #eaf0ff;
  color: #6085e8;
}

.green-icon {
  background: #e5f8ed;
  color: #29a56b;
}

.orange-icon {
  background: #fff3e3;
  color: #ed9b37;
}

.trend {
  font-size: 10px;
  font-weight: 650;
  white-space: nowrap;
}

.positive {
  color: #1ba678;
}

.warning {
  color: #d99a37;
  font-size: 9px;
}

.stat-label {
  color: #8492a2;
  margin: 0 0 9px;
  font-size: 11px;
}

.stat-card h2 {
  font-size: clamp(21px, 1.8vw, 27px);
  letter-spacing: -0.8px;
  margin: 0 0 8px;
}

.stat-foot {
  color: #a0aab5;
  font-size: 10px;
  margin: 0;
}

.mini-line {
  position: absolute;
  right: 15px;
  bottom: 20px;
  height: 34px;
  width: 74px;
  display: flex;
  align-items: end;
  gap: 4px;
  opacity: 0.7;
}

.mini-line span {
  flex: 1;
  min-width: 3px;
  border-radius: 3px 3px 0 0;
}

.teal-line span {
  background: #8bd8ca;
}

.blue-line span {
  background: #a8bdf7;
}

.green-line span {
  background: #8eddb1;
}

.orange-line span {
  background: #f4ca8a;
}

/* Revenue and payment summary */
.middle-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.8fr) minmax(250px, 1fr);
  gap: 20px;
  margin-bottom: 22px;
}

.panel {
  padding: 23px;
  min-width: 0;
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.panel-heading h3 {
  margin: 0 0 7px;
  font-size: 14px;
  font-weight: 700;
}

.panel-heading p {
  margin: 0;
  font-size: 11px;
  color: #9aa5b1;
}

.period-select,
.filter-select {
  padding: 9px 10px;
  background: white;
  border: 1px solid #e5eaef;
  border-radius: 7px;
  color: #69798a;
  font-size: 10px;
}

.chart-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 23px;
  flex-wrap: wrap;
}

.chart-summary h2 {
  margin: 0;
  font-size: 25px;
  letter-spacing: -0.8px;
}

.chart-summary-label {
  color: #a0aab5;
  font-size: 10px;
}

.chart {
  display: flex;
  gap: 13px;
  height: 183px;
  margin-top: 19px;
}

.y-axis {
  width: 32px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-bottom: 22px;
  color: #a3adb8;
  font-size: 9px;
}

.chart-body {
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  justify-content: space-around;
  align-items: stretch;
  padding: 0 4px;
}

.grid-line {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px dashed #e9eef2;
}

.line-one {
  top: 0;
}

.line-two {
  top: 33%;
}

.line-three {
  top: 66%;
}

.line-four {
  bottom: 22px;
}

.bar-group {
  z-index: 1;
  flex: 1;
  max-width: 60px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.bars {
  display: flex;
  align-items: end;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: calc(100% - 22px);
}

.bar {
  width: 13px;
  max-width: 30%;
  min-height: 4px;
  border-radius: 4px 4px 0 0;
}

.current-bar {
  background: #13a494;
}

.previous-bar {
  background: #d9f0ec;
}

.month-label {
  margin-top: 9px;
  font-size: 10px;
  color: #8794a3;
}

.chart-legend {
  display: flex;
  gap: 20px;
  margin-top: 13px;
  color: #8997a5;
  font-size: 10px;
}

.chart-legend > span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.legend-dot,
.status-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.current-dot {
  background: #13a494;
}

.previous-dot {
  background: #d9f0ec;
}

.more-button {
  color: #95a2af;
  letter-spacing: 2px;
}

.donut-wrap {
  display: grid;
  place-items: center;
  padding: 24px 0 19px;
}

.donut {
  width: 151px;
  height: 151px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(
    #13a494 0% 69.7%,
    #f2b85d 69.7% 91.6%,
    #ee8580 91.6% 100%
  );
  position: relative;
}

.donut::before {
  content: "";
  position: absolute;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: white;
}

.donut-center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.donut-center strong {
  font-size: 26px;
}

.donut-center span {
  color: #95a1ae;
  font-size: 10px;
}

.status-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.status-row {
  display: grid;
  grid-template-columns: 1fr 40px 44px;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}

.status-name {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #768596;
}

.paid-dot {
  background: #13a494;
}

.pending-dot {
  background: #f2b85d;
}

.overdue-dot {
  background: #ee8580;
}

.status-row strong {
  text-align: right;
}

.status-percent {
  text-align: right;
  color: #99a5b1;
  font-size: 10px;
}

/* Recent payments table */
.transactions-panel {
  padding: 22px 0 0;
  overflow: hidden;
}

.transaction-heading {
  padding: 0 23px;
}

.text-button {
  display: flex;
  align-items: center;
  gap: 9px;
  background: transparent;
  border: 0;
  color: var(--teal);
  font-size: 11px;
  font-weight: 650;
}

.text-button span {
  font-size: 16px;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 20px 23px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 260px;
  max-width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5eaef;
  border-radius: 7px;
  color: #8d9baa;
}

.search-box > span {
  font-size: 18px;
}

.search-box input {
  width: 100%;
  min-width: 0;
  outline: none;
  border: 0;
  color: var(--text);
  background: transparent;
  font-size: 10px;
}

.search-box input::placeholder {
  color: #a0aab5;
}

.table-container {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
  text-align: left;
}

thead {
  background: #f8fafb;
}

th {
  padding: 13px 18px;
  color: #9aa5b0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

td {
  padding: 13px 18px;
  border-bottom: 1px solid #edf1f4;
  font-size: 10px;
}

.invoice-id {
  color: var(--teal-dark);
  font-weight: 650;
}

.student-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}

.student-cell strong {
  font-size: 10px;
  font-weight: 600;
}

.student-avatar {
  width: 29px;
  height: 29px;
  background: #e9f5f3;
  color: #178d80;
  font-size: 9px;
}

.muted-cell {
  color: #8593a2;
}

.amount-cell {
  font-weight: 700;
  color: #314253;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 5px;
  padding: 6px 9px;
  font-size: 9px;
  font-weight: 650;
}

.status-badge i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.status-badge.paid {
  color: #16996e;
  background: #e9f8f0;
}

.status-badge.pending {
  color: #d2942e;
  background: #fff5e3;
}

.status-badge.overdue {
  color: #df6864;
  background: #fff0ef;
}

.empty-state {
  padding: 30px;
  text-align: center;
  color: #8997a5;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 15px 23px;
  color: #96a2af;
  font-size: 10px;
}

.page-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #a0aab5;
  font-size: 10px;
  padding-top: 23px;
}

/* Responsive */
@media (min-width: 1600px) {
  .page-content {
    padding: 38px 42px 22px;
  }

  .stat-card {
    padding: 23px;
  }
}

@media (max-width: 1200px) {
  .sidebar {
    width: 215px;
  }

  .page-content {
    padding: 26px 22px 18px;
  }

  .topbar {
    padding: 0 22px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .middle-grid {
    grid-template-columns: minmax(0, 1.5fr) minmax(230px, 1fr);
  }

  .panel {
    padding: 18px;
  }

  .transactions-panel {
    padding: 20px 0 0;
  }

  .transaction-heading {
    padding: 0 18px;
  }
}

@media (max-width: 850px) {
  .sidebar {
    width: 72px;
    padding: 22px 10px;
  }

  .brand {
    justify-content: center;
    padding: 0;
    margin-bottom: 36px;
  }

  .brand-text,
  .menu-label,
  .nav-item > span:not(.nav-icon),
  .help-card,
  .profile-info,
  .profile-more {
    display: none;
  }

  .nav-item {
    justify-content: center;
    padding: 0;
  }

  .nav-icon {
    font-size: 30px;
  }

  .profile {
    justify-content: center;
  }

  .admin-avatar {
    width: 34px;
    height: 34px;
  }

  .middle-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .topbar {
    height: 60px;
    padding: 0 15px;
  }

  .current-date {
    display: none;
  }

  .topbar-right {
    gap: 12px;
  }

  .page-content {
    padding: 22px 13px;
  }

  .welcome-row {
    align-items: flex-start;
  }

  .welcome-text {
    max-width: 230px;
    line-height: 1.6;
  }

  .primary-button {
    padding: 10px;
    font-size: 10px;
  }

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 13px;
  }

  .stat-card h2 {
    font-size: 40px;
  }

  .stat-top {
    align-items: flex-start;
    flex-direction: column;
    margin-bottom: 13px;
  }

  .mini-line {
    display: none;
  }

  .stat-foot {
    line-height: 1.5;
  }

  .panel {
    padding: 15px;
  }

  .transactions-panel {
    padding: 18px 0 0;
  }

  .transaction-heading {
    padding: 0 15px;
  }

  .table-toolbar {
    padding: 20px;
  }

  .search-box {
    width: 100%;
  }

  .filter-select {
    max-width: 100px;
  }

  .table-footer,
  .page-footer {
    line-height: 1.7;
  }

  .page-footer {
    flex-direction: column;
  }
  .language-selector {
  padding: 8px 10px;
  border: 1px solid #e5eaef;
  border-radius: 8px;
  background: white;
  color: #354657;
  font-size: 12px;
  cursor: pointer;
  outline: none;
}

.language-selector:focus {
  border-color: #0d9488;
}
}
</style>

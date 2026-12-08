<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();

const notificationOpen = ref(false);

interface Reminder {
  id: number;
  studentName: string;
  invoiceNo: string;
  amount: number;
  dueDate: string;
  status: "Overdue" | "Pending";
}

const reminders = ref<Reminder[]>([]);

const goTo = (path: string) => {
  router.push(path);
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const toggleNotifications = () => {
  notificationOpen.value = !notificationOpen.value;
};

const closeNotifications = () => {
  notificationOpen.value = false;
};

const openInvoices = () => {
  closeNotifications();
  goTo("/invoice");
};
</script>

<template>
  <header class="top-navbar">
    <div class="navbar-left">
      <h2>Hello Admin</h2>
      <p>Welcome back! Here's what's happening today.</p>
    </div>

    <div class="navbar-right">
      <!-- NOTIFICATION -->
      <div class="notification-wrapper">
        <button class="notification-button" @click="toggleNotifications">
          <span class="bell-icon">♧</span>

          <span v-if="reminders.length > 0" class="notification-badge">
            {{ reminders.length }}
          </span>
        </button>

        <!-- NOTIFICATION DROPDOWN -->
        <div v-if="notificationOpen" class="notification-dropdown">
          <div class="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>Payment reminders</p>
            </div>

            <button class="close-button" @click="closeNotifications">×</button>
          </div>

          <div v-if="reminders.length === 0" class="no-notifications">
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

              <span class="reminder-status" :class="reminder.status.toLowerCase()">
                {{ reminder.status }}
              </span>
            </div>
          </div>

          <button class="notification-footer" @click="openInvoices">View All Invoices →</button>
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
</template>

<style scoped>
* {
  box-sizing: border-box;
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

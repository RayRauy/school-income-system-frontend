<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import api from "@/api/axios";
import { useI18n } from "vue-i18n";

import { ref } from "vue";

const router = useRouter();
const authStore = useAuthStore();
const { t } = useI18n();
const openMenus = ref<string[]>([]);

const toggleMenu = (name: string) => {
  if (openMenus.value.includes(name)) {
    openMenus.value = openMenus.value.filter(
      (menu) => menu !== name
    );
  } else {
    openMenus.value.push(name);
  }
};

const menuItems = [
  {
    name: "Student Management",
    icon: "♙",
    subMenu: true,
    children: [
      { name: "Students", icon: "♙", path: "/student" },
      { name: "Student Enrollment", icon: "▤", path: "/student-enrollment" },
      { name: "Guardians", icon: "♧", path: "/guardian" },
      { name: "Guardian Type", icon: "♙", path: "/guardian-type" },
    ],
  },
  {
    name: "Academic Management",
    icon: "▤",
    subMenu: true,
    children: [
      { name: "Teachers", icon: "♟", path: "/teacher" },
      { name: "Courses", icon: "▤", path: "/course" },
      { name: "Course Types", icon: "▤", path: "/course-type" },
      { name: "Level Types", icon: "▤", path: "/level-type" },
    ],
  },
  {
    name: "Finance Management",
    icon: "▧",
    subMenu: true,
    children: [
      { name: "Invoices", icon: "▧", path: "/invoice" },
      { name: "Reports", icon: "▤", path: "/report" },
    ],
  },
  {
    name: "User & Access Management",
    icon: "♙",
    subMenu: true,
    children: [
      { name: "Users", icon: "♙", path: "/user" },
      { name: "Roles", icon: "♙", path: "/role" },
      { name: "Permissions", icon: "♙", path: "/permission" },
    ],
  },
];
  // { name: "Invoice Details", icon: "♙", path: "/invoice-detail" },
  // { name: "Course Teacher", icon: "♙", path: "/course-teacher" },

const handleLogout = async () => {
  try {
    await api.post("/auth/logout", {
      refreshToken: authStore.refreshToken,
    });
  } finally {
    authStore.logout();
    router.push("/login");
  }
};
const goTo = (path: string) => {
  router.push(path);
};
</script>
<template>
  <aside class="sidebar">
    <!-- School picture -->
    <div class="sidebar-header">
      <RouterLink to="/" class="logo-link">
        <img
          src="@/assets/photo/OSLC Logo (remove bg).webp"
          alt="OSLC School Logo"
          class="school-logo"
        />
      </RouterLink>
    </div>

    <!-- Main menu -->
    <!-- <div class="menu-label">MAIN MENU</div> -->

  <nav class="sidebar-menu">
  <div
    v-for="item in menuItems"
    :key="item.name"
    class="menu-group"
  >
    <!-- Dropdown parent -->
    <button
      class="menu-item"
      :class="{ 'menu-open': openMenus.includes(item.name) }"
      @click="toggleMenu(item.name)"
    >
      <span class="menu-icon">{{ item.icon }}</span>

      <span class="menu-name">{{ item.name }}</span>

      <span class="arrow">
        {{ openMenus.includes(item.name) ? "⌃" : "⌄" }}
      </span>
    </button>

    <!-- Dropdown children -->
    <div
     v-if="openMenus.includes(item.name)"
      class="submenu"
    >
      <button
        v-for="child in item.children"
        :key="child.path"
        class="menu-item sub-menu-item"
        :class="{
          active: router.currentRoute.value.path === child.path
        }"
        @click="goTo(child.path)"
      >
        <span class="menu-icon">{{ child.icon }}</span>
        <span>{{ child.name }}</span>
      </button>
    </div>
  </div>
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

      <button class="logout-button" @click="handleLogout">
        <span>⇥</span>
        <span>{{ t("auth.logout") }}</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
/* SIDEBAR */
.sidebar {
  position: fixed;
  width: 250px;
  min-width: 250px;
  min-height: 100vh;
  background: #8fdaf8;
  border-right: 1px solid #e8edf3;
  display: flex;
  flex-direction: column;
  padding: 20px 16px;
}

/* .sidebar {
 
  top: 0;
  left: 0;
  height: 100vh;
  width: 250px;
  overflow-y: auto;
  z-index: 1000;
} */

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

.sub-menu-item {
  padding-left: 42px;
  font-size: 15px;
  color: #164b70;
}

.sub-menu-item .menu-icon {
  font-size: 18px;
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

.menu-group {
  width: 100%;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 8px 10px 17px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: #04214d;
  font-size: 15px;
  text-align: left;
  cursor: pointer;
  transition: 0.2s;
}

.menu-name {
  flex: 1;
}

.arrow {
  font-size: 15px;
  margin-right: 5px;
}

/* .menu-open {
  background: #6cb1f5;
} */

.submenu {
  display: flex;
  flex-direction: column;
  padding-left: 20px;
}

.sub-menu-item {
  padding: 9px 8px 9px 17px;
  font-size: 17px;
  color: #164b70;
}

.sub-menu-item .menu-icon {
  font-size: 20px;
}
</style>

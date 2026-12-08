import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

import LoginView from "@/views/LoginView.vue";
import DashboardView from "@/views/DashboardView.vue";
import GuardianTypeView from "@/views/guardianType/GuardianTypeView.vue";

import UserView from "@/views/user/UserView.vue";
import UserCreateView from "@/views/user/UserCreateView.vue";
import UserUpdateView from "@/views/user/UserUpdateView.vue";

import RoleView from "@/views/role/RoleView.vue";
import RoleCreateView from "@/views/role/RoleCreateView.vue";
import RoleUpdateView from "@/views/role/RoleUpdateView.vue";
import GuardianTypeCreateView from "@/views/guardianType/GuardianTypeCreateView.vue";
import GuardianTypeUpdateView from "@/views/guardianType/GuardianTypeUpdateView.vue";

import GuardianView from "@/views/guardian/GuardianView.vue";
import GuardianCreateView from "@/views/guardian/GuardianCreateView.vue";
import GuardianUpdateView from "@/views/guardian/GuardianUpdateView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "login",
      component: LoginView,
    },
    {
      path: "/login",
      redirect: "/",
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component: DashboardView,
    },
    {
      path: "/guardian-type",
      name: "guardian-type",
      component: GuardianTypeView,
    },
    {
      path: "/guardian-type/create",
      name: "guardian-type-create",
      component: GuardianTypeCreateView,
    },
    {
      path: "/guardian-type/:id/edit",
      name: "guardian-type-update",
      component: GuardianTypeUpdateView,
    },

    // User management
    {
      path: "/users",
      name: "users",
      component: UserView,
    },
    {
      path: "/users/create",
      name: "user-create",
      component: UserCreateView,
    },
    {
      path: "/users/edit/:id",
      name: "user-update",
      component: UserUpdateView,
    },

    {
      path: "/guardians",
      name: "guardians",
      component: GuardianView,
    },
    {
      path: "/guardians/create",
      name: "guardian-create",
      component: GuardianCreateView,
    },
    {
      path: "/guardians/update/:id",
      name: "guardian-update",
      component: GuardianUpdateView,
    },

    // Role management
    {
      path: "/roles",
      name: "roles",
      component: RoleView,
    },
    {
      path: "/roles/create",
      name: "role-create",
      component: RoleCreateView,
    },
    {
      path: "/roles/edit/:id",
      name: "role-update",
      component: RoleUpdateView,
    },

    {
      path: "/about",
      name: "about",
      component: () => import("@/views/AboutView.vue"),
    },
  ],
});

router.beforeEach((to) => {
  console.log(to);
  const authStore = useAuthStore();

  // Conditionally redirect to the login page if the user is not authenticated

  if (!to.meta.public && !authStore.hasRefreshToken && authStore.refreshToken === "") {
    return { name: "login" };
  }

  if (to.name === "login" && authStore.isAuthenticated && authStore.hasRefreshToken) {
    return { name: "dashboard" };
  }
});
export default router;

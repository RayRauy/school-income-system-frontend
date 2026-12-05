
import { createRouter, createWebHistory } from "vue-router";

import LoginView from "@/views/LoginView.vue";
import DashboardView from "@/views/DashboardView.vue";
import GuardianTypeView from "@/views/guardianType/GuardianTypeView.vue";

import UserView from "@/views/user/UserView.vue";
import UserCreateView from "@/views/user/UserCreateView.vue";
import UserUpdateView from "@/views/user/UserUpdateView.vue";

import RoleView from "@/views/role/RoleView.vue";
import RoleCreateView from "@/views/role/RoleCreateView.vue";
import RoleUpdateView from "@/views/role/RoleUpdateView.vue";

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

export default router;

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
      path: "/login",
      name: "login",
      meta: { public: true },
      component: () => import("../views/LoginView.vue"),
    },
    {
      path: "/",
      component: () => import("../layout/MainLayout.vue"),
      children: [
        {
          path: "/dashboard",
          name: "dashboard",
          component: () => import("../views/DashboardView.vue"),
        },
        {
          path: "/guardian-type",
          name: "guardian-type",
          component: () => import("../views/guardianType/GuardianTypeView.vue"),
        },
        {
          path: "/guardian-type/create",
          name: "guardian-type-create",
          component: () => import("../views/guardianType/GuardianTypeCreateView.vue"),
        },
        {
          path: "/guardian-type/:id/edit",
          name: "guardian-type-update",
          component: () => import("../views/guardianType/GuardianTypeUpdateView.vue"),
        },

        // User management
        {
          path: "/user",
          name: "user",
          meta: { public: false }, // Mark the dashboard route as private
          component: () => import("../views/user/UserView.vue"),
        },
        {
          path: "/users/create",
          name: "user-create",
          component: () => import("../views/user/UserCreateView.vue"),
        },
        {
          path: "/users/edit/:id",
          name: "user-update",
          component: () => import("../views/user/UserUpdateView.vue"),
        },

        {
          path: "/guardian",
          name: "guardian",
          component: () => import("../views/guardian/GuardianView.vue"),
        },
        {
          path: "/guardians/create",
          name: "guardian-create",
          component: () => import("../views/guardian/GuardianCreateView.vue"),
        },
        {
          path: "/guardians/update/:id",
          name: "guardian-update",
          component: () => import("../views/guardian/GuardianUpdateView.vue"),
        },

        // Role management
        {
          path: "/role",
          name: "role",
          component: () => import("../views/role/RoleView.vue"),
        },
        {
          path: "/role/create",
          name: "role-create",
          component: () => import("../views/role/RoleCreateView.vue"),
        },
        {
          path: "/role/edit/:id",
          name: "role-update",
          component: () => import("../views/role/RoleUpdateView.vue"),
        },

        // Student management
        // {
        //   path: "/student",
        //   name: "student",
        //   component: StudentView,
        // },

        // Teacher management
        // {
        //   path: "/teacher",
        //   name: "teacher",
        //   component: TeacherView,
        // },

        {
          path: "/course",
          name: "course",
          component: () => import("../views/course/CourseView.vue"),
        },

        // Invoice management
        // {
        //   path: "/invoice",
        //   name: "invoice",
        //   component: InvoiceView,
        // },

        // Reports
        // {
        //   path: "/report",
        //   name: "report",
        //   component: ReportView,
        // },

        // Student Guardian
        // {
        //   path: "/student-guardian",
        //   name: "student-guardian",
        //   component: StudentGuardianView,
        // },

        // Invoice Details
        // {
        //   path: "/invoice-detail",
        //   name: "invoice-detail",
        //   component: InvoiceDetailView,
        // },

        // Course Teacher
        // {
        //   path: "/course-teacher",
        //   name: "course-teacher",
        //   component: CourseTeacherView,
        // },

        {
          path: "/about",
          name: "about",
          component: () => import("@/views/AboutView.vue"),
        },
      ],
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

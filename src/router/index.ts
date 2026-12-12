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

// Student management
import StudentView from "@/views/student/StudentView.vue";

// Teacher management
// import TeacherView from "@/views/teacher/TeacherView.vue";

// Course management
// import CourseView from "@/views/course/CourseView.vue";

// Invoice management
// import InvoiceView from "@/views/invoice/InvoiceView.vue";

// Report
// import ReportView from "@/views/report/ReportView.vue";

// Student Guardian
// import StudentGuardianView from "@/views/studentGuardian/StudentGuardianView.vue";

// Invoice Details
// import InvoiceDetailView from "@/views/invoiceDetail/InvoiceDetailView.vue";

// Course Teacher
// import CourseTeacherView from "@/views/courseTeacher/CourseTeacherView.vue";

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
      path: "/user",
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
      path: "/guardian",
      name: "guardian",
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
      path: "/role",
      name: "role",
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

    // Student management
    {
      path: "/student",
      name: "students",
      component: StudentView,
    },

    {
      path: "/students/create",
      name: "create-student",
      component: () => import("@/views/student/CreateStudentView.vue"),
    },

    // Teacher management
    // {
    //   path: "/teachers",
    //   name: "teachers",
    //   component: TeacherView,
    // },

    // Course management
    // {
    //   path: "/courses",
    //   name: "courses",
    //   component: CourseView,
    // },

    // Invoice management
    // {
    //   path: "/invoices",
    //   name: "invoices",
    //   component: InvoiceView,
    // },

    // Reports
    // {
    //   path: "/reports",
    //   name: "reports",
    //   component: ReportView,
    // },

    // Student Guardian
    // {
    //   path: "/student-guardians",
    //   name: "student-guardians",
    //   component: StudentGuardianView,
    // },

    // Invoice Details
    // {
    //   path: "/invoice-details",
    //   name: "invoice-details",
    //   component: InvoiceDetailView,
    // },

    // Course Teacher
    // {
    //   path: "/course-teachers",
    //   name: "course-teachers",
    //   component: CourseTeacherView,
    // },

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

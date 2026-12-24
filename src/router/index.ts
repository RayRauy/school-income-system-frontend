import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

import LoginView from "@/views/LoginView.vue";
import DashboardView from "@/views/DashboardView.vue";

import UserView from "@/views/user/UserView.vue";
import UserCreateView from "@/views/user/UserCreateView.vue";
import UserUpdateView from "@/views/user/UserUpdateView.vue";

import RoleView from "@/views/role/RoleView.vue";
import RoleCreateView from "@/views/role/RoleCreateView.vue";
import RoleUpdateView from "@/views/role/RoleUpdateView.vue";


import GuardianTypeView from "@/views/guardianType/GuardianTypeView.vue";
import GuardianTypeCreateView from "@/views/guardianType/GuardianTypeCreateView.vue";
import GuardianTypeUpdateView from "@/views/guardianType/GuardianTypeUpdateView.vue";

import GuardianView from "@/views/guardian/GuardianView.vue";
import GuardianCreateView from "@/views/guardian/GuardianCreateView.vue";
import GuardianUpdateView from "@/views/guardian/GuardianUpdateView.vue";

import InvoiceView from "@/views/invoice/InvoiceView.vue";
import InvoiceCreateView from "@/views/invoice/InvoiceCreateView.vue";
import InvoiceDetailView from "@/views/invoice/InvoiceDetailView.vue";
import InvoiceUpdateView from "@/views/invoice/InvoiceUpdateView.vue";

import CourseCreateView from "@/views/course/CourseCreateView.vue";
import CourseView from "../views/course/CourseView.vue";
import CourseUpdateView from "@/views/course/CourseUpdateView.vue";

import CourseTypeView from "@/views/courseType/CourseTypeView.vue";
import CourseTypeCreateView from "@/views/courseType/CourseTypeCreateView.vue";
import CourseTypeUpdateView from "@/views/courseType/CourseTypeUpdateView.vue";

import LevelTypeView from "../views/levelType/LevelTypeView.vue";
import LevelTypeCreateView from "@/views/levelType/LevelTypeCreateView.vue";
 import LevelTypeUpdateView from "@/views/levelType/LevelTypeUpdateView.vue";

import CreateStudentEnrollmentView from "@/views/studentEnrollment/CreateStudentEnrollmentView.vue";

import TeacherView from "@/views/teacher/TeacherView.vue";
import TeacherCreateView from "@/views/teacher/TeacherCreateView.vue";
import TeacherUpdateView from "@/views/teacher/TeacherUpdateView.vue";

import PermissionView from "@/views/permission/PermissionView.vue";
import PermissionCreateView from "@/views/permission/PermissionCreateView.vue";
import PermissionUpdateView from "@/views/permission/PermissionUpdateView.vue";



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
          path: "/",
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
          path: "/guardian/create",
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

        {
          path: "/student",
          name: "students",
          component: () => import("../views/student/StudentView.vue"),
        },
        {
          path: "/student/create",
          name: "student-create",
          component: () => import("../views/student/CreateStudentView.vue"),
        },
        {
          path: "/student/edit/:id",
          name: "student-update",
          component: () => import("../views/student/UpdateStudentView.vue"),
        },
        {
          path: "/student/view/:id",
          name: "student-view",
          component: () => import("../views/student/ViewStudentView.vue"),
        },
        {
          path: "/student-enrollment",
          name: "StudentEnrollment",
          component: () =>
            import("@/views/studentEnrollment/StudentEnrollmentView.vue"),
        },
        {
          path: "/student-enrollment/create",
          name: "student-enrollment-create",
          component: () => import("@/views/studentEnrollment/CreateStudentEnrollmentView.vue"),
        },
        {
          path: "/student-enrollment/edit/:id",
          name: "student-enrollment-update",
          component: () =>
            import("@/views/studentEnrollment/UpdateStudentEnrollmentView.vue"),
        },

        // Teacher management
        {
          path: "/teacher",
          name: "teacher",
          component: () =>
            import("@/views/teacher/TeacherView.vue"),
        },
        {
          path: "/teacher/create",
          name: "teacher-create",
          component: () =>
            import("@/views/teacher/TeacherCreateView.vue"),
        },

         {
          path: "/teacher/:id/edit",
          name: "teacher-update",
          component: () =>
            import("@/views/teacher/TeacherUpdateView.vue"),
        },



        {
          path: "/course",
          name: "course",
          component: () => import("../views/course/CourseView.vue"),
        },
        {
          path: "/course/create",
          name: "CreateCourse",
          component: () => import("@/views/course/CourseCreateView.vue"),
        },
        {
          path: "/course/:id/edit",
          name: "UpdateCourse",
          component: () => import("@/views/course/CourseUpdateView.vue"),
        },



        {
          path: "/course-type",
          name: "course-type",
          component: () => import("../views/courseType/CourseTypeView.vue"),
        },

        {
          path: "/course-type/create",
          name: "CreateCourseType",
          component: () => import("@/views/courseType/CourseTypeCreateView.vue"),
        },
        {
          path: "/course-type/:id/edit",
          name: "UpdateCourseType",
          component: () => import("@/views/courseType/CourseTypeUpdateView.vue"),
        },

        {
          path: "/level-type",
          name: "level-type",
          component: () => import("../views/levelType/LevelTypeView.vue"),
        },
        {
          path: "/level-type/create",
          name: "CreateLevelType",
          component: () => import("../views/levelType/LevelTypeCreateView.vue"),
        },

        {
          path: "/level-type/:id/edit",
          name: "UpdateLevelType",
          component: () =>
            import("@/views/levelType/LevelTypeUpdateView.vue"),
        },



        // Invoice management
        {
          path: "/invoice",
          name: "invoice",
          component: InvoiceView,
        },

        // Permission
        {
          path: "/permission",
          name: "permission",
          component: ()  => import("@/views/permission/PermissionView.vue"),
        },

         {
          path: "/permission/create",
          name: "CreatePermission",
          component: ()  => import("@/views/permission/PermissionCreateView.vue"),
        },

          {
          path: "/permission/:id/edit",
          name: "UpdatePermission",
          component: ()  => import("@/views/permission/PermissionUpdateView.vue"),
        },


        {
          path: "/invoices/create",
          name: "CreateInvoice",
          component: () => import("@/views/invoice/InvoiceCreateView.vue"),
        },
        {
          path: "/invoices/:id",
          name: "InvoiceDetail",
          component: () => import("@/views/invoice/InvoiceDetailView.vue"),
        },
        {
          path: "/invoices/:id/edit",
          name: "UpdateInvoice",
          component: () => import("@/views/invoice/InvoiceUpdateView.vue"),
        },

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

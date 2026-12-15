
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getStudents } from "@/api/student";
import { getAllCourses } from "@/api/course";
import { createInvoice } from "@/api/invoice";
import type { Student } from "@/model/student.model";
import type { CourseModel } from "@/model/course.model";
import type { InvoiceRequest } from "@/model/invoice.model";

import {
  getAllLevelTypes,
} from "@/api/levelType";

import {
  getAllCourseTypes,
} from "@/api/courseType";

import type {
  LevelTypeModel,
  CourseTypeModel,
} from "@/model/course.model";

const levelTypes = ref<LevelTypeModel[]>([]);
const courseTypes = ref<CourseTypeModel[]>([]);

const selectedLevelTypeId = ref<number | null>(null);
const selectedCourseTypeId = ref<number | null>(null);
const selectedCourseId = ref<number | null>(null);

const router = useRouter();

const students = ref<Student[]>([]);
const courses = ref<CourseModel[]>([]);

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");
const studentKeyword = ref("");

const selectedCourseIds = ref<number[]>([]);

// const toggleCourse = (courseId: number) => {
//   if (selectedCourseIds.value.includes(courseId)) {
//     selectedCourseIds.value =
//       selectedCourseIds.value.filter((id) => id !== courseId);
//   } else {
//     selectedCourseIds.value.push(courseId);
//   }
// };

const form = ref<InvoiceRequest>({
  studentId: 0,
  details: [],
  dueDate: null,
  discountType: null,
  discountValue: 0,
  remark: null,
});



const fetchLevelTypes = async () => {
  try {
    const response = await getAllLevelTypes(0, 30);
    levelTypes.value = response.data.data ?? [];
  } catch (error) {
    console.error("Failed to load level types:", error);
  }
};

const fetchCourseTypes = async () => {
  try {
    const response = await getAllCourseTypes(0, 30);
    courseTypes.value = response.data.data ?? [];
  } catch (error) {
    console.error("Failed to load course types:", error);
  }
};
const filteredCourses = computed(() => {
  if (
    selectedLevelTypeId.value === null ||
    selectedCourseTypeId.value === null
  ) {
    return [];
  }

  return courses.value.filter(
    (course) =>
      course.levelTypeId === selectedLevelTypeId.value &&
      course.courseTypeId === selectedCourseTypeId.value &&
      !selectedCourseIds.value.includes(course.id),
  );
});


const addSelectedCourse = () => {
  if (selectedCourseId.value === null) {
    errorMessage.value = "Please select a course.";
    return;
  }

  if (selectedCourseIds.value.includes(selectedCourseId.value)) {
    return;
  }

  selectedCourseIds.value.push(selectedCourseId.value);
  selectedCourseId.value = null;
  errorMessage.value = "";
};

const removeSelectedCourse = (courseId: number) => {
  selectedCourseIds.value = selectedCourseIds.value.filter(
    (id) => id !== courseId,
  );
};


const selectedCourses = computed(() =>
  courses.value.filter((course) =>
    selectedCourseIds.value.includes(course.id),
  ),
);

const courseSubtotal = computed(() =>
  selectedCourses.value.reduce(
    (total, course) => total + course.tuitionFee,
    0,
  ),
);

const fetchStudents = async () => {
  try {
    const response = await getStudents(0, 30, {
      keyword: studentKeyword.value.trim() || undefined,
    });

    students.value = response.data ?? [];
  } catch (error) {
    console.error("Failed to load students:", error);
    errorMessage.value = "Failed to load students.";
  }
};

const fetchCourses = async () => {
  try {
    courses.value = await getAllCourses();
  } catch (error) {
    console.error("Failed to load courses:", error);
    errorMessage.value = "Failed to load courses.";
  }
};



const handleSubmit = async () => {
  errorMessage.value = "";

  if (!form.value.studentId) {
    errorMessage.value = "Please select a student.";
    return;
  }

  if (selectedCourseIds.value.length === 0) {
    errorMessage.value = "Please select at least one course.";
    return;
  }

  if (form.value.discountValue < 0) {
    errorMessage.value = "Discount cannot be negative.";
    return;
  }

  if (
    form.value.discountType === "PERCENTAGE" &&
    form.value.discountValue > 100
  ) {
    errorMessage.value = "Percentage discount cannot exceed 100%.";
    return;
  }

  const request: InvoiceRequest = {
    studentId: form.value.studentId,
    details: selectedCourseIds.value.map((courseId) => ({
      courseId,
      discountType: null,
      discountValue: 0,
    })),
    dueDate: form.value.dueDate || null,
    discountType: form.value.discountType,
    discountValue: form.value.discountType
      ? form.value.discountValue
      : 0,
    remark: form.value.remark?.trim() || null,
  };

  saving.value = true;

  try {
    const response = await createInvoice(request);

    (response.title );
    router.push("/invoice");
  } catch (error) {
    console.error("Failed to create invoice:", error);
    errorMessage.value =
      error instanceof Error
        ? error.message
        : "Failed to create invoice.";
  } finally {
    saving.value = false;
  }
};

const goBack = () => {
  router.push("/invoice");
};

onMounted(async () => {
  loading.value = true;

  await Promise.all([
    fetchStudents(),
    fetchCourses(),
    fetchLevelTypes(),
    fetchCourseTypes(),
  ]);

  loading.value = false;
});
</script>

<template>
  <div class="create-invoice-container">
    <div class="page-header">

       <button class="back-button" @click="$router.push('/invoice')">
          <i class="fas fa-arrow-left"></i>
          ← Back
        </button>
      <div>
        <h2>Create Invoice</h2>
        <p>Create a new student tuition invoice.</p>

      </div>
      
    </div>
   
    <div v-if="loading" class="loading-message">
      Loading students and courses...
    </div>

    <div v-else class="invoice-form-card">
      <form @submit.prevent="handleSubmit">

        <!-- Student Information -->
      
<div class="form-section">
  <h3>Student Information</h3>

  <div class="form-group">
    <label for="studentSearch">Select Student</label>

  

    <select
      id="student"
      v-model.number="form.studentId"
      required
    >
      <option :value="0" disabled>
        Select Student 
      </option>

      <option
        v-for="student in students"
        :key="student.id"
        :value="student.id"
      >
        {{ student.studentNo }}  {{ student.fullNameEn }}
      </option>
    </select>
  </div>
</div>

        <!-- Course Selection -->
        
<div class="form-section">
  <h3>Select Courses</h3>
  <p class="section-description">
    Select level type, course type, and course to add courses to this invoice.
  </p>

  <div class="course-filter-grid">
    <!-- Level Type -->
    <div class="form-group">
      <label>Level Type</label>
      <select v-model="selectedLevelTypeId">
        <option :value="null" disabled>
          Select Level Type
        </option>

        <option
          v-for="level in levelTypes"
          :key="level.id"
          :value="level.id"
        >
          {{ level.name }}
        </option>
      </select>
    </div>

    <!-- Course Type -->
    <div class="form-group">
      <label>Course Type</label>
      <select
        v-model="selectedCourseTypeId"
        :disabled="selectedLevelTypeId === null"
      >
        <option :value="null" disabled>
          Select Course Type
        </option>

        <option
          v-for="type in courseTypes"
          :key="type.id"
          :value="type.id"
        >
          {{ type.name }}
        </option>
      </select>
    </div>

    <!-- Course -->
    <div class="form-group">
      <label>Course</label>
      <select
        v-model="selectedCourseId"
        :disabled="
          selectedLevelTypeId === null ||
          selectedCourseTypeId === null
        "
      >
        <option :value="null" disabled>
          Select Course
        </option>

        <option
          v-for="course in filteredCourses"
          :key="course.id"
          :value="course.id"
        >
          {{ course.name }} - ${{ course.tuitionFee }}
        </option>
      </select>
    </div>
  </div>

  <button
    type="button"
    class="add-course-button"
    @click="addSelectedCourse"
    :disabled="selectedCourseId === null"
  >
    + Add Course
  </button>

  <!-- Added Courses -->
  <div class="added-courses">
    <h4>Added Courses ({{ selectedCourses.length }})</h4>

    <div
      v-if="selectedCourses.length === 0"
      class="empty-course-message"
    >
      No courses added yet.
    </div>

    <div
      v-for="course in selectedCourses"
      :key="course.id"
      class="added-course-item"
    >
      <div class="added-course-info">
        <strong>{{ course.name }}</strong>
        <span>
          {{ course.levelTypeName }} ·
          {{ course.duration }} minutes
        </span>
      </div>

      <strong class="added-course-price">
        ${{ course.tuitionFee.toFixed(2) }}
      </strong>

      <button
        type="button"
        class="remove-course-button"
        @click="removeSelectedCourse(course.id)"
      >
        Remove
      </button>
    </div>
  </div>
</div>


        <!-- Invoice Information -->
        <div class="form-section">
          <h3>Invoice Information</h3>

          <div class="form-grid">
            <div class="form-group">
              <label for="dueDate">Due Date</label>
              <input
                id="dueDate"
                v-model="form.dueDate"
                type="date"
              />
            </div>

            <div class="form-group">
              <label for="discountType">Discount Type</label>
              <select
                id="discountType"
                v-model="form.discountType"
              >
                <option :value="null">No Discount</option>
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount ($)</option>
              </select>
            </div>

            <div
              v-if="form.discountType"
              class="form-group"
            >
              <label for="discountValue">Discount Value</label>
              <input
                id="discountValue"
                v-model.number="form.discountValue"
                type="number"
                min="0"
                step="0.01"
                :max="
                  form.discountType === 'PERCENTAGE'
                    ? 100
                    : undefined
                "
                placeholder="Enter discount"
              />
            </div>
          </div>

          <div class="form-group remark-group">
            <label for="remark">Remark</label>
            <textarea
              id="remark"
              v-model="form.remark"
              rows="3"
              placeholder="Enter invoice remark..."
            ></textarea>
          </div>
        </div>

        <!-- Selected Course Summary -->
        <div class="summary-card">
          <h3>Selected Courses</h3>

          <div
            v-for="course in selectedCourses"
            :key="course.id"
            class="summary-row"
          >
            <span>{{ course.name }}</span>
            <span>${{ course.tuitionFee.toFixed(2) }}</span>
          </div>

          <div class="summary-total">
            <strong>Course Subtotal</strong>
            <strong>${{ courseSubtotal.toFixed(2) }}</strong>
          </div>

          <p class="summary-note">
            Final discount and total will be calculated by the server.
          </p>
        </div>

        <p v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </p>

        <!-- Buttons -->
        <div class="form-actions">
          <button
            type="button"
            class="cancel-button"
            @click="goBack"
            :disabled="saving"
          >
            Cancel
          </button>

          <button
            type="submit"
            class="submit-button"
            :disabled="saving || loading"
          >
            {{ saving ? "Creating..." : "Create Invoice" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-invoice-container {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 6px;
  color: #1e293b;
  font-size: 24px;
}

.page-header p {
  margin: 0;
  color: #64748b;
}

.invoice-form-card {
  max-width: 1000px;
  padding: 28px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.form-section {
  margin-bottom: 28px;
}

.form-section h3,
.summary-card h3 {
  margin: 0 0 18px;
  color: #1e293b;
  font-size: 17px;
}

.section-description {
  margin-top: -10px;
  margin-bottom: 16px;
  color: #64748b;
  font-size: 13px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-group label {
  color: #334155;
  font-size: 14px;
  font-weight: 600;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 11px 13px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.12);
}

.search-student-container {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.search-student-box {
  width: 350px;
  max-width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  box-sizing: border-box;
}

.search-student-button {
  padding: 10px 14px;
  background: #e0f2fe;
  color: #0369a1;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
}

.search-student-button:hover {
  background: #bae6fd;
}
.course-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.course-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  cursor: pointer;
  transition: 0.2s;
}

.course-item:hover,
.course-item.selected {
  border-color: #38bdf8;
  background: #f0f9ff;
}

.course-item input {
  width: 17px;
  height: 17px;
  accent-color: #0284c7;
}

.course-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
}

.course-info strong {
  color: #1e293b;
  font-size: 14px;
}

.course-info span {
  color: #64748b;
  font-size: 12px;
}

.course-price {
  color: #0369a1;
  font-size: 14px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.remark-group {
  margin-top: 10px;
}

.summary-card {
  padding: 20px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.back-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  margin-left: auto;
  background: #e8f4ff;
  color: #2584c7;
  border: 1px solid #c8e3f8;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: 0.2s;
}

.back-button:hover {
  background: #d5ebfc;
}
.summary-row,
.summary-total {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  color: #475569;
  font-size: 14px;
}

.summary-total {
  margin-top: 8px;
  padding-top: 16px;
  border-top: 1px solid #cbd5e1;
  color: #0f172a;
}

.summary-note {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 12px;
}

.error-message {
  margin-top: 16px;
  color: #dc2626;
  font-size: 14px;
}

.empty-message,
.loading-message {
  padding: 20px;
  color: #64748b;
  text-align: center;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 28px;
}

.cancel-button,
.submit-button {
  padding: 11px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-button {
  background: #e2e8f0;
  color: #334155;
}

.submit-button {
  background: #0ea5e9;
  color: white;
}

.submit-button:hover {
  background: #0284c7;
}

.cancel-button:disabled,
.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


.course-filter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.add-course-button {
  padding: 10px 18px;
  margin-bottom: 22px;
  background: #0284c7;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.add-course-button:hover {
  background: #0369a1;
}

.add-course-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.added-courses {
  margin-top: 10px;
}

.added-courses h4 {
  margin-bottom: 12px;
  color: #334155;
}

.empty-course-message {
  padding: 20px;
  text-align: center;
  color: #94a3b8;
  background: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
}

.added-course-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 14px;
  margin-bottom: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: white;
}

.added-course-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
}

.added-course-info strong {
  color: #1e293b;
  font-size: 14px;
}

.added-course-info span {
  color: #64748b;
  font-size: 12px;
}

.added-course-price {
  color: #0369a1;
  white-space: nowrap;
}

.remove-course-button {
  padding: 7px 10px;
  border: none;
  border-radius: 6px;
  background: #fee2e2;
  color: #dc2626;
  cursor: pointer;
}

@media (max-width: 640px) {
  .course-filter-grid {
    grid-template-columns: 1fr;
  }

  .added-course-item {
    flex-wrap: wrap;
  }
}


@media (max-width: 640px) {
  .create-invoice-container {
    padding: 14px;
  }

  .invoice-form-card {
    padding: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .course-item {
    flex-wrap: wrap;
  }
}
</style>

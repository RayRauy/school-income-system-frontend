
<script setup lang="ts">
import { ref, onMounted,computed } from "vue";
import { useRouter } from "vue-router";
import type {
  CourseRequest,
  LevelTypeModel,
  CourseTypeModel,
} from "@/model/course.model";

import { createCourse, assignTeacher } from "@/api/course";
import { getAllLevelTypes } from "@/api/levelType";
import { getAllCourseTypes } from "@/api/courseType";

import type { TeacherModel } from "@/model/teacher.model";

import { getAllTeachers } from "@/api/teacher";

const router = useRouter();

// Dropdown data
const levelTypes = ref<LevelTypeModel[]>([]);
const courseTypes = ref<CourseTypeModel[]>([]);

// Form data
const form = ref<CourseRequest>({
  name: "",
  startTime: "",
  endTime: "",
  tuitionFee: 0,
  levelTypeId: 0,
  courseTypeId: 0,
});

const loading = ref(false);
const saving = ref(false);
const errorMessage = ref("");

// Load dropdown options
// const fetchDropdowns = async () => {
//   loading.value = true;

//   try {
//     const [levels, types] = await Promise.all([
//       getAllLevelTypes(),
//       getAllCourseTypes(),
//     ]);

//     levelTypes.value = levels;
//     courseTypes.value = types;
//   } catch (error) {
//     console.error("Failed to load dropdown data:", error);
//     errorMessage.value = "Unable to load course types or levels.";
//   } finally {
//     loading.value = false;
//   }
// };

const fetchDropdowns = async () => {
  loading.value = true;

  try {
    const [levels, types, teacherData] = await Promise.all([
      getAllLevelTypes(),
      getAllCourseTypes(),
      getAllTeachers(),
    ]);

    levelTypes.value = levels.data.data ?? [];
    courseTypes.value = types.data.data ?? [];
    teachers.value = teacherData ?? [];

  } catch (error) {
    console.error("Failed to load dropdown data:", error);
    errorMessage.value =
      "Unable to load course options or teachers.";
  } finally {
    loading.value = false;
  }
};

const teachers = ref<TeacherModel[]>([]);

const selectedTeacherIds = ref<number[]>([]);

const teacherSearch = ref("");

const showTeacherDropdown = ref(false);

const filteredTeachers = computed(() => {
  return teachers.value.filter((teacher) =>
    teacher.name
      .toLowerCase()
      .includes(teacherSearch.value.toLowerCase())
  );
});

const selectedTeachers = computed(() => {
  return teachers.value.filter((teacher) =>
    selectedTeacherIds.value.includes(teacher.id)
  );
});

const toggleTeacher = (teacherId: number) => {
  if (selectedTeacherIds.value.includes(teacherId)) {
    selectedTeacherIds.value =
      selectedTeacherIds.value.filter((id) => id !== teacherId);
  } else {
    selectedTeacherIds.value.push(teacherId);
  }
};


// Submit course data
const handleSubmit = async () => {
  errorMessage.value = "";

  if (form.value.startTime >= form.value.endTime) {
    errorMessage.value = "End time must be later than start time.";
    return;
  }

  if (form.value.tuitionFee <= 0) {
    errorMessage.value = "Tuition fee must be greater than zero.";
    return;
  }

  if (!form.value.levelTypeId || !form.value.courseTypeId) {
    errorMessage.value = "Please select a level and course type.";
    return;
  }

  saving.value = true;

  try {
      const createdCourse = await createCourse(form.value);

// Assign selected teachers to the newly created course
if (selectedTeacherIds.value.length > 0) {
  await Promise.all(
    selectedTeacherIds.value.map((teacherId) =>
      assignTeacher(createdCourse.id, { teacherId })
    )
  );
}

    // window.alert("Course created successfully!");
    router.push("/course");
  } catch (error) {
    console.error("Failed to create course:", error);
    errorMessage.value = "Unable to create course. Please try again.";
  } finally {
    saving.value = false;
  }
};

// Return to course list
const goBack = () => {
  router.push("/course");
};

onMounted(fetchDropdowns);
</script>

<template>
  <div class="create-course-page">
    <!-- Page heading -->
    <div class="page-header">
      <div>
        <h1>Create Course</h1>
        <p>Add a new course to your school.</p>
      </div>

      <button class="back-button" @click="goBack">
        ← Back to Courses
      </button>
    </div>

    <!-- Course form -->
    <div class="form-container">
      <div class="form-heading">
        <h2>Course Information</h2>
        <p>Enter the details below to create a new course.</p>
      </div>

      <div v-if="loading" class="message">
        Loading course options...
      </div>

      <form v-else @submit.prevent="handleSubmit">
        <!-- Course name -->
        <div class="form-group">
          <label for="courseName">Course Name <span>*</span></label>
          <input
            id="courseName"
            v-model.trim="form.name"
            type="text"
            placeholder="Enter course name"
            required
          />
        </div>

        <!-- Level and course type -->
        <div class="form-row">
          <div class="form-group">
            <label for="levelType">Level Type <span>*</span></label>
            <select
              id="levelType"
              v-model.number="form.levelTypeId"
              required
            >
              <option :value="0" disabled>Select level</option>

              <option
                v-for="level in levelTypes"
                :key="level.id"
                :value="level.id"
              >
                {{ level.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="courseType">Course Type <span>*</span></label>
            <select
              id="courseType"
              v-model.number="form.courseTypeId"
              required
            >
              <option :value="0" disabled>Select course type</option>

              <option
                v-for="type in courseTypes"
                :key="type.id"
                :value="type.id"
              >
                {{ type.name }}
              </option>
            </select>
          </div>
        </div>
        <!-- Assign Teachers -->
<div class="form-group">
  <label>Assign Teachers</label>

  <div class="teacher-dropdown">

    <!-- Dropdown button -->
    <button
      type="button"
      class="teacher-dropdown-button"
      @click="showTeacherDropdown = !showTeacherDropdown"
    >
      <span>
        {{
          selectedTeacherIds.length > 0
            ? `${selectedTeacherIds.length} teacher(s) selected`
            : "Select teachers"
        }}
      </span>

      <span>{{ showTeacherDropdown ? "▲" : "▼" }}</span>
    </button>

    <!-- Dropdown content -->
    <div v-if="showTeacherDropdown" class="teacher-dropdown-content">

      <!-- Search teacher -->
      <input
        v-model="teacherSearch"
        type="text"
        placeholder="Search teacher..."
        class="teacher-search"
      />

      <!-- Teacher list -->
      <div
        v-for="teacher in filteredTeachers"
        :key="teacher.id"
        class="teacher-option"
      >
        <label>
          <input
            type="checkbox"
            :checked="selectedTeacherIds.includes(teacher.id)"
            @change="toggleTeacher(teacher.id)"
          />

          <span>{{ teacher.name }}</span>
        </label>
      </div>

      <div
        v-if="filteredTeachers.length === 0"
        class="no-teachers"
      >
        No teachers found.
      </div>

    </div>
  </div>

  <!-- Selected teachers -->
  <div
    v-if="selectedTeachers.length > 0"
    class="selected-teachers"
  >
    <span
      v-for="teacher in selectedTeachers"
      :key="teacher.id"
      class="teacher-tag"
    >
      {{ teacher.name }}

      <button
        type="button"
        @click="toggleTeacher(teacher.id)"
      >
        ×
      </button>
    </span>
  </div>
</div>

        <!-- Course schedule -->
        <div class="form-row">
          <div class="form-group">
            <label for="startTime">Start Time <span>*</span></label>
            <input
              id="startTime"
              v-model="form.startTime"
              type="time"
              required
            />
          </div>

          <div class="form-group">
            <label for="endTime">End Time <span>*</span></label>
            <input
              id="endTime"
              v-model="form.endTime"
              type="time"
              required
            />
          </div>
        </div>

        <!-- Tuition fee -->
        <div class="form-group">
          <label for="tuitionFee">Tuition Fee ($) <span>*</span></label>
          <input
            id="tuitionFee"
            v-model.number="form.tuitionFee"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter tuition fee"
            required
          />
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <!-- Form actions -->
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
            class="save-button"
            :disabled="saving || loading"
          >
            {{ saving ? "Saving..." : "Create Course" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.create-course-page {
  min-height: 100%;
  padding: 28px;
  background: #f5f9ff;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.page-header h1 {
  margin: 0;
  color: #23466d;
  font-size: 26px;
}

.page-header p {
  margin-top: 7px;
  color: #7a8da5;
  font-size: 14px;
}

.back-button {
  padding: 10px 15px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #3989ce;
  cursor: pointer;
}

.form-container {
  max-width: 850px;
  padding: 28px;
  background: white;
  border: 1px solid #e3edf8;
  border-radius: 12px;
}

.form-heading {
  margin-bottom: 25px;
  padding-bottom: 18px;
  border-bottom: 1px solid #edf1f6;
}

.form-heading h2 {
  margin: 0;
  color: #294968;
  font-size: 19px;
}

.form-heading p {
  margin: 7px 0 0;
  color: #8998aa;
  font-size: 13px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
}

.form-group label {
  color: #45617f;
  font-size: 14px;
  font-weight: 600;
}

.form-group label span {
  color: #e45b5b;
}

.form-group input,
.form-group select {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 13px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  outline: none;
  background: white;
  color: #36516e;
  font-size: 14px;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #3998e5;
  box-shadow: 0 0 0 3px #3998e51a;
}

.error-message {
  margin-bottom: 18px;
  padding: 12px;
  border-radius: 7px;
  background: #fff0f0;
  color: #d34b4b;
  font-size: 13px;
}

.message {
  padding: 30px;
  text-align: center;
  color: #7a8da5;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 15px;
  padding-top: 20px;
  border-top: 1px solid #edf1f6;
}

.cancel-button,
.save-button {
  padding: 11px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.cancel-button {
  background: #edf2f7;
  color: #64748b;
}

.save-button {
  background: #3998e5;
  color: white;
}

.save-button:hover {
  background: #267fc9;
}

.save-button:disabled,
.cancel-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 650px) {
  .create-course-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
  }

  .form-container {
    padding: 18px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

}

.teacher-dropdown {
  position: relative;
  width: 100%;
}

.teacher-dropdown-button {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 13px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #36516e;
  font-size: 14px;
  cursor: pointer;
}

.teacher-dropdown-content {
  margin-top: 5px;
  padding: 10px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  max-height: 220px;
  overflow-y: auto;
}

.teacher-search {
  width: 100%;
  box-sizing: border-box;
  padding: 10px;
  margin-bottom: 8px;
  border: 1px solid #dce7f3;
  border-radius: 6px;
  outline: none;
}

.teacher-option {
  padding: 9px;
  border-radius: 6px;
}

.teacher-option:hover {
  background: #f0f7ff;
}

.teacher-option label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  color: #36516e;
  font-size: 14px;
}

.teacher-option input {
  width: auto;
  cursor: pointer;
}

.selected-teachers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.teacher-tag {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border-radius: 6px;
  background: #e8f4ff;
  color: #247bb8;
  font-size: 13px;
}

.teacher-tag button {
  border: none;
  background: transparent;
  color: #247bb8;
  font-size: 17px;
  cursor: pointer;
}

.no-teachers {
  padding: 12px;
  text-align: center;
  color: #8998aa;
  font-size: 13px;
}
</style>

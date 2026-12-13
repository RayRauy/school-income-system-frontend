
<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { CourseModel } from "@/model/course.model";
import {
  getAllCourses,
  deleteCourse,
  updateCourseStatus,
} from "@/api/course";

const router = useRouter();

// Course data
const courses = ref<CourseModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");

// Search and filter
const searchQuery = ref("");
const selectedStatus = ref("all");

// Course statistics
const totalCourses = computed(() => courses.value.length);

const activeCourses = computed(
  () => courses.value.filter((course) => course.status).length,
);

const inactiveCourses = computed(
  () => courses.value.filter((course) => !course.status).length,
);

// Filter courses by name and status
const filteredCourses = computed(() => {
  return courses.value.filter((course) => {
    const matchesSearch = course.name
      .toLowerCase()
      .includes(searchQuery.value.toLowerCase());

    const matchesStatus =
      selectedStatus.value === "all" ||
      (selectedStatus.value === "active" && course.status) ||
      (selectedStatus.value === "inactive" && !course.status);

    return matchesSearch && matchesStatus;
  });
});

// Fetch courses from backend
const fetchCourses = async () => {
  loading.value = true;
  errorMessage.value = "";

  // try {
  //   courses.value = await getAllCourses();
  // } catch (error) {
  //   console.error("Failed to fetch courses:", error);
  //   errorMessage.value = "Unable to load courses. Please try again.";
  // } finally {
  //   loading.value = false;
  // }
  try {
  const result = await getAllCourses();

  console.log("API result:", result);
  console.log("Is array:", Array.isArray(result));

  courses.value = result;
} catch (error) {
  console.error("Failed to fetch courses:", error);
  errorMessage.value = "Unable to load courses. Please try again.";
} finally {
  loading.value = false;
}
};

// Navigate to create page
const goToCreate = () => {
  router.push("/course/create");
};

// Navigate to update page
const goToUpdate = (id: number) => {
  router.push(`/course/${id}/edit`);
};

// Delete a course
const handleDelete = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this course?")) {
    return;
  }

  try {
    await deleteCourse(id);
    await fetchCourses();
    // window.alert("Course deleted successfully.");
  } catch (error) {
    console.error("Failed to delete course:", error);
    // window.alert("Unable to delete course.");
  }
};

// Change course status
const handleStatusChange = async (course: CourseModel) => {
  try {
    await updateCourseStatus(course.id, {
      status: !course.status,
    });

    await fetchCourses();
  } catch (error) {
    console.error("Failed to update course status:", error);
    window.alert("Unable to update course status.");
  }
};

// Load courses when page opens
onMounted(fetchCourses);
</script>

<template>
  <div class="course-page">
    <!-- Page heading -->
    <div class="page-header">
      <div>
        <h1>Course Management</h1>
        <p>Manage your courses and tuition information.</p>
      </div>

      <button class="add-button" @click="goToCreate">
        <span>+</span> Add Course
      </button>
    </div>

    <!-- Course statistics -->
    <div class="statistics">
      <div class="stat-card">
        <div class="stat-icon blue">📚</div>
        <div>
          <p>Total Courses</p>
          <h2>{{ totalCourses }}</h2>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">✓</div>
        <div>
          <p>Active Courses</p>
          <h2>{{ activeCourses }}</h2>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon gray">○</div>
        <div>
          <p>Inactive Courses</p>
          <h2>{{ inactiveCourses }}</h2>
        </div>
      </div>
    </div>

    <!-- Search and status filter -->
    <div class="filter-section">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search course name..."
        class="search-input"
      />

      <select v-model="selectedStatus" class="status-filter">
        <option value="all">All Courses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>

    <!-- Course table -->
    <div class="table-container">
      <div v-if="loading" class="message">
        Loading courses...
      </div>

      <div v-else-if="errorMessage" class="message error">
        {{ errorMessage }}
        <button class="retry-button" @click="fetchCourses">
          Try Again
        </button>
      </div>

      <div v-else-if="filteredCourses.length === 0" class="message">
        No courses found.
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>#</th>
            <th>Course Name</th>
            <th>Level</th>
            <th>Course Type</th>
            <th>Schedule</th>
            <th>Duration</th>
            <th>Tuition Fee</th>
            <th>Teacher</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(course, index) in filteredCourses" :key="course.id">
            <td>{{ index + 1 }}</td>

            <td class="course-name">{{ course.name }}</td>

            <td>{{ course.levelTypeName }}</td>

            <td>{{ course.courseTypeName }}</td>

            <td>
              {{ course.startTime }} - {{ course.endTime }}
            </td>

            <td>{{ course.duration }} min</td>

            <td class="fee">
              ${{ Number(course.tuitionFee).toFixed(2) }}
            </td>

            <td>
              <span v-if="course.teachers?.length">
                {{ course.teachers.map((teacher) => teacher.name).join(", ") }}
              </span>
              <span v-else class="no-teacher">Not assigned</span>
            </td>

            <td>
              <span
                class="status-badge"
                :class="course.status ? 'active' : 'inactive'"
              >
                {{ course.status ? "Active" : "Inactive" }}
              </span>
            </td>

            <td>
              <div class="action-buttons">
                <button
                  class="action-button edit"
                  title="Edit course"
                  @click="goToUpdate(course.id)"
                >
                  Edit
                </button>

                <button
                  class="action-button toggle"
                  :title="course.status ? 'Deactivate' : 'Activate'"
                  @click="handleStatusChange(course)"
                >
                  {{ course.status ? "Disable" : "Enable" }}
                </button>

                <button
                  class="action-button delete"
                  title="Delete course"
                  @click="handleDelete(course.id)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.course-page {
  padding: 28px;
  min-height: 100%;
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
  margin: 7px 0 0;
  color: #7a8da5;
  font-size: 14px;
}

.add-button {
  background: #3998e5;
  color: white;
  border: none;
  padding: 11px 18px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.add-button:hover {
  background: #267fc9;
}

.statistics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e3edf8;
}

.stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 20px;
}

.stat-icon.blue {
  background: #e4f2ff;
  color: #2988d4;
}

.stat-icon.green {
  background: #e4f8ed;
  color: #26975b;
}

.stat-icon.gray {
  background: #edf0f4;
  color: #718096;
}

.stat-card p {
  margin: 0 0 6px;
  color: #8190a4;
  font-size: 13px;
}

.stat-card h2 {
  margin: 0;
  color: #294968;
  font-size: 23px;
}

.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.search-input,
.status-filter {
  padding: 11px 14px;
  border: 1px solid #dce7f3;
  border-radius: 8px;
  background: white;
  color: #36516e;
  outline: none;
  font-size: 14px;
}

.search-input {
  width: 300px;
}

.search-input:focus,
.status-filter:focus {
  border-color: #3998e5;
}

.table-container {
  background: white;
  border: 1px solid #e3edf8;
  border-radius: 12px;
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 1100px;
  border-collapse: collapse;
  text-align: left;
}

th {
  background: #edf5ff;
  color: #56718f;
  font-size: 12px;
  font-weight: 600;
  padding: 15px 13px;
  white-space: nowrap;
}

td {
  padding: 15px 13px;
  border-bottom: 1px solid #edf1f6;
  color: #53677f;
  font-size: 13px;
}

tbody tr:hover {
  background: #f8fbff;
}

.course-name {
  color: #2c5f91;
  font-weight: 600;
}

.fee {
  color: #2684c9;
  font-weight: 600;
  white-space: nowrap;
}

.no-teacher {
  color: #9aa7b5;
  font-style: italic;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.status-badge.active {
  background: #e5f7ed;
  color: #21834c;
}

.status-badge.inactive {
  background: #edf0f4;
  color: #748094;
}

.action-buttons {
  display: flex;
  gap: 6px;
}

.action-button {
  padding: 6px 9px;
  border: none;
  border-radius: 5px;
  font-size: 11px;
  cursor: pointer;
}

.action-button.edit {
  background: #e7f2ff;
  color: #267dc1;
}

.action-button.toggle {
  background: #fff4df;
  color: #a87319;
}

.action-button.delete {
  background: #ffebeb;
  color: #d34b4b;
}

.message {
  padding: 35px;
  text-align: center;
  color: #7a8da5;
}

.message.error {
  color: #d34b4b;
}

.retry-button {
  margin-left: 10px;
  padding: 7px 12px;
  border: none;
  border-radius: 6px;
  background: #3998e5;
  color: white;
  cursor: pointer;
}

@media (max-width: 768px) {
  .course-page {
    padding: 16px;
  }

  .statistics {
    grid-template-columns: 1fr;
  }

  .page-header {
    align-items: flex-start;
    gap: 15px;
    flex-direction: column;
  }

  .filter-section {
    flex-direction: column;
  }

  .search-input {
    width: auto;
  }
}
</style>

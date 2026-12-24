
<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import type { TeacherModel } from "@/model/teacher.model";
import {
  getAllTeachers,
  deleteTeacher,
  updateTeacherStatus,
} from "@/api/teacher";

const router = useRouter();

// Teacher data
const teachers = ref<TeacherModel[]>([]);
const loading = ref(false);
const errorMessage = ref("");

// Search and filters
const searchQuery = ref("");
const selectedGender = ref("all");
const selectedStatus = ref("all");

// Statistics
const totalTeachers = computed(() => teachers.value.length);

const activeTeachers = computed(
  () => teachers.value.filter((teacher) => teacher.status).length,
);

const inactiveTeachers = computed(
  () => teachers.value.filter((teacher) => !teacher.status).length,
);

// Filter teachers
const filteredTeachers = computed(() => {
  return teachers.value.filter((teacher) => {
    const matchesSearch =
      teacher.name.toLowerCase().includes(searchQuery.value.toLowerCase());

    const matchesGender =
      selectedGender.value === "all" ||
      teacher.gender?.toLowerCase() === selectedGender.value;

    const matchesStatus =
      selectedStatus.value === "all" ||
      (selectedStatus.value === "active" && teacher.status) ||
      (selectedStatus.value === "inactive" && !teacher.status);

    return matchesSearch && matchesGender && matchesStatus;
  });
});

// Fetch teachers
const fetchTeachers = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    teachers.value = await getAllTeachers();
  } catch (error) {
    console.error("Failed to fetch teachers:", error);
    errorMessage.value = "Unable to load teachers. Please try again.";
  } finally {
    loading.value = false;
  }
};

// Navigate to create
const goToCreate = () => {
  router.push("/teacher/create");
};

// Navigate to update
const goToUpdate = (id: number) => {
  router.push(`/teacher/${id}/edit`);
};

// Delete teacher
const handleDelete = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this teacher?")) {
    return;
  }

  try {
    await deleteTeacher(id);
    await fetchTeachers();
  } catch (error) {
    console.error("Failed to delete teacher:", error);
    window.alert("Unable to delete teacher.");
  }
};

// Change teacher status
const handleStatusChange = async (teacher: TeacherModel) => {
  try {
    await updateTeacherStatus(teacher.id, {
      status: !teacher.status,
    });

    await fetchTeachers();
  } catch (error) {
    console.error("Failed to update teacher status:", error);
    window.alert("Unable to update teacher status.");
  }
};

// Load data
onMounted(fetchTeachers);
</script>

<template>
  <div class="teacher-page">
    <div class="page-header">
      <div>
        <h1>Teacher Management</h1>
        <p>Manage your teachers and their information.</p>
      </div>

      <button class="add-button" @click="goToCreate">
        <span>+</span> Add Teacher
      </button>
    </div>

    <!-- Statistics -->
    <div class="statistics">
      <div class="stat-card">
        <div class="stat-icon blue">👨‍🏫</div>
        <div>
          <p>Total Teachers</p>
          <h2>{{ totalTeachers }}</h2>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">✓</div>
        <div>
          <p>Active Teachers</p>
          <h2>{{ activeTeachers }}</h2>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon gray">○</div>
        <div>
          <p>Inactive Teachers</p>
          <h2>{{ inactiveTeachers }}</h2>
        </div>
      </div>
    </div>

    <!-- Search and filters -->
    <div class="filter-section">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search teacher name..."
        class="search-input"
      />

      <select v-model="selectedGender" class="status-filter">
        <option value="all">All Gender</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>

      <select v-model="selectedStatus" class="status-filter">
        <option value="all">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    </div>

    <!-- Teacher table -->
    <div class="table-container">
      <div v-if="loading" class="message">
        Loading teachers...
      </div>

      <div v-else-if="errorMessage" class="message error">
        {{ errorMessage }}
        <button class="retry-button" @click="fetchTeachers">
          Try Again
        </button>
      </div>

      <div v-else-if="filteredTeachers.length === 0" class="message">
        No teachers found.
      </div>

      <table v-else>
        <thead>
          <tr>
            <th>#</th>
            <th>Teacher Name</th>
            <th>Gender</th>
            <th>Date of Birth</th>
            <th>Phone</th>
            <th>Address</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(teacher, index) in filteredTeachers"
            :key="teacher.id"
          >
            <td>{{ index + 1 }}</td>
            <td class="teacher-name">{{ teacher.name }}</td>
            <td>{{ teacher.gender || "-" }}</td>
            <td>{{ teacher.dateOfBirth || "-" }}</td>
            <td>{{ teacher.phone || "-" }}</td>
            <td>{{ teacher.address || "-" }}</td>

            <td>
              <span
                class="status-badge"
                :class="teacher.status ? 'active' : 'inactive'"
              >
                {{ teacher.status ? "Active" : "Inactive" }}
              </span>
            </td>

            <td>
              <div class="action-buttons">
                <button
                  class="action-button edit"
                  title="Edit teacher"
                  @click="goToUpdate(teacher.id)"
                >
                  Edit
                </button>

                <button
                  class="action-button toggle"
                  :title="teacher.status ? 'Deactivate' : 'Activate'"
                  @click="handleStatusChange(teacher)"
                >
                  {{ teacher.status ? "Disable" : "Enable" }}
                </button>

                <button
                  class="action-button delete"
                  title="Delete teacher"
                  @click="handleDelete(teacher.id)"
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
.teacher-page {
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

.teacher-name {
  color: #2c5f91;
  font-weight: 600;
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
  .teacher-page {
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

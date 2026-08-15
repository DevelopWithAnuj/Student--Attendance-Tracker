const { default: axios } = require("axios");

const handleApiCall = async (axiosCall) => {
  try {
    const response = await axiosCall();
    return response;
  } catch (error) {
    let errorMessage = "An unexpected error occurred.";
    if (error.response) {
      const status = error.response.status;
      switch (status) {
        case 400:
          errorMessage = error.response.data?.error || "Bad request. Please check your data.";
          break;
        case 401:
          errorMessage = "Your session has expired. Please login again.";
          break;
        case 403:
          errorMessage = "You don't have permission to perform this action.";
          break;
        case 404:
          errorMessage = "The requested resource was not found.";
          break;
        case 409:
          errorMessage = error.response.data?.error || "This record already exists.";
          break;
        case 422:
          errorMessage = "Validation error. Please check your inputs.";
          break;
        case 500:
          errorMessage = "The server is currently down. Please try again later.";
          break;
        default:
          errorMessage = `Error ${status}: ${error.response.data?.error || "Something went wrong."}`;
      }
    } else if (error.request) {
      errorMessage = "No response from server. Check your internet connection.";
    } else {
      errorMessage = error.message;
    }
    
    // Attach descriptive message to the error object before re-throwing
    error.message = errorMessage;
    console.error("API Error mapped:", errorMessage);
    throw error; // Re-throw with descriptive message
  }
};

const GetAllCourses = () => handleApiCall(() => axios.get("/api/course"));
const CreateCourse = (data) => handleApiCall(() => axios.post("/api/course", data));
const UpdateCourse = (data) => handleApiCall(() => axios.put("/api/course", data));
const DeleteCourse = (id) => handleApiCall(() => axios.delete("/api/course", { data: { id } }));

const GetAllBranches = () => handleApiCall(() => axios.get("/api/branch"));
const CreateBranch = (data) => handleApiCall(() => axios.post("/api/branch", data));
const UpdateBranch = (data) => handleApiCall(() => axios.put("/api/branch", data));
const DeleteBranch = (id) => handleApiCall(() => axios.delete("/api/branch", { data: { id } }));

const GetAllYears = () => handleApiCall(() => axios.get("/api/year"));
const CreateYear = (data) => handleApiCall(() => axios.post("/api/year", data));
const UpdateYear = (data) => handleApiCall(() => axios.put("/api/year", data));
const DeleteYear = (id) => handleApiCall(() => axios.delete("/api/year", { data: { id } }));

const CreateNewStudent = (data) => handleApiCall(() => axios.post("/api/student", data));
const GetAllStudents = (branch, course, year) => {
  const params = new URLSearchParams();
  if (branch) params.append("branch", branch);
  if (course) params.append("course", course);
  if (year) params.append("year", year);
  return handleApiCall(() => axios.get("/api/student", { params: params }));
};
const GetAttendanceList = (courses, branches, years, month) => {
  return handleApiCall(() => axios.get("/api/attendance", {
    params: {
      course: courses,
      branch: branches,
      year: years,
      month: month,
    },
  }));
};

const takeAttendance = (data) => handleApiCall(() => axios.post("/api/attendance", data));
const takeBulkAttendance = (data) => handleApiCall(() => axios.post("/api/attendance/batch", data));

const DeleteStudentRecord = (id) => handleApiCall(() => axios.delete(`/api/student?id=${id}`));
const UpdateStudent = (id, data) => handleApiCall(() => axios.put(`/api/student?id=${id}`, data));
const GetDashboardSummary = (course, branch, year, month) => {
  return handleApiCall(() => axios.get("/api/dashboard", {
    params: {
      course: course,
      branch: branch,
      year: year,
      month: month,
    },
  }));
};

const GetAttendanceTrend = (course, branch, year, month) => {
  return handleApiCall(() => axios.get("/api/attendance/trend", {
    params: {
      course: course,
      branch: branch,
      year: year,
      month: month,
    },
  }));
};

const GetCurrentUser = () => handleApiCall(() => axios.get("/api/me"));
const GetUsers = () => handleApiCall(() => axios.get("/api/users"));
const UpdateUserRole = (data) => handleApiCall(() => axios.put("/api/users", data));

export default {
  GetAllCourses,
  CreateCourse,
  UpdateCourse,
  DeleteCourse,
  GetAllBranches,
  CreateBranch,
  UpdateBranch,
  DeleteBranch,
  GetAllYears,
  CreateYear,
  UpdateYear,
  DeleteYear,
  CreateNewStudent,
  GetAllStudents,
  DeleteStudentRecord,
  UpdateStudent,
  GetAttendanceList,
  takeAttendance,
  takeBulkAttendance,
  GetDashboardSummary,
  GetAttendanceTrend,
  GetCurrentUser,
  GetUsers,
  UpdateUserRole,
};

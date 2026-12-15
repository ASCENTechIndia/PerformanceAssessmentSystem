const express = require("express");
const {
  getTaskTypeDropdown,
  getParentTaskDropdown,
  AOPT_TASK_INSUPD,
  AOPT_TASKSTATUS_INSUPD,
  getUlbDropdown,
  getTaskList,
  getStatusConfigList,
  getEmployeeMappingList,
  AOPT_TASKASSIGNMENT_INSUPD,
  getEmpDropdown,
  getStatusDropdown,
  getMyTaskList,
  AOPT_TASK_PROGRESS_upd,
  getTaskStatusList,
  getAttachmentDetails,
  getTaskAssignList,
  getHierarchyViewData,
  getAssignImage,
  getEmployeeListByUlb,
  getTaskAssignmentReport,
  getProgressMonitoringReport,
  getPendingTaskReport,
  getTaskStats,
  getTaskOverdueStats,
  getMonthlyTaskStats,
} = require("../../controllers/PerformanceTracking/taskManagementController");
const {
  aoptTaskInsUpdSchema,
  aoptTaskStatusInsUpdSchema,
  aoptTaskAssignmentInsUpdSchema,
  aoptTaskProgressUpdSchema,
} = require("../../validators/schemas/taskManagementSchema");
const { validate } = require("../../validators/validate");

const router = express.Router();

// Create Task
router.get("/getTaskTypeDropdown", getTaskTypeDropdown);
router.get("/getParentTaskDropdown", getParentTaskDropdown);
router.post(
  "/AOPT_TASK_INSUPD",
  validate(aoptTaskInsUpdSchema),
  AOPT_TASK_INSUPD,
);
router.get("/getUlbDropdown", getUlbDropdown);
router.post(
  "/AOPT_TASKSTATUS_INSUPD",
  validate(aoptTaskStatusInsUpdSchema),
  AOPT_TASKSTATUS_INSUPD,
);
router.get("/getTaskList", getTaskList);
router.get("/getStatusConfigList", getStatusConfigList);
router.get("/getEmployeeMappingList", getEmployeeMappingList);
router.post(
  "/AOPT_TASKASSIGNMENT_INSUPD",
  validate(aoptTaskAssignmentInsUpdSchema),
  AOPT_TASKASSIGNMENT_INSUPD,
);
router.get("/getEmpDropdown", getEmpDropdown);
router.get("/getStatusDropdown", getStatusDropdown);
router.get("/getMyTaskList", getMyTaskList);
router.post(
  "/AOPT_TASK_PROGRESS_upd",
  validate(aoptTaskProgressUpdSchema),
  AOPT_TASK_PROGRESS_upd,
);
router.get("/getTaskStatusList", getTaskStatusList);
router.get("/getAttachmentDetails", getAttachmentDetails);
router.get("/getTaskAssignList", getTaskAssignList);
router.get("/getHierarchyViewData", getHierarchyViewData);
router.get("/getAssignImage", getAssignImage);
router.get("/getEmployeeListByUlb", getEmployeeListByUlb);
router.get("/getTaskAssignmentReport", getTaskAssignmentReport);
router.get("/getProgressMonitoringReport", getProgressMonitoringReport);
router.get("/getPendingTaskReport", getPendingTaskReport);
router.get("/getTaskStats", getTaskStats);
router.get("/getTaskOverdueStats", getTaskOverdueStats);
router.get("/getMonthlyTaskStats", getMonthlyTaskStats);

module.exports = router;

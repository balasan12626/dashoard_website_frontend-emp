import { apiRequest } from './apiClient';

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
const TASKS_BASE = BASE + '/tasks';

async function request(url, options = {}) {
  return apiRequest(url, options);
}

// GET /tasks/my-tasks -> { data: Assignment[] }
// Each row: task_assignments.* (id, task_id, status, due_date, assigned_date, ...) + title, description, priority.
export async function getMyTasks(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, v);
  });
  const q = qs.toString();
  return request(TASKS_BASE + '/my-tasks' + (q ? '?' + q : ''));
}

// PATCH /tasks/my-tasks/:assignmentId/status { status: in_progress | completed | rejected }
export async function updateMyTaskStatus(assignmentId, status) {
  return request(TASKS_BASE + '/my-tasks/' + encodeURIComponent(assignmentId) + '/status', {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

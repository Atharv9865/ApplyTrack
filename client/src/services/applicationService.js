import api from './api';

export async function getApplications(params = {}) {
  const cleanParams = {};

  if (params.search && params.search.trim()) {
    cleanParams.search = params.search.trim();
  }
  if (params.status && params.status !== 'All') {
    cleanParams.status = params.status;
  }
  if (params.jobType && params.jobType !== 'All') {
    cleanParams.jobType = params.jobType;
  }
  if (params.sort) {
    cleanParams.sort = params.sort;
  }

  const response = await api.get('/applications', { params: cleanParams });
  return response.data.data.applications;
}

export async function getApplicationStats() {
  const response = await api.get('/applications/stats');
  return response.data.data;
}

export async function getApplicationById(id) {
  const response = await api.get(`/applications/${id}`);
  return response.data.data.application;
}

export async function createApplication(payload) {
  const response = await api.post('/applications', payload);
  return response.data.data.application;
}

export async function updateApplication(id, payload) {
  const response = await api.put(`/applications/${id}`, payload);
  return response.data.data.application;
}

export async function deleteApplication(id) {
  const response = await api.delete(`/applications/${id}`);
  return response.data.data;
}

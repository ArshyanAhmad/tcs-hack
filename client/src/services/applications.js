import api from './api';

export const searchApplications = async ({ branch, topic }) => {
  const response = await api.post('/search', { branch, topic });
  return response.data;
};

export const getApplications = async () => {
  const response = await api.get('/applications');
  return response.data;
};

export const createApplication = async ({
  title,
  branch,
  description,
  ai_technique,
}) => {
  const response = await api.post('/applications', {
    title,
    branch,
    description,
    ai_technique,
  });
  return response.data;
};

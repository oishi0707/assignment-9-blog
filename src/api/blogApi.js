import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchBlogs() {
  const response = await api.get('/blogs?_sort=createdAt&_order=desc');
  return response.data;
}

export async function createBlog(blogData) {
  const response = await api.post('/blogs', blogData);
  return response.data;
}

export async function updateBlog(blogId, blogData) {
  const response = await api.put(`/blogs/${encodeURIComponent(blogId)}`, {
    ...blogData,
    id: blogId,
  });
  return response.data;
}

export async function deleteBlog(blogId) {
  const response = await api.delete(`/blogs/${encodeURIComponent(blogId)}`);
  return response.data;
}

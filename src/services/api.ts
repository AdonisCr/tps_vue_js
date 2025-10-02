import axios from 'axios';
import type { Post, CreatePostDto, UpdatePostDto } from '../types/post';

const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const postsApi = {
  getAllPosts: async (): Promise<Post[]> => {
    const response = await apiClient.get<Post[]>('/posts');
    return response.data;
  },

  getPostById: async (id: number): Promise<Post> => {
    const response = await apiClient.get<Post>(`/posts/${id}`);
    return response.data;
  },

  createPost: async (post: CreatePostDto): Promise<Post> => {
    const response = await apiClient.post<Post>('/posts', post);
    return response.data;
  },

  updatePost: async (id: number, post: UpdatePostDto): Promise<Post> => {
    const response = await apiClient.put<Post>(`/posts/${id}`, post);
    return response.data;
  },

  deletePost: async (id: number): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },
};

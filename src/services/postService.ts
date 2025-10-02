import { postsApi } from './api';
import type { Post, CreatePostDto, UpdatePostDto } from '../types/post';

const LOCAL_STORAGE_KEY = 'local_posts';

interface LocalPost extends Post {
  isLocal: boolean;
  imageUrl?: string;
}

const getRandomImage = (): string => {
  const images = [
    'https://images.pexels.com/photos/1591056/pexels-photo-1591056.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1509428/pexels-photo-1509428.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1542252/pexels-photo-1542252.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1563356/pexels-photo-1563356.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1174952/pexels-photo-1174952.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1323550/pexels-photo-1323550.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1546901/pexels-photo-1546901.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1433052/pexels-photo-1433052.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1545743/pexels-photo-1545743.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1590549/pexels-photo-1590549.jpeg?auto=compress&cs=tinysrgb&w=800',
  ];
  return images[Math.floor(Math.random() * images.length)];
};

const getLocalPosts = (): LocalPost[] => {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const saveLocalPosts = (posts: LocalPost[]): void => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(posts));
};

export const postService = {
  getAllPosts: async (): Promise<LocalPost[]> => {
    const apiPosts = await postsApi.getAllPosts();
    const localPosts = getLocalPosts();

    const apiPostsWithImages: LocalPost[] = apiPosts.map((post) => ({
      ...post,
      isLocal: false,
      imageUrl: getRandomImage(),
    }));

    return [...localPosts, ...apiPostsWithImages].sort((a, b) => b.id - a.id);
  },

  getPostById: async (id: number): Promise<LocalPost | null> => {
    const localPosts = getLocalPosts();
    const localPost = localPosts.find((p) => p.id === id);

    if (localPost) {
      return localPost;
    }

    try {
      const apiPost = await postsApi.getPostById(id);
      return {
        ...apiPost,
        isLocal: false,
        imageUrl: getRandomImage(),
      };
    } catch {
      return null;
    }
  },

  createPost: async (post: CreatePostDto): Promise<LocalPost> => {
    const localPosts = getLocalPosts();
    const maxId = Math.max(
      ...localPosts.map((p) => p.id),
      1000
    );

    const newPost: LocalPost = {
      id: maxId + 1,
      userId: post.userId,
      title: post.title,
      body: post.body,
      isLocal: true,
      imageUrl: getRandomImage(),
    };

    localPosts.unshift(newPost);
    saveLocalPosts(localPosts);

    return newPost;
  },

  updatePost: async (id: number, post: UpdatePostDto): Promise<LocalPost | null> => {
    const localPosts = getLocalPosts();
    const index = localPosts.findIndex((p) => p.id === id);

    if (index !== -1) {
      localPosts[index] = {
        ...localPosts[index],
        title: post.title,
        body: post.body,
      };
      saveLocalPosts(localPosts);
      return localPosts[index];
    }

    try {
      const apiPost = await postsApi.getPostById(id);
      const updatedPost: LocalPost = {
        ...apiPost,
        title: post.title,
        body: post.body,
        isLocal: true,
        imageUrl: getRandomImage(),
      };

      localPosts.unshift(updatedPost);
      saveLocalPosts(localPosts);

      return updatedPost;
    } catch {
      return null;
    }
  },

  deletePost: async (id: number): Promise<boolean> => {
    const localPosts = getLocalPosts();
    const index = localPosts.findIndex((p) => p.id === id);

    if (index !== -1) {
      localPosts.splice(index, 1);
      saveLocalPosts(localPosts);
      return true;
    }

    try {
      await postsApi.deletePost(id);
      return true;
    } catch {
      return false;
    }
  },
};

export type { LocalPost };

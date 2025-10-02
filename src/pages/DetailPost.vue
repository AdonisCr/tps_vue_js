<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { postService } from '../services/postService';
import type { LocalPost } from '../services/postService';

const router = useRouter();
const route = useRoute();
const post = ref<LocalPost | null>(null);
const loading = ref(false);
const error = ref<string>('');

const loadPost = async () => {
  const id = Number(route.params.id);
  if (isNaN(id)) {
    error.value = 'ID de post invalide';
    return;
  }

  loading.value = true;
  error.value = '';
  try {
    post.value = await postService.getPostById(id);
    if (!post.value) {
      error.value = 'Post introuvable';
    }
  } catch (err) {
    error.value = 'Erreur lors du chargement du post';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push('/');
};

const goToEdit = () => {
  if (post.value) {
    router.push(`/posts/${post.value.id}/modifier`);
  }
};

const deletePost = async () => {
  if (!post.value) return;
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce post ?')) return;

  try {
    await postService.deletePost(post.value.id);
    router.push('/');
  } catch (err) {
    error.value = 'Erreur lors de la suppression du post';
    console.error(err);
  }
};

const formatDate = (id: number): string => {
  const date = new Date(Date.now() - id * 60000);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

onMounted(() => {
  loadPost();
});
</script>

<template>
  <div class="detail-post">
    <div class="container">
      <button class="btn-back" @click="goBack">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Retour à l'accueil
      </button>

      <div v-if="loading" class="loading-state">
        <div class="spinner-large"></div>
        <p>Chargement du post...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <h2>{{ error }}</h2>
        <button class="btn-retry" @click="loadPost">Réessayer</button>
      </div>

      <article v-else-if="post" class="post-detail">
        <div class="post-image-container">
          <img :src="post.imageUrl" :alt="post.title" class="post-image" />
          <div v-if="post.isLocal" class="badge-local">Post Local</div>
        </div>

        <div class="post-content">
          <div class="post-meta">
            <div class="meta-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>{{ formatDate(post.id) }}</span>
            </div>
            <div class="meta-item">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <span>Auteur #{{ post.userId }}</span>
            </div>
          </div>

          <h1 class="post-title">{{ post.title }}</h1>

          <div class="post-body">
            <p>{{ post.body }}</p>
          </div>

          <div class="post-actions">
            <button class="btn btn-edit" @click="goToEdit">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Modifier
            </button>

            <button class="btn btn-delete" @click="deletePost">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2">
                <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
              Supprimer
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.detail-post {
  min-height: 100vh;
  background-color: #f7fafc;
  padding: 2rem 1rem;
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background-color: white;
  color: #4a5568;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 2rem;
}

.btn-back:hover {
  background-color: #f7fafc;
  border-color: #cbd5e0;
  transform: translateX(-4px);
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner-large {
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-state p,
.error-state h2 {
  color: #718096;
  font-size: 1.125rem;
  margin: 1rem 0;
}

.error-state svg {
  color: #fc8181;
  margin-bottom: 1rem;
}

.btn-retry {
  margin-top: 1.5rem;
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-retry:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.post-detail {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.post-image-container {
  position: relative;
  width: 100%;
  padding-top: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.post-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.badge-local {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
  border-radius: 24px;
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.post-content {
  padding: 2.5rem;
}

.post-meta {
  display: flex;
  gap: 2rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #718096;
  font-size: 0.95rem;
}

.meta-item svg {
  flex-shrink: 0;
}

.post-title {
  margin: 0 0 2rem 0;
  font-size: 2.5rem;
  font-weight: 700;
  color: #1a202c;
  line-height: 1.2;
  text-transform: capitalize;
}

.post-body {
  padding: 2rem 0;
  border-top: 2px solid #edf2f7;
  border-bottom: 2px solid #edf2f7;
  margin-bottom: 2rem;
}

.post-body p {
  margin: 0;
  color: #4a5568;
  font-size: 1.125rem;
  line-height: 1.8;
}

.post-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 150px;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.btn-edit {
  background: linear-gradient(135deg, #f6ad55 0%, #ffc798 100%);
  color: white;
}

.btn-delete {
  background: linear-gradient(135deg, #fc8181 0%, #f77b7b 100%);
  color: white;
}

@media (max-width: 768px) {
  .post-content {
    padding: 1.5rem;
  }

  .post-title {
    font-size: 1.75rem;
  }

  .post-body p {
    font-size: 1rem;
  }

  .post-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }

  .post-meta {
    gap: 1rem;
  }
}
</style>

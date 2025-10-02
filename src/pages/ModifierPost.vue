<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import FormulairePost from '../components/FormulairePost.vue';
import { postService } from '../services/postService';
import type { LocalPost } from '../services/postService';

const router = useRouter();
const route = useRoute();
const post = ref<LocalPost | null>(null);
const loading = ref(false);
const loadingPost = ref(false);
const error = ref<string>('');
const success = ref(false);

const loadPost = async () => {
  const id = Number(route.params.id);
  if (isNaN(id)) {
    error.value = 'ID de post invalide';
    return;
  }

  loadingPost.value = true;
  try {
    post.value = await postService.getPostById(id);
    if (!post.value) {
      error.value = 'Post introuvable';
    }
  } catch (err) {
    error.value = 'Erreur lors du chargement du post';
    console.error(err);
  } finally {
    loadingPost.value = false;
  }
};

const handleSubmit = async (data: { title: string; body: string }) => {
  if (!post.value) return;

  loading.value = true;
  error.value = '';
  success.value = false;

  try {
    await postService.updatePost(post.value.id, data);
    success.value = true;

    setTimeout(() => {
      router.push('/');
    }, 1500);
  } catch (err) {
    error.value = 'Erreur lors de la mise à jour du post';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const handleCancel = () => {
  router.push('/');
};

onMounted(() => {
  loadPost();
});
</script>

<template>
  <div class="modifier-post">
    <div class="container">
      <button class="btn-back" @click="handleCancel">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        Retour à l'accueil
      </button>

      <div class="page-header">
        <div class="header-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </div>
        <div>
          <h1 class="page-title">Modifier le post</h1>
          <p class="page-subtitle">Mettez à jour votre contenu</p>
        </div>
      </div>

      <div v-if="loadingPost" class="loading-state">
        <div class="spinner-large"></div>
        <p>Chargement du post...</p>
      </div>

      <template v-else>
        <div v-if="success" class="success-message">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Post mis à jour avec succès ! Redirection en cours...</span>
        </div>

        <div v-if="error" class="error-message">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <span>{{ error }}</span>
        </div>

        <FormulairePost
          v-if="post"
          :post="post"
          :loading="loading"
          @submit="handleSubmit"
          @cancel="handleCancel"
        />
      </template>
    </div>
  </div>
</template>

<style scoped>
.modifier-post {
  min-height: 100vh;
  background-color: #f7fafc;
  padding: 2rem 1rem;
}

.container {
  max-width: 800px;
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

.page-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.header-icon {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f6ad55 0%, #ed8936 100%);
  color: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(246, 173, 85, 0.3);
}

.page-title {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  line-height: 1.2;
}

.page-subtitle {
  margin: 0.5rem 0 0 0;
  color: #718096;
  font-size: 1.125rem;
}

.loading-state {
  text-align: center;
  padding: 4rem 2rem;
}

.spinner-large {
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #f6ad55;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-state p {
  color: #718096;
  font-size: 1.125rem;
}

.success-message,
.error-message {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  font-weight: 500;
}

.success-message {
  background-color: #c6f6d5;
  color: #22543d;
  border: 2px solid #9ae6b4;
}

.error-message {
  background-color: #fed7d7;
  color: #742a2a;
  border: 2px solid #fc8181;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-title {
    font-size: 1.5rem;
  }

  .page-subtitle {
    font-size: 1rem;
  }

  .header-icon {
    width: 56px;
    height: 56px;
  }
}
</style>

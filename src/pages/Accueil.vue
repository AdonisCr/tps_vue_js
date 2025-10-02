<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import CartePost from '../components/CartePost.vue';
import { postService } from '../services/postService';
import type { LocalPost } from '../services/postService';

const router = useRouter();
const posts = ref<LocalPost[]>([]);
const loading = ref(false);
const error = ref<string>('');
const searchQuery = ref('');
const filterType = ref<'all' | 'local' | 'api'>('all');

const loadPosts = async () => {
  loading.value = true;
  error.value = '';
  try {
    posts.value = await postService.getAllPosts();
  } catch (err) {
    error.value = 'Erreur lors du chargement des posts';
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const filteredPosts = () => {
  let filtered = posts.value;

  if (filterType.value === 'local') {
    filtered = filtered.filter(post => post.isLocal);
  } else if (filterType.value === 'api') {
    filtered = filtered.filter(post => !post.isLocal);
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(
      post =>
        post.title.toLowerCase().includes(query) ||
        post.body.toLowerCase().includes(query)
    );
  }

  return filtered;
};

const handleView = (id: number) => {
  router.push(`/posts/${id}`);
};

const handleEdit = (id: number) => {
  router.push(`/posts/${id}/modifier`);
};

const handleDelete = async (id: number) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce post ?')) return;

  try {
    await postService.deletePost(id);
    posts.value = posts.value.filter(post => post.id !== id);
  } catch (err) {
    error.value = 'Erreur lors de la suppression du post';
    console.error(err);
  }
};

const goToCreate = () => {
  router.push('/creer');
};

onMounted(() => {
  loadPosts();
});
</script>

<template>
  <div class="accueil">
    <div class="hero">
      <div class="hero-content">
        <h1 class="hero-title">Gestion de Posts</h1>
        <p class="hero-subtitle">
          Créez, modifiez et partagez vos articles avec une interface moderne
        </p>
        <button class="btn-hero" @click="goToCreate">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Créer un nouveau post
        </button>
      </div>
    </div>

    <div class="container">
      <div class="toolbar">
        <div class="search-container">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input v-model="searchQuery" type="text" class="search-input" placeholder="Rechercher un post..." />
        </div>

        <div class="filter-buttons">
          <button class="filter-btn" :class="{ active: filterType === 'all' }" @click="filterType = 'all'">
            Tous
            <span class="count">{{ posts.length }}</span>
          </button>
          <button class="filter-btn" :class="{ active: filterType === 'local' }" @click="filterType = 'local'">
            Locaux
            <span class="count">{{posts.filter(p => p.isLocal).length}}</span>
          </button>
          <button class="filter-btn" :class="{ active: filterType === 'api' }" @click="filterType = 'api'">
            API
            <span class="count">{{posts.filter(p => !p.isLocal).length}}</span>
          </button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner-large"></div>
        <p>Chargement des posts...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p>{{ error }}</p>
        <button class="btn-retry" @click="loadPosts">Réessayer</button>
      </div>

      <div v-else-if="filteredPosts().length === 0" class="empty-state">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
        </svg>
        <h3>Aucun post trouvé</h3>
        <p>{{ searchQuery ? 'Essayez une autre recherche' : 'Commencez par créer votre premier post' }}</p>
        <button v-if="!searchQuery" class="btn-create-empty" @click="goToCreate">
          Créer un post
        </button>
      </div>

      <div v-else class="posts-grid">
        <CartePost v-for="post in filteredPosts()" :key="post.id" :post="post" @view="handleView" @edit="handleEdit"
          @delete="handleDelete" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.accueil {
  min-height: 100vh;
  background-color: #f7fafc;
}

.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);  
  color: white;
  padding: 4rem 2rem;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 3rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.25rem;
  margin: 0 0 2rem 0;
  opacity: 0.95;
  line-height: 1.6;
}

.btn-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 12px;
  font-size: 1.125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.btn-hero:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 3rem 2rem;
}

.toolbar {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 3rem;
  flex-wrap: wrap;
}

.search-container {
  position: relative;
  flex: 1;
  min-width: 250px;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
}

.search-input {
  width: 100%;
  padding: 0.875rem 1rem 0.875rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  background-color: white;
  transition: all 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.filter-buttons {
  display: flex;
  gap: 0.75rem;
  background: white;
  padding: 0.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.filter-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: transparent;
  color: #718096;
}

.filter-btn:hover {
  background-color: #edf2f7;
  color: #4a5568;
}

.filter-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 0.5rem;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font-size: 0.875rem;
}

.filter-btn:not(.active) .count {
  background-color: #edf2f7;
  color: #4a5568;
}

.loading-state,
.error-state,
.empty-state {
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
.error-state p,
.empty-state p {
  color: #718096;
  font-size: 1.125rem;
  margin: 1rem 0;
}

.error-state svg {
  color: #fc8181;
  margin-bottom: 1rem;
}

.empty-state svg {
  color: #cbd5e0;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  color: #2d3748;
  font-size: 1.5rem;
  margin: 1rem 0 0.5rem 0;
}

.btn-retry,
.btn-create-empty {
  margin-top: 1.5rem;
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-retry {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-retry:hover,
.btn-create-empty:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.btn-create-empty {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.posts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
}

@media (max-width: 768px) {
  .hero {
    padding: 3rem 1.5rem;
  }

  .hero-title {
    font-size: 2rem;
  }

  .hero-subtitle {
    font-size: 1rem;
  }

  .container {
    padding: 2rem 1rem;
  }

  .toolbar {
    flex-direction: column;
  }

  .filter-buttons {
    width: 100%;
    justify-content: space-between;
  }

  .posts-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}
</style>

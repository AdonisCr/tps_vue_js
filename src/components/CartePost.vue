<script setup lang="ts">
import type { LocalPost } from '../services/postService';

interface Props {
  post: LocalPost;
}

defineProps<Props>();

const emit = defineEmits<{
  view: [id: number];
  edit: [id: number];
  delete: [id: number];
}>();

const formatDate = (id: number): string => {
  const date = new Date(Date.now() - id * 60000);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
</script>

<template>
  <article class="carte-post">
    <div class="carte-image-container">
      <img :src="post.imageUrl" :alt="post.title" class="carte-image" />
      <div v-if="post.isLocal" class="badge-local">Local</div>
    </div>

    <div class="carte-content">
      <div class="carte-header">
        <h3 class="carte-title" @click="emit('view', post.id)">
          {{ post.title }}
        </h3>
        <p class="carte-date">{{ formatDate(post.id) }}</p>
      </div>

      <p class="carte-body">
        {{ post.body.substring(0, 120) }}{{ post.body.length > 120 ? '...' : '' }}
      </p>

      <div class="carte-footer">
        <div class="carte-meta">
          <span class="carte-author">Auteur #{{ post.userId }}</span>
        </div>

        <div class="carte-actions">
          <button
            class="btn-action btn-view"
            @click="emit('view', post.id)"
            title="Voir les détails"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>

          <button
            class="btn-action btn-edit"
            @click="emit('edit', post.id)"
            title="Modifier"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>

          <button
            class="btn-action btn-delete"
            @click="emit('delete', post.id)"
            title="Supprimer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.carte-post {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.carte-post:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.carte-image-container {
  position: relative;
  width: 100%;
  padding-top: 56.25%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.carte-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.carte-post:hover .carte-image {
  transform: scale(1.05);
}

.badge-local {
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.carte-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.carte-header {
  margin-bottom: 1rem;
}

.carte-title {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a202c;
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.2s ease;
  text-transform: capitalize;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.carte-title:hover {
  color: #667eea;
}

.carte-date {
  margin: 0;
  font-size: 0.875rem;
  color: #718096;
}

.carte-body {
  margin: 0 0 1.5rem 0;
  color: #4a5568;
  line-height: 1.6;
  font-size: 0.95rem;
  flex: 1;
}

.carte-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
  margin-top: auto;
}

.carte-meta {
  display: flex;
  align-items: center;
}

.carte-author {
  font-size: 0.875rem;
  color: #718096;
  font-weight: 500;
}

.carte-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  background-color: #f7fafc;
  color: #4a5568;
}

.btn-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-view:hover {
  background-color: #667eea;
  color: white;
}

.btn-edit:hover {
  background-color: #f6ad55;
  color: white;
}

.btn-delete:hover {
  background-color: #fc8181;
  color: white;
}

@media (max-width: 768px) {
  .carte-content {
    padding: 1.25rem;
  }

  .carte-title {
    font-size: 1.125rem;
  }

  .carte-body {
    font-size: 0.9rem;
  }

  .btn-action {
    width: 32px;
    height: 32px;
  }
}
</style>

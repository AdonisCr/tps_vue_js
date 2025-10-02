<script setup lang="ts">
import { ref, watch } from 'vue';
import type { LocalPost } from '../services/postService';

interface Props {
  post?: LocalPost | null;
  loading?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  submit: [data: { title: string; body: string }];
  cancel: [];
}>();

const title = ref('');
const body = ref('');
const titleError = ref('');
const bodyError = ref('');

watch(
  () => props.post,
  (newPost) => {
    if (newPost) {
      title.value = newPost.title;
      body.value = newPost.body;
    }
  },
  { immediate: true }
);

const validateForm = (): boolean => {
  titleError.value = '';
  bodyError.value = '';
  let isValid = true;

  if (!title.value.trim()) {
    titleError.value = 'Le titre est obligatoire';
    isValid = false;
  } else if (title.value.trim().length < 3) {
    titleError.value = 'Le titre doit contenir au moins 3 caractères';
    isValid = false;
  }

  if (!body.value.trim()) {
    bodyError.value = 'Le contenu est obligatoire';
    isValid = false;
  } else if (body.value.trim().length < 10) {
    bodyError.value = 'Le contenu doit contenir au moins 10 caractères';
    isValid = false;
  }

  return isValid;
};

const handleSubmit = () => {
  if (validateForm()) {
    emit('submit', {
      title: title.value.trim(),
      body: body.value.trim(),
    });
  }
};

const handleCancel = () => {
  emit('cancel');
};
</script>

<template>
  <form class="formulaire-post" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="title" class="form-label">
        Titre du post
        <span class="required">*</span>
      </label>
      <input
        id="title"
        v-model="title"
        type="text"
        class="form-input"
        :class="{ 'has-error': titleError }"
        placeholder="Entrez un titre accrocheur..."
        :disabled="loading"
        maxlength="100"
      />
      <div class="input-footer">
        <span v-if="titleError" class="error-message">{{ titleError }}</span>
        <span class="char-count">{{ title.length }}/100</span>
      </div>
    </div>

    <div class="form-group">
      <label for="body" class="form-label">
        Contenu du post
        <span class="required">*</span>
      </label>
      <textarea
        id="body"
        v-model="body"
        class="form-textarea"
        :class="{ 'has-error': bodyError }"
        placeholder="Rédigez votre contenu ici..."
        :disabled="loading"
        rows="10"
        maxlength="500"
      ></textarea>
      <div class="input-footer">
        <span v-if="bodyError" class="error-message">{{ bodyError }}</span>
        <span class="char-count">{{ body.length }}/500</span>
      </div>
    </div>

    <div class="form-actions">
      <button
        type="button"
        class="btn btn-secondary"
        @click="handleCancel"
        :disabled="loading"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
        Annuler
      </button>

      <button
        type="submit"
        class="btn btn-primary"
        :disabled="loading"
      >
        <span v-if="loading" class="spinner"></span>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 11 12 14 22 4"></polyline>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
        {{ post ? 'Mettre à jour' : 'Créer le post' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.formulaire-post {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.form-group {
  margin-bottom: 1.75rem;
}

.form-label {
  display: block;
  margin-bottom: 0.75rem;
  color: #2d3748;
  font-weight: 600;
  font-size: 0.95rem;
}

.required {
  color: #fc8181;
  margin-left: 4px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
  font-family: inherit;
  color: #2d3748;
  transition: all 0.2s ease;
  background-color: #f7fafc;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  background-color: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.form-input:disabled,
.form-textarea:disabled {
  background-color: #edf2f7;
  cursor: not-allowed;
  opacity: 0.6;
}

.form-input.has-error,
.form-textarea.has-error {
  border-color: #fc8181;
  background-color: #fff5f5;
}

.form-textarea {
  resize: vertical;
  min-height: 200px;
  line-height: 1.6;
}

.input-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
  min-height: 20px;
}

.error-message {
  color: #fc8181;
  font-size: 0.875rem;
  font-weight: 500;
}

.char-count {
  color: #a0aec0;
  font-size: 0.875rem;
  margin-left: auto;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 2px solid #edf2f7;
}

.btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 48px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.btn:not(:disabled):active {
  transform: translateY(0);
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:not(:disabled):hover {
  background: linear-gradient(135deg, #5568d3 0%, #653a8b 100%);
}

.btn-secondary {
  background-color: #edf2f7;
  color: #4a5568;
}

.btn-secondary:not(:disabled):hover {
  background-color: #e2e8f0;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .formulaire-post {
    padding: 1.5rem;
  }

  .form-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>

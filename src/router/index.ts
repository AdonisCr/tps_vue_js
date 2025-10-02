import { createRouter, createWebHistory } from 'vue-router';
import Accueil from '../pages/Accueil.vue';
import CreerPost from '../pages/CreerPost.vue';
import ModifierPost from '../pages/ModifierPost.vue';
import DetailPost from '../pages/DetailPost.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'accueil',
      component: Accueil,
    },
    {
      path: '/creer',
      name: 'creer-post',
      component: CreerPost,
    },
    {
      path: '/posts/:id',
      name: 'detail-post',
      component: DetailPost,
    },
    {
      path: '/posts/:id/modifier',
      name: 'modifier-post',
      component: ModifierPost,
    },
  ],
});

export default router;

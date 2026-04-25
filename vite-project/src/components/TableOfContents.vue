<template>
  <div class="table-of-contents" v-if="headings.length > 0">
    <h3 class="toc-title">目录</h3>
    <ul class="toc-list">
      <li 
        v-for="heading in headings" 
        :key="heading.id"
        :class="`toc-item toc-level-${heading.level}`"
      >
        <a 
          :href="`#${heading.id}`"
          class="toc-link"
          @click.prevent="scrollToHeading(heading.id)"
        >
          {{ heading.title }}
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  headings: {
    type: Array,
    default: () => []
  },
  targetSelector: {
    type: String,
    default: '.markdown-content'
  }
});

const scrollToHeading = (id) => {
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};
</script>

<style scoped>
.table-of-contents {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.toc-title {
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 0.75rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc-item {
  margin: 0.3rem 0;
}

.toc-level-1 {
  padding-left: 0;
}

.toc-level-2 {
  padding-left: 1rem;
  font-size: 0.95rem;
}

.toc-level-3 {
  padding-left: 2rem;
  font-size: 0.9rem;
}

.toc-level-4 {
  padding-left: 3rem;
  font-size: 0.85rem;
}

.toc-level-5 {
  padding-left: 4rem;
  font-size: 0.85rem;
}

.toc-level-6 {
  padding-left: 5rem;
  font-size: 0.85rem;
}

.toc-link {
  color: #4b5563;
  text-decoration: none;
  transition: color 0.2s ease;
}

.toc-link:hover {
  color: #3b82f6;
}
</style>

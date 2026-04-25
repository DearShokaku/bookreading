<template>
  <div class="markdown-renderer">
    <div 
      ref="contentRef"
      class="markdown-content"
      v-html="renderedHtml"
      @click="handleLinkClick"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { parseMarkdown } from '../lib/markdown';

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  backlinks: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['navigate-to-note', 'headings-changed']);

const contentRef = ref(null);
const headings = ref([]);
const cachedHtml = ref('');

const parseAndUpdate = () => {
  const env = { 
    backlinks: props.backlinks,
    headings: []
  };
  const result = parseMarkdown(props.content, env);
  cachedHtml.value = result.html;
  headings.value = env.headings;
  emit('headings-changed', env.headings);
};

const renderedHtml = computed(() => {
  return cachedHtml.value;
});

watch(
  () => [props.content, props.backlinks],
  () => {
    parseAndUpdate();
  },
  { immediate: true, deep: true }
);

const handleLinkClick = (event) => {
  const target = event.target.closest('a');
  if (target) {
    const href = target.getAttribute('href');
    if (href && href.startsWith('#/note/')) {
      event.preventDefault();
      const noteTitle = decodeURIComponent(href.replace('#/note/', ''));
      emit('navigate-to-note', noteTitle);
    }
  }
};

defineExpose({
  headings
});
</script>

<style scoped>
.markdown-renderer {
  width: 100%;
  height: 100%;
}

.markdown-content {
  line-height: 1.8;
  color: #333;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3),
.markdown-content :deep(h4),
.markdown-content :deep(h5),
.markdown-content :deep(h6) {
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  font-weight: 600;
  line-height: 1.3;
}

.markdown-content :deep(h1) {
  font-size: 2em;
  border-bottom: 2px solid #e5e7eb;
  padding-bottom: 0.3em;
}

.markdown-content :deep(h2) {
  font-size: 1.5em;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.3em;
}

.markdown-content :deep(h3) {
  font-size: 1.25em;
}

.markdown-content :deep(p) {
  margin: 1em 0;
}

.markdown-content :deep(ul),
.markdown-content :deep(ol) {
  padding-left: 2em;
  margin: 1em 0;
}

.markdown-content :deep(li) {
  margin: 0.5em 0;
}

.markdown-content :deep(code) {
  background-color: #f3f4f6;
  padding: 0.2em 0.4em;
  border-radius: 4px;
  font-size: 0.9em;
  font-family: 'Fira Code', Consolas, monospace;
}

.markdown-content :deep(pre) {
  background-color: #1e1e1e;
  padding: 1em;
  border-radius: 8px;
  overflow-x: auto;
  margin: 1em 0;
}

.markdown-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
  color: #d4d4d4;
}

.markdown-content :deep(blockquote) {
  border-left: 4px solid #3b82f6;
  padding-left: 1em;
  margin: 1em 0;
  color: #6b7280;
  font-style: italic;
}

.markdown-content :deep(a) {
  color: #3b82f6;
  text-decoration: none;
}

.markdown-content :deep(a:hover) {
  text-decoration: underline;
}

.markdown-content :deep(.bidirectional-link) {
  color: #8b5cf6;
  font-weight: 500;
}

.markdown-content :deep(.bidirectional-link:hover) {
  text-decoration: underline;
}

.markdown-content :deep(.bidirectional-link.backlink) {
  color: #059669;
}

.markdown-content :deep(.text-highlight) {
  background-color: #fef08a;
  padding: 0.1em 0.3em;
  border-radius: 3px;
}

.markdown-content :deep(table) {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
}

.markdown-content :deep(th),
.markdown-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 0.5em 1em;
  text-align: left;
}

.markdown-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}

.markdown-content :deep(hr) {
  border: none;
  border-top: 2px solid #e5e7eb;
  margin: 2em 0;
}

.markdown-content :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 1em 0;
}

.markdown-content :deep(.toc-container) {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1em;
  margin: 1em 0;
}

.markdown-content :deep(.toc-list) {
  list-style: none;
  padding-left: 0;
  margin: 0;
}

.markdown-content :deep(.toc-item) {
  margin: 0.3em 0;
}

.markdown-content :deep(.toc-link) {
  color: #4b5563;
  text-decoration: none;
}

.markdown-content :deep(.toc-link:hover) {
  color: #3b82f6;
}
</style>

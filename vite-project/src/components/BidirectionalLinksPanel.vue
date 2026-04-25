<template>
  <div class="bidirectional-links-panel">
    <div class="panel-section" v-if="outgoingLinks.length > 0">
      <h3 class="section-title">
        <span class="icon">→</span> 出站链接
      </h3>
      <ul class="links-list">
        <li v-for="link in outgoingLinks" :key="link.id" class="link-item">
          <a 
            href="#" 
            class="link-title outgoing"
            @click.prevent="navigateToNote(link)"
          >
            {{ link.title }}
          </a>
          <p class="link-preview" v-if="link.preview">{{ link.preview }}</p>
        </li>
      </ul>
    </div>

    <div class="panel-section" v-if="incomingLinks.length > 0">
      <h3 class="section-title">
        <span class="icon">←</span> 入站链接
      </h3>
      <ul class="links-list">
        <li v-for="link in incomingLinks" :key="link.id" class="link-item">
          <a 
            href="#" 
            class="link-title incoming"
            @click.prevent="navigateToNote(link)"
          >
            {{ link.title }}
          </a>
          <p class="link-preview" v-if="link.preview">{{ link.preview }}</p>
        </li>
      </ul>
    </div>

    <div class="empty-state" v-if="outgoingLinks.length === 0 && incomingLinks.length === 0">
      <p class="empty-text">暂无双向链接</p>
      <p class="empty-hint">使用 <code>[[笔记标题]]</code> 语法创建链接</p>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  outgoingLinks: {
    type: Array,
    default: () => []
  },
  incomingLinks: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['navigate']);

const navigateToNote = (link) => {
  emit('navigate', link);
};
</script>

<style scoped>
.bidirectional-links-panel {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
}

.panel-section {
  margin-bottom: 1.5rem;
}

.panel-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin: 0 0 0.75rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.section-title .icon {
  font-size: 1rem;
}

.links-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.link-item {
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  transition: background-color 0.2s ease;
  margin-bottom: 0.25rem;
}

.link-item:hover {
  background-color: #e2e8f0;
}

.link-title {
  text-decoration: none;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.link-title.outgoing {
  color: #8b5cf6;
}

.link-title.outgoing:hover {
  color: #7c3aed;
  text-decoration: underline;
}

.link-title.incoming {
  color: #059669;
}

.link-title.incoming:hover {
  color: #047857;
  text-decoration: underline;
}

.link-preview {
  font-size: 0.75rem;
  color: #64748b;
  margin: 0.25rem 0 0 0;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  text-align: center;
  padding: 1.5rem 1rem;
}

.empty-text {
  color: #94a3b8;
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
}

.empty-hint {
  color: #94a3b8;
  margin: 0;
  font-size: 0.75rem;
}

.empty-hint code {
  background-color: #e2e8f0;
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
  font-family: 'Fira Code', Consolas, monospace;
  color: #475569;
}
</style>

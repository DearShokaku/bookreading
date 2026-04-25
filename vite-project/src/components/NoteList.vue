<template>
  <div class="note-list">
    <div class="list-header">
      <input 
        type="text" 
        v-model="searchQuery" 
        placeholder="搜索笔记..." 
        class="search-input"
      />
      <button class="new-note-btn" @click="createNewNote">
        <span class="plus-icon">+</span> 新建笔记
      </button>
    </div>

    <div class="notes-container" v-if="filteredNotes.length > 0">
      <div 
        v-for="note in filteredNotes" 
        :key="note.id"
        class="note-item"
        :class="{ active: selectedNoteId === note.id }"
        @click="selectNote(note)"
      >
        <div class="note-header">
          <h3 class="note-title">{{ note.title }}</h3>
          <button 
            class="delete-btn" 
            @click.stop="deleteNote(note)"
            title="删除笔记"
          >
            ×
          </button>
        </div>
        <p class="note-preview">{{ notePreview(note) }}</p>
        <div class="note-meta">
          <span class="note-date">{{ formatDate(note.updatedAt) }}</span>
        </div>
      </div>
    </div>

    <div class="empty-notes" v-else>
      <p class="empty-text">{{ searchQuery ? '未找到匹配的笔记' : '暂无笔记' }}</p>
      <p class="empty-hint" v-if="!searchQuery">点击"新建笔记"开始创建</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { noteStore } from '../lib/db';

const props = defineProps({
  notes: {
    type: Array,
    default: () => []
  },
  selectedNoteId: {
    type: Number,
    default: null
  }
});

const emit = defineEmits(['select-note', 'new-note', 'delete-note']);

const searchQuery = ref('');

const filteredNotes = computed(() => {
  if (!searchQuery.value) {
    return props.notes;
  }
  const query = searchQuery.value.toLowerCase();
  return props.notes.filter(note => 
    note.title.toLowerCase().includes(query) ||
    note.content.toLowerCase().includes(query)
  );
});

const notePreview = (note) => {
  if (!note.content) return '';
  const plainText = note.content.replace(/[#*`=\[\]]/g, '');
  return plainText.substring(0, 80) + (plainText.length > 80 ? '...' : '');
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return diffMinutes <= 1 ? '刚刚' : `${diffMinutes}分钟前`;
    }
    return `${diffHours}小时前`;
  } else if (diffDays === 1) {
    return '昨天';
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
};

const selectNote = (note) => {
  emit('select-note', note);
};

const createNewNote = () => {
  emit('new-note');
};

const deleteNote = (note) => {
  if (confirm(`确定要删除笔记 "${note.title}" 吗？`)) {
    emit('delete-note', note);
  }
};
</script>

<style scoped>
.note-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #ffffff;
  border-right: 1px solid #e5e7eb;
}

.list-header {
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.search-input {
  width: 100%;
  padding: 0.625rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.new-note-btn {
  width: 100%;
  padding: 0.625rem 1rem;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.1s ease, box-shadow 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.new-note-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.new-note-btn:active {
  transform: translateY(0);
}

.plus-icon {
  font-size: 1.125rem;
  font-weight: 600;
}

.notes-container {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.note-item {
  padding: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  margin-bottom: 0.5rem;
  border: 1px solid transparent;
}

.note-item:hover {
  background-color: #f9fafb;
}

.note-item.active {
  background-color: #eff6ff;
  border-color: #bfdbfe;
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.note-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  flex: 1;
}

.delete-btn {
  background: none;
  border: none;
  font-size: 1.25rem;
  color: #9ca3af;
  cursor: pointer;
  padding: 0 0.25rem;
  border-radius: 4px;
  transition: color 0.2s ease, background-color 0.2s ease;
  margin-left: 0.5rem;
}

.delete-btn:hover {
  color: #ef4444;
  background-color: #fef2f2;
}

.note-preview {
  font-size: 0.8125rem;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.note-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.note-date {
  font-size: 0.75rem;
  color: #9ca3af;
}

.empty-notes {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  text-align: center;
}

.empty-text {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
}

.empty-hint {
  font-size: 0.75rem;
  color: #9ca3af;
  margin: 0;
}
</style>

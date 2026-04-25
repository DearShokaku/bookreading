<template>
  <div class="note-editor" v-if="note">
    <div class="editor-header">
      <input 
        type="text" 
        v-model="localTitle" 
        placeholder="笔记标题" 
        class="title-input"
        @blur="updateTitle"
        @keyup.enter="updateTitle"
      />
      <div class="editor-actions">
        <button 
          class="action-btn" 
          :class="{ active: viewMode === 'split' }"
          @click="viewMode = 'split'"
          title="分屏视图"
        >
          ⫿
        </button>
        <button 
          class="action-btn" 
          :class="{ active: viewMode === 'edit' }"
          @click="viewMode = 'edit'"
          title="仅编辑"
        >
          ✎
        </button>
        <button 
          class="action-btn" 
          :class="{ active: viewMode === 'preview' }"
          @click="viewMode = 'preview'"
          title="仅预览"
        >
          👁
        </button>
      </div>
    </div>

    <div class="toolbar" v-if="viewMode !== 'preview'">
      <button class="toolbar-btn" @click="insertFormat('# ', '标题1')" title="标题1">H1</button>
      <button class="toolbar-btn" @click="insertFormat('## ', '标题2')" title="标题2">H2</button>
      <button class="toolbar-btn" @click="insertFormat('### ', '标题3')" title="标题3">H3</button>
      <span class="toolbar-divider"></span>
      <button class="toolbar-btn" @click="insertFormat('**', '粗体', '**')" title="粗体">B</button>
      <button class="toolbar-btn" @click="insertFormat('*', '斜体', '*')" title="斜体">I</button>
      <button class="toolbar-btn" @click="insertFormat('==', '高亮', '==')" title="文本高亮">==</button>
      <span class="toolbar-divider"></span>
      <button class="toolbar-btn" @click="insertFormat('- ', '列表项')" title="无序列表">•</button>
      <button class="toolbar-btn" @click="insertFormat('1. ', '列表项')" title="有序列表">1.</button>
      <button class="toolbar-btn" @click="insertFormat('> ', '引用')" title="引用">❝</button>
      <span class="toolbar-divider"></span>
      <button class="toolbar-btn" @click="insertFormat('[[', '链接', ']]')" title="双向链接">[[]]</button>
      <button class="toolbar-btn" @click="insertFormat('`', '代码', '`')" title="行内代码">`</button>
      <button class="toolbar-btn" @click="insertFormat('\n```\n', '代码', '\n```\n')" title="代码块">```</button>
    </div>

    <div class="editor-content" :class="`view-${viewMode}`">
      <div class="edit-pane" v-show="viewMode !== 'preview'">
        <textarea 
          ref="textareaRef"
          v-model="localContent"
          placeholder="开始编写你的读书笔记...&#10;&#10;提示：&#10;- 使用 # 一级标题、## 二级标题 等创建层级结构&#10;- 使用 [[笔记标题]] 创建双向链接&#10;- 使用 ==文本== 高亮重要内容&#10;- 在开头输入 [[toc]] 生成目录"
          class="content-textarea"
          @input="handleInput"
          @blur="updateContent"
        ></textarea>
      </div>

      <div class="preview-pane" v-show="viewMode !== 'edit'">
        <div class="toc-wrapper" v-if="headings.length > 0 && viewMode === 'preview'">
          <TableOfContents :headings="headings" />
        </div>
        <MarkdownRenderer 
          :content="localContent"
          :backlinks="incomingLinkTitles"
          @headings-changed="handleHeadingsChanged"
          @navigate-to-note="handleNavigateToNote"
        />
      </div>
    </div>
  </div>

  <div class="no-note-selected" v-else>
    <div class="welcome-content">
      <h2 class="welcome-title">📚 读书笔记</h2>
      <p class="welcome-text">选择一个笔记或创建新笔记开始</p>
      <div class="feature-list">
        <div class="feature-item">
          <span class="feature-icon">✍️</span>
          <span class="feature-text">支持 Markdown 语法</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">📑</span>
          <span class="feature-text">自动生成目录大纲</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🔗</span>
          <span class="feature-text">[[双向链接]] 串联概念</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">==</span>
          <span class="feature-text">文本高亮 重点标注</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import MarkdownRenderer from './MarkdownRenderer.vue';
import TableOfContents from './TableOfContents.vue';
import { linkService } from '../lib/linkService';

const props = defineProps({
  note: {
    type: Object,
    default: null
  },
  incomingLinks: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update-note', 'navigate-to-note']);

const localTitle = ref('');
const localContent = ref('');
const viewMode = ref('split');
const textareaRef = ref(null);
const headings = ref([]);
const autoSaveTimer = ref(null);

const incomingLinkTitles = computed(() => {
  return props.incomingLinks.map(link => link.title);
});

watch(() => props.note, (newNote) => {
  if (newNote) {
    localTitle.value = newNote.title || '';
    localContent.value = newNote.content || '';
  }
}, { immediate: true });

watch([localTitle, localContent], () => {
  if (autoSaveTimer.value) {
    clearTimeout(autoSaveTimer.value);
  }
  autoSaveTimer.value = setTimeout(() => {
    saveNote();
  }, 1000);
});

const saveNote = () => {
  if (props.note) {
    emit('update-note', {
      ...props.note,
      title: localTitle.value,
      content: localContent.value
    });
  }
};

const updateTitle = () => {
  saveNote();
};

const updateContent = () => {
  saveNote();
};

const handleInput = () => {
  
};

const handleHeadingsChanged = (newHeadings) => {
  headings.value = newHeadings;
};

const handleNavigateToNote = (noteTitle) => {
  emit('navigate-to-note', noteTitle);
};

const insertFormat = (prefix, placeholder, suffix = '') => {
  const textarea = textareaRef.value;
  if (!textarea) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = localContent.value.substring(start, end);
  const textToInsert = selectedText || placeholder;
  const newText = localContent.value.substring(0, start) + 
                  prefix + textToInsert + suffix + 
                  localContent.value.substring(end);
  
  localContent.value = newText;
  
  nextTick(() => {
    const newCursorPos = start + prefix.length + textToInsert.length;
    textarea.focus();
    if (!selectedText) {
      textarea.setSelectionRange(start + prefix.length, newCursorPos - suffix.length);
    } else {
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }
  });
  
  saveNote();
};
</script>

<style scoped>
.note-editor {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #ffffff;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.title-input {
  flex: 1;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  border: none;
  outline: none;
  padding: 0.25rem 0;
  background: transparent;
}

.title-input::placeholder {
  color: #9ca3af;
  font-weight: 500;
}

.editor-actions {
  display: flex;
  gap: 0.25rem;
  margin-left: 1rem;
}

.action-btn {
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid #d1d5db;
  background-color: #f9fafb;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.action-btn.active {
  background-color: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
  padding: 0.5rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.toolbar-btn {
  padding: 0.375rem 0.75rem;
  border: 1px solid #d1d5db;
  background-color: #ffffff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: 500;
  color: #4b5563;
  transition: all 0.2s ease;
}

.toolbar-btn:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.toolbar-divider {
  width: 1px;
  height: 1.25rem;
  background-color: #d1d5db;
  margin: 0 0.5rem;
}

.editor-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.view-split .edit-pane,
.view-split .preview-pane {
  width: 50%;
  overflow-y: auto;
}

.view-edit .edit-pane {
  width: 100%;
}

.view-edit .preview-pane {
  display: none;
}

.view-preview .preview-pane {
  width: 100%;
  padding: 1.5rem;
}

.edit-pane {
  border-right: 1px solid #e5e7eb;
}

.content-textarea {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  resize: none;
  padding: 1.5rem;
  font-family: 'Fira Code', Consolas, 'Microsoft YaHei', monospace;
  font-size: 0.9375rem;
  line-height: 1.8;
  color: #1f2937;
  background-color: #fcfcfc;
}

.content-textarea::placeholder {
  color: #9ca3af;
  line-height: 1.8;
}

.preview-pane {
  overflow-y: auto;
  padding: 1.5rem;
}

.toc-wrapper {
  margin-bottom: 1.5rem;
}

.no-note-selected {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.welcome-content {
  text-align: center;
  padding: 2rem;
}

.welcome-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 1rem 0;
}

.welcome-text {
  font-size: 1rem;
  color: #6b7280;
  margin: 0 0 2rem 0;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: flex-start;
  max-width: 300px;
  margin: 0 auto;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  font-size: 1.25rem;
}

.feature-text {
  font-size: 0.9375rem;
  color: #4b5563;
}
</style>

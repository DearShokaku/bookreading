<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-content">
        <h1 class="app-title">📚 读书笔记管理</h1>
        <span class="app-subtitle">社科理论阅读笔记系统</span>
      </div>
    </header>

    <main class="app-main">
      <aside class="sidebar">
        <NoteList 
          :notes="notes"
          :selected-note-id="selectedNote?.id"
          @select-note="selectNote"
          @new-note="createNewNote"
          @delete-note="deleteNote"
        />
      </aside>

      <section class="content-area">
        <div class="editor-wrapper">
          <NoteEditor 
            :note="selectedNote"
            :incoming-links="incomingLinks"
            @update-note="updateNote"
            @navigate-to-note="navigateToNoteByTitle"
          />
        </div>

        <aside class="links-panel" v-if="selectedNote">
          <BidirectionalLinksPanel 
            :outgoing-links="outgoingLinks"
            :incoming-links="incomingLinks"
            @navigate="navigateToNote"
          />
        </aside>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import NoteList from './components/NoteList.vue';
import NoteEditor from './components/NoteEditor.vue';
import BidirectionalLinksPanel from './components/BidirectionalLinksPanel.vue';
import { noteStore } from './lib/db';
import { linkService } from './lib/linkService';

const notes = ref([]);
const selectedNote = ref(null);
const outgoingLinks = ref([]);
const incomingLinks = ref([]);

const loadNotes = async () => {
  const allNotes = await noteStore.getAll();
  notes.value = allNotes.sort((a, b) => 
    new Date(b.updatedAt) - new Date(a.updatedAt)
  );
};

const loadBidirectionalLinks = async () => {
  if (!selectedNote.value) {
    outgoingLinks.value = [];
    incomingLinks.value = [];
    return;
  }

  const links = await linkService.findLinkedNotes(selectedNote.value.title);
  outgoingLinks.value = links.outgoing;
  incomingLinks.value = links.incoming;
};

const selectNote = (note) => {
  selectedNote.value = note;
  loadBidirectionalLinks();
};

const createNewNote = async () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\//g, '-');
  
  const newNote = {
    title: `新笔记 ${dateStr}`,
    content: `# 新笔记

在这里开始编写你的读书笔记...

## 提示

- 使用 \`# 一级标题\`、\`## 二级标题\` 创建层级结构
- 使用 \`[[笔记标题]]\` 创建双向链接
- 使用 \`==文本==\` 高亮重要内容
- 在开头输入 \`[[toc]]\` 自动生成目录

## 示例

这是一段==高亮的文本==，引用了 [[另一个笔记]] 中的概念。

> 这是一段引用内容

\`\`\`javascript
// 代码块示例
const concept = "哲学概念";
\`\`\`
`
  };

  const id = await noteStore.create(newNote);
  await loadNotes();
  
  const createdNote = notes.value.find(n => n.id === id);
  if (createdNote) {
    selectNote(createdNote);
  }
};

const updateNote = async (updatedNote) => {
  await noteStore.update(updatedNote);
  await loadNotes();
  
  if (selectedNote.value && selectedNote.value.id === updatedNote.id) {
    selectedNote.value = { ...updatedNote };
    await loadBidirectionalLinks();
  }
};

const deleteNote = async (note) => {
  await noteStore.delete(note.id);
  await loadNotes();
  
  if (selectedNote.value && selectedNote.value.id === note.id) {
    selectedNote.value = null;
    outgoingLinks.value = [];
    incomingLinks.value = [];
  }
};

const navigateToNote = (link) => {
  const note = notes.value.find(n => n.id === link.id);
  if (note) {
    selectNote(note);
  }
};

const navigateToNoteByTitle = async (title) => {
  let note = notes.value.find(n => n.title === title);
  
  if (!note) {
    const newNote = {
      title: title,
      content: `# ${title}

这是一个通过双向链接创建的新笔记。

## 内容

在这里添加关于 "${title}" 的笔记内容...

## 相关概念

- [[相关概念1]]
- [[相关概念2]]
`
    };
    
    const id = await noteStore.create(newNote);
    await loadNotes();
    note = notes.value.find(n => n.id === id);
  }
  
  if (note) {
    selectNote(note);
  }
};

loadNotes();
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', 
               'Helvetica Neue', Arial, sans-serif;
  color: #1f2937;
  background-color: #f9fafb;
}

#app {
  height: 100%;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.app-header {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  padding: 1rem 1.5rem;
  box-shadow: 0 2px 10px rgba(79, 70, 229, 0.2);
  flex-shrink: 0;
}

.header-content {
  display: flex;
  align-items: baseline;
  gap: 1rem;
}

.app-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  margin: 0;
}

.app-subtitle {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.8);
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-right: 1px solid #e5e7eb;
}

.content-area {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.editor-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.links-panel {
  width: 280px;
  flex-shrink: 0;
  padding: 1rem;
  background-color: #ffffff;
  border-left: 1px solid #e5e7eb;
  overflow-y: auto;
}

@media (max-width: 1200px) {
  .links-panel {
    display: none;
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    z-index: 10;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .sidebar.open {
    transform: translateX(0);
  }
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>

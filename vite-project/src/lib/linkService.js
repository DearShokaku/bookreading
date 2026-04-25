import { noteStore } from './db';
import { extractBidirectionalLinks } from './markdown';

export const linkService = {
  async getOutgoingLinks(note) {
    if (!note || !note.content) {
      return [];
    }
    return extractBidirectionalLinks(note.content);
  },

  async getIncomingLinks(targetNoteTitle) {
    const allNotes = await noteStore.getAll();
    const incomingLinks = [];

    for (const note of allNotes) {
      if (note.title === targetNoteTitle) continue;
      
      const outgoingLinks = await this.getOutgoingLinks(note);
      if (outgoingLinks.includes(targetNoteTitle)) {
        incomingLinks.push({
          id: note.id,
          title: note.title,
          preview: note.content.substring(0, 100) + '...'
        });
      }
    }

    return incomingLinks;
  },

  async getBidirectionalLinksMap() {
    const allNotes = await noteStore.getAll();
    const linksMap = new Map();

    for (const note of allNotes) {
      const outgoingLinks = await this.getOutgoingLinks(note);
      linksMap.set(note.title, {
        id: note.id,
        outgoing: outgoingLinks,
        incoming: []
      });
    }

    for (const [title, data] of linksMap) {
      for (const otherTitle of linksMap.keys()) {
        if (title === otherTitle) continue;
        
        const otherData = linksMap.get(otherTitle);
        if (otherData.outgoing.includes(title)) {
          data.incoming.push(otherTitle);
        }
      }
    }

    return linksMap;
  },

  async findLinkedNotes(noteTitle) {
    const allNotes = await noteStore.getAll();
    const note = allNotes.find(n => n.title === noteTitle);
    
    if (!note) {
      return { outgoing: [], incoming: [] };
    }

    const outgoingLinks = await this.getOutgoingLinks(note);
    const incomingLinks = await this.getIncomingLinks(noteTitle);

    const outgoingNotes = allNotes.filter(n => 
      outgoingLinks.includes(n.title)
    ).map(n => ({
      id: n.id,
      title: n.title,
      preview: n.content.substring(0, 100) + '...'
    }));

    return {
      outgoing: outgoingNotes,
      incoming: incomingLinks
    };
  },

  async getAllNoteTitles() {
    const allNotes = await noteStore.getAll();
    return allNotes.map(n => n.title);
  }
};

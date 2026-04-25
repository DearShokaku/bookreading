import MarkdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItTocDoneRight from 'markdown-it-toc-done-right';
import hljs from 'highlight.js';

const bidirectionalLinkPlugin = (md) => {
  const defaultRender = md.renderer.rules.link_open || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };

  md.inline.ruler.before('link', 'bidirectional_link', (state, silent) => {
    const start = state.pos;
    const max = state.posMax;

    if (state.src.charCodeAt(start) !== 0x5B /* [ */) return false;
    if (state.src.charCodeAt(start + 1) !== 0x5B /* [ */) return false;

    const end = state.src.indexOf(']]', start + 2);
    if (end === -1) return false;

    if (!silent) {
      const content = state.src.slice(start + 2, end);
      const token = state.push('bidirectional_link', '', 0);
      token.content = content;
      token.nesting = 0;
    }

    state.pos = end + 2;
    return true;
  });

  md.renderer.rules.bidirectional_link = (tokens, idx, options, env) => {
    const content = tokens[idx].content;
    const isBacklink = env && env.backlinks && env.backlinks.includes(content);
    
    return `<a href="#/note/${encodeURIComponent(content)}" 
               class="bidirectional-link ${isBacklink ? 'backlink' : ''}"
               data-target="${content}">
               [[${content}]]
             </a>`;
  };
};

const textHighlightPlugin = (md) => {
  md.inline.ruler.before('emphasis', 'highlight', (state, silent) => {
    const start = state.pos;
    const max = state.posMax;

    if (state.src.charCodeAt(start) !== 0x3D /* = */) return false;
    if (state.src.charCodeAt(start + 1) !== 0x3D /* = */) return false;

    const end = state.src.indexOf('==', start + 2);
    if (end === -1) return false;

    if (!silent) {
      const content = state.src.slice(start + 2, end);
      const token = state.push('highlight', '', 0);
      token.content = content;
      token.nesting = 0;
    }

    state.pos = end + 2;
    return true;
  });

  md.renderer.rules.highlight = (tokens, idx) => {
    const content = tokens[idx].content;
    return `<mark class="text-highlight">${content}</mark>`;
  };
};

const headingCollectorPlugin = (md) => {
  const originalHeadingOpen = md.renderer.rules.heading_open;
  
  md.renderer.rules.heading_open = function(tokens, idx, options, env, self) {
    if (env && env.headings) {
      const token = tokens[idx];
      const level = parseInt(token.tag.slice(1), 10);
      const nextToken = tokens[idx + 1];
      const title = nextToken && nextToken.children 
        ? nextToken.children.reduce((acc, t) => acc + (t.content || ''), '') 
        : '';
      
      if (token.attrs) {
        const idAttr = token.attrs.find(attr => attr[0] === 'id');
        if (idAttr) {
          env.headings.push({
            level,
            title,
            id: idAttr[1]
          });
        }
      }
    }
    
    return originalHeadingOpen 
      ? originalHeadingOpen(tokens, idx, options, env, self)
      : self.renderToken(tokens, idx, options);
  };
};

export const createMarkdownParser = () => {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    highlight: function (str, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return '<pre class="hljs"><code>' +
                 hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
                 '</code></pre>';
        } catch (__) {}
      }

      return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
    }
  });

  md.use(markdownItAnchor, {
    level: [1, 2, 3, 4, 5, 6],
    permalink: markdownItAnchor.permalink.headerLink()
  });

  md.use(markdownItTocDoneRight, {
    containerClass: 'toc-container',
    listClass: 'toc-list',
    itemClass: 'toc-item',
    linkClass: 'toc-link',
    level: [1, 2, 3]
  });

  md.use(bidirectionalLinkPlugin);
  md.use(textHighlightPlugin);
  md.use(headingCollectorPlugin);

  return md;
};

export const parseMarkdown = (content, env = {}) => {
  const md = createMarkdownParser();
  env.headings = env.headings || [];
  const html = md.render(content, env);
  return { html, headings: env.headings };
};

export const extractBidirectionalLinks = (content) => {
  const linkRegex = /\[\[([^\]]+)\]\]/g;
  const links = [];
  let match;
  
  while ((match = linkRegex.exec(content)) !== null) {
    links.push(match[1]);
  }
  
  return [...new Set(links)];
};

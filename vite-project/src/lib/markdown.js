import MarkdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItTocDoneRight from 'markdown-it-toc-done-right';
import hljs from 'highlight.js';
import DOMPurify from 'dompurify';

const escapeHtml = (text) => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

const bidirectionalLinkPlugin = (md) => {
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
    const escapedContent = escapeHtml(content);
    const isBacklink = env && env.backlinks && env.backlinks.includes(content);
    
    return `<a href="#/note/${encodeURIComponent(content)}" 
               class="bidirectional-link ${isBacklink ? 'backlink' : ''}"
               data-target="${escapedContent}">
               [[${escapedContent}]]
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
    const escapedContent = escapeHtml(content);
    return `<mark class="text-highlight">${escapedContent}</mark>`;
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

const createPurifyConfig = () => {
  return {
    ALLOWED_TAGS: [
      'a', 'abbr', 'acronym', 'address', 'area', 'article',
      'aside', 'audio', 'b', 'bdi', 'bdo', 'big', 'blockquote',
      'br', 'canvas', 'caption', 'center', 'cite', 'code',
      'col', 'colgroup', 'data', 'datalist', 'dd', 'del',
      'details', 'dfn', 'dialog', 'div', 'dl', 'dt', 'em',
      'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3',
      'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'i',
      'img', 'input', 'ins', 'kbd', 'label', 'legend', 'li',
      'main', 'map', 'mark', 'menu', 'meter', 'nav', 'ol',
      'optgroup', 'option', 'output', 'p', 'picture', 'pre',
      'progress', 'q', 'rp', 'rt', 'ruby', 's', 'samp',
      'section', 'select', 'small', 'source', 'span', 'strike',
      'strong', 'sub', 'summary', 'sup', 'table', 'tbody',
      'td', 'template', 'textarea', 'tfoot', 'th', 'thead',
      'time', 'tr', 'track', 'tt', 'u', 'ul', 'var', 'video',
      'wbr'
    ],
    ALLOWED_ATTR: [
      'id', 'class', 'href', 'src', 'alt', 'title',
      'type', 'name', 'value', 'checked', 'disabled',
      'selected', 'data-target', 'lang', 'dir',
      'width', 'height', 'controls', 'preload',
      'poster', 'autoplay', 'loop', 'muted',
      'start', 'end', 'colspan', 'rowspan',
      'scope', 'headers', 'datetime'
    ],
    ALLOW_DATA_ATTR: true,
    FORBID_TAGS: ['script', 'style', 'iframe', 'form', 'button'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'style'],
    ALLOW_UNKNOWN_PROTOCOLS: false,
    ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp|#):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
    ADD_TAGS: ['mark'],
    ADD_ATTR: ['data-target']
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
          const highlighted = hljs.highlight(str, { 
            language: lang, 
            ignoreIllegals: true 
          }).value;
          return '<pre class="hljs"><code>' + highlighted + '</code></pre>';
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
  const rawHtml = md.render(content, env);
  
  const purifyConfig = createPurifyConfig();
  const sanitizedHtml = DOMPurify.sanitize(rawHtml, purifyConfig);
  
  return { html: sanitizedHtml, headings: env.headings };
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

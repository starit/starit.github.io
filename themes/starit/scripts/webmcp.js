/* global hexo */
'use strict';

// Builds the JSON index that source/js/webmcp.js reads to answer WebMCP tool
// calls. Turned on by `webmcp.enable` in the theme config.

const { stripHTML } = require('hexo-util');

function options() {
  const theme = Object.assign({}, hexo.theme.config, hexo.config.theme_config);
  return Object.assign({ enable: false, path: 'webmcp.json' }, theme.webmcp);
}

function text(html, max) {
  const out = stripHTML(html || '').replace(/\s+/g, ' ').trim();
  return max && out.length > max ? out.slice(0, max).replace(/\s\S*$/, '') + '…' : out;
}

function names(query) {
  return query ? query.map(item => item.name) : [];
}

hexo.extend.generator.register('webmcp', function (locals) {
  const opts = options();
  if (!opts.enable) return;

  const { config } = this;
  const url_for = this.extend.helper.get('url_for').bind(this);

  const posts = locals.posts.sort('date', -1).map(post => ({
    title: post.title || 'Untitled',
    path: url_for(post.path),
    date: post.date.toISOString(),
    updated: post.updated ? post.updated.toISOString() : undefined,
    tags: names(post.tags),
    categories: names(post.categories),
    ai_assisted: post.ai_assisted ? true : undefined,
    summary: text(post.excerpt || post.content, 280)
  }));

  const pages = locals.pages.map(page => ({
    title: page.title || '',
    path: url_for(page.path).replace(/index\.html$/, ''),
    summary: text(page.content, 280)
  }));

  const index = {
    site: {
      title: config.title,
      subtitle: config.subtitle,
      description: config.description,
      author: config.author,
      url: config.url,
      language: config.language
    },
    posts,
    pages,
    builds: (locals.data && locals.data.builds) || []
  };

  return { path: opts.path, data: JSON.stringify(index) };
});

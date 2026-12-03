// WebMCP: exposes this blog to in-browser AI agents as read-only tools.
// https://developer.chrome.com/docs/ai/webmcp/imperative-api
(function () {
  'use strict';

  var mc = document.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return;

  var script = document.currentScript;
  var indexUrl = script && script.dataset.index;
  if (!indexUrl) return;

  var indexPromise;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(indexUrl, { credentials: 'same-origin' }).then(function (res) {
        if (!res.ok) throw new Error('Could not load the site index (HTTP ' + res.status + ').');
        return res.json();
      });
      indexPromise.catch(function () { indexPromise = null; });
    }
    return indexPromise;
  }

  function lower(value) {
    return String(value || '').toLowerCase();
  }

  // Resolves a path or URL on this site; refuses anything on another origin.
  function sameOrigin(path) {
    var url = new URL(String(path || '/'), location.origin);
    if (url.origin !== location.origin) throw new Error('Only pages on ' + location.origin + ' can be read.');
    return url;
  }

  function samePath(a, b) {
    var strip = function (p) { return p.replace(/index\.html$/, '').replace(/\/$/, ''); };
    return strip(a) === strip(b);
  }

  var readOnly = { readOnlyHint: true };

  var tools = [
    {
      name: 'get_site_info',
      title: 'Site info',
      description: 'Returns what this site is: its title, author, description and the main pages (path, title, short summary).',
      inputSchema: { type: 'object', properties: {} },
      annotations: readOnly,
      execute: function () {
        return loadIndex().then(function (index) {
          return { site: index.site, pages: index.pages };
        });
      }
    },
    {
      name: 'list_posts',
      title: 'List posts',
      description: 'Lists blog posts, newest first, with path, date, tags, categories and a short summary. ' +
        'Optionally filter by a search query (matched against title, summary and tags), a tag or a category. ' +
        'Use read_page with a returned path to get the full text.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Words to look for in the title, summary or tags.' },
          tag: { type: 'string', description: 'Only posts with this tag.' },
          category: { type: 'string', description: 'Only posts in this category, e.g. "notes".' },
          limit: { type: 'integer', minimum: 1, maximum: 100, description: 'Maximum posts to return (default 20).' }
        }
      },
      annotations: readOnly,
      execute: function (input) {
        input = input || {};
        return loadIndex().then(function (index) {
          var words = lower(input.query).split(/\s+/).filter(Boolean);
          var tag = lower(input.tag);
          var category = lower(input.category);
          var posts = index.posts.filter(function (post) {
            if (tag && !post.tags.some(function (t) { return lower(t) === tag; })) return false;
            if (category && !post.categories.some(function (c) { return lower(c) === category; })) return false;
            if (words.length) {
              var hay = lower([post.title, post.summary].concat(post.tags, post.categories).join(' '));
              return words.every(function (w) { return hay.indexOf(w) !== -1; });
            }
            return true;
          });
          var limit = Math.min(Math.max(parseInt(input.limit, 10) || 20, 1), 100);
          return { total: posts.length, posts: posts.slice(0, limit) };
        });
      }
    },
    {
      name: 'read_page',
      title: 'Read page',
      description: 'Returns the full text of a post or page on this site, given its path (for example one from list_posts), ' +
        'along with its title and, for posts, date and tags.',
      inputSchema: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Path of the page on this site, e.g. "/2023/08/12/hello-world/".' }
        },
        required: ['path']
      },
      annotations: readOnly,
      execute: function (input, options) {
        var url = sameOrigin(input && input.path);
        var signal = options && options.signal;
        return Promise.all([
          loadIndex().catch(function () { return null; }),
          fetch(url.href, { credentials: 'same-origin', signal: signal }).then(function (res) {
            if (!res.ok) throw new Error('No page at ' + url.pathname + ' (HTTP ' + res.status + ').');
            return res.text();
          })
        ]).then(function (results) {
          var index = results[0];
          var doc = new DOMParser().parseFromString(results[1], 'text/html');
          var body = doc.querySelector('main .prose') || doc.querySelector('main') || doc.body;
          var heading = doc.querySelector('main h1');
          var post = index && index.posts.filter(function (p) { return samePath(p.path, url.pathname); })[0];
          var result = {
            path: url.pathname,
            title: post ? post.title : (heading ? heading.textContent.trim() : doc.title),
            text: (body.innerText || body.textContent || '').replace(/\n{3,}/g, '\n\n').trim()
          };
          if (post) {
            result.date = post.date;
            result.tags = post.tags;
            result.categories = post.categories;
            if (post.ai_assisted) result.ai_assisted = true;
          }
          return result;
        });
      }
    },
    {
      name: 'list_builds',
      title: 'List builds',
      description: 'Lists the products the author has built: name, description, live URL, source repo, tools used, status and date.',
      inputSchema: { type: 'object', properties: {} },
      annotations: readOnly,
      execute: function () {
        return loadIndex().then(function (index) {
          return { builds: index.builds };
        });
      }
    }
  ];

  tools.forEach(function (tool) {
    Promise.resolve()
      .then(function () { return mc.registerTool(tool); })
      .catch(function (err) { console.warn('[webmcp] could not register ' + tool.name + ':', err); });
  });
})();

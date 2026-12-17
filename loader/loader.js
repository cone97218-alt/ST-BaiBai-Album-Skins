/* eslint-disable */
/**
 * 柏宝绘相册 · 外置皮肤仓库热更新加载器 v1.0.0
 *
 * 特点：
 * 1. 免构建：自动读取 GitHub 仓库 skins/ 目录下的所有 .json 与 .js 皮肤文件；
 * 2. 防旧缓存：先拉取最新 commit SHA，再用多节点 CDN@<sha> + raw 竞速；
 * 3. IndexedDB 缓存：冷启动秒挂皮肤，后台静默检查更新。
 */
(function () {
  'use strict';

  var OWNER = 'cone97218-alt';
  var REPO = 'ST-BaiBai-Album-Skins';
  var BRANCH = 'main';
  var SKINS_DIR = 'skins';
  var DB_NAME = 'st-baibai-album-skins-loader';
  var STORE = 'cache';
  var KEY_SHA = 'skins_sha';
  var KEY_ITEMS = 'skins_items';

  var host = window.parent && window.parent !== window ? window.parent : window;
  var RT_KEY = '__ST_BAI_BAI_ALBUM_SKINS_CLEANUP__';
  var APPLIED_IDS_KEY = '__ST_BAI_BAI_ALBUM_SKINS_IDS__';
  var state = { busy: false };

  function log() {
    try {
      console.log.apply(console, ['[相册皮肤 loader]'].concat([].slice.call(arguments)));
    } catch (e) {}
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        reject(new Error('timeout'));
      }, ms || 7000);
      Promise.resolve(promise).then(
        function (val) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(val);
        },
        function (err) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(err);
        },
      );
    });
  }

  function fetchText(url, ms) {
    return withTimeout(
      fetch(url, { cache: 'no-store', credentials: 'omit' }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      }),
      ms || 7000,
    );
  }

  function firstFulfilled(promises) {
    return new Promise(function (resolve, reject) {
      var pending = promises.length;
      var errors = [];
      if (!pending) return reject(new Error('empty'));
      promises.forEach(function (p, i) {
        Promise.resolve(p).then(resolve, function (err) {
          errors[i] = err;
          if (--pending === 0) reject(errors[0] || new Error('all failed'));
        });
      });
    });
  }

  function openDb() {
    return new Promise(function (resolve, reject) {
      var idb = host.indexedDB || window.indexedDB;
      if (!idb) return reject(new Error('no indexedDB'));
      var req = idb.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function dbGet(key) {
    return openDb()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction(STORE, 'readonly');
          var req = tx.objectStore(STORE).get(key);
          req.onsuccess = function () { db.close(); resolve(req.result); };
          req.onerror = function () { db.close(); resolve(null); };
        });
      })
      .catch(function () { return null; });
  }

  function dbSet(key, value) {
    return openDb()
      .then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(value, key);
          tx.oncomplete = function () { db.close(); resolve(true); };
          tx.onerror = function () { db.close(); resolve(false); };
        });
      })
      .catch(function () { return false; });
  }

  function fetchFileAtSha(sha, path) {
    var ref = sha || BRANCH;
    var urls = [
      'https://fastly.jsdelivr.net/gh/' + OWNER + '/' + REPO + '@' + ref + '/' + path,
      'https://gcore.jsdelivr.net/gh/' + OWNER + '/' + REPO + '@' + ref + '/' + path,
      'https://testingcf.jsdelivr.net/gh/' + OWNER + '/' + REPO + '@' + ref + '/' + path,
      'https://cdn.jsdelivr.net/gh/' + OWNER + '/' + REPO + '@' + ref + '/' + path,
      'https://raw.githubusercontent.com/' + OWNER + '/' + REPO + '/' + ref + '/' + path,
    ];
    return firstFulfilled(urls.map(function (u) { return fetchText(u, 7000); }));
  }

  function fetchLatestSha() {
    var url = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/commits/' + BRANCH + '?t=' + Date.now();
    return fetchText(url, 4500).then(function (raw) {
      var data = JSON.parse(raw);
      return data && typeof data.sha === 'string' ? data.sha : '';
    });
  }

  function listSkinFiles(sha) {
    var ref = sha || BRANCH;
    var apiUrl =
      'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + SKINS_DIR + '?ref=' + encodeURIComponent(ref);
    return fetchText(apiUrl, 5000)
      .then(function (raw) {
        var list = JSON.parse(raw);
        if (!Array.isArray(list)) return [];
        return list
          .filter(function (item) {
            return (
              item &&
              item.type === 'file' &&
              typeof item.name === 'string' &&
              /\.(json|js)$/i.test(item.name) &&
              item.name !== 'index.json'
            );
          })
          .map(function (item) { return item.path; });
      })
      .catch(function () {
        // GitHub API 受限时回落到可选的 skins/index.json
        return fetchFileAtSha(ref, SKINS_DIR + '/index.json')
          .then(function (raw) {
            var arr = JSON.parse(raw);
            return Array.isArray(arr)
              ? arr
                  .filter(function (name) { return typeof name === 'string' && /\.(json|js)$/i.test(name); })
                  .map(function (name) { return name.indexOf('/') >= 0 ? name : SKINS_DIR + '/' + name; })
              : [];
          })
          .catch(function () { return []; });
      });
  }

  function applySkins(items) {
    var album = host.STBaiBaiAlbum;
    if (!album || typeof album.registerSkin !== 'function') return { added: 0, removed: 0 };
    var prevIds = Array.isArray(host[APPLIED_IDS_KEY]) ? host[APPLIED_IDS_KEY] : [];
    var nextIds = [];
    var added = 0;

    if (Array.isArray(items)) {
      items.forEach(function (item) {
        if (!item || !item.code) return;
        try {
          if (/\.json$/i.test(item.path)) {
            var skin = JSON.parse(item.code);
            if (skin && typeof skin === 'object' && album.registerSkin(skin)) {
              added += 1;
              if (typeof skin.id === 'string' && nextIds.indexOf(skin.id) < 0) nextIds.push(skin.id);
            }
          } else if (/\.js$/i.test(item.path)) {
            var before = typeof album.skins === 'function' ? album.skins().map(function (s) { return s.id; }) : [];
            var fn = new Function('album', 'host', 'doc', item.code);
            fn(album, host, host.document);
            added += 1;
            if (typeof album.skins === 'function') {
              album.skins().forEach(function (s) {
                if (before.indexOf(s.id) < 0 && nextIds.indexOf(s.id) < 0) nextIds.push(s.id);
              });
            }
          }
        } catch (err) {
          log('皮肤加载失败:', item.path, err);
        }
      });
    }

    var removed = 0;
    if (typeof album.unregisterSkin === 'function') {
      prevIds.forEach(function (id) {
        if (nextIds.indexOf(id) < 0 && album.unregisterSkin(id)) removed += 1;
      });
    }
    host[APPLIED_IDS_KEY] = nextIds;
    if (added > 0 || removed > 0) log('同步外置皮肤:', { added: added, removed: removed });
    return { added: added, removed: removed };
  }

  function waitForAlbum(cb) {
    if (host.STBaiBaiAlbum && typeof host.STBaiBaiAlbum.registerSkin === 'function') {
      cb();
      return;
    }
    var onReady = function () {
      if (host.STBaiBaiAlbum && typeof host.STBaiBaiAlbum.registerSkin === 'function') {
        host.removeEventListener('st-baibai-album:ready', onReady);
        cb();
      }
    };
    host.addEventListener('st-baibai-album:ready', onReady);
  }

  function fetchRemoteSkins() {
    if (state.busy) return Promise.resolve(false);
    state.busy = true;
    return fetchLatestSha()
      .catch(function () { return ''; })
      .then(function (sha) {
        return dbGet(KEY_SHA).then(function (cachedSha) {
          if (sha && cachedSha && sha === cachedSha) {
            return { unchanged: true, sha: sha, items: null };
          }
          return listSkinFiles(sha).then(function (paths) {
            if (!paths.length) return { unchanged: false, sha: sha, items: [] };
            return Promise.all(
              paths.map(function (p) {
                return fetchFileAtSha(sha, p)
                  .then(function (code) { return { path: p, code: code }; })
                  .catch(function () { return null; });
              }),
            ).then(function (results) {
              var valid = results.filter(Boolean);
              return { unchanged: false, sha: sha, items: valid };
            });
          });
        });
      })
      .then(function (res) {
        state.busy = false;
        if (!res || res.unchanged || !res.items) return false;
        if (res.sha) void dbSet(KEY_SHA, res.sha);
        void dbSet(KEY_ITEMS, res.items);
        waitForAlbum(function () {
          var r = applySkins(res.items);
          if ((r.added > 0 || r.removed > 0) && host.toastr && typeof host.toastr.success === 'function') {
            var parts = [];
            if (r.added > 0) parts.push('加载 ' + r.added + ' 个');
            if (r.removed > 0) parts.push('移除 ' + r.removed + ' 个');
            host.toastr.success('外置皮肤已同步：' + parts.join('，'), '相册皮肤库');
          }
        });
        return true;
      })
      .catch(function (err) {
        state.busy = false;
        log('拉取远端皮肤失败:', err);
        return false;
      });
  }

  if (typeof host[RT_KEY] === 'function') {
    try { host[RT_KEY](); } catch (e) {}
  }

  dbGet(KEY_ITEMS).then(function (cached) {
    if (Array.isArray(cached) && cached.length) {
      waitForAlbum(function () { applySkins(cached); });
    }
    void fetchRemoteSkins();
  });

  host.STBaiBaiAlbumSkinsLoader = {
    reload: function () {
      return dbSet(KEY_SHA, '').then(function () { return fetchRemoteSkins(); });
    },
  };

  host[RT_KEY] = function () {
    if (host.STBaiBaiAlbumSkinsLoader) delete host.STBaiBaiAlbumSkinsLoader;
  };
})();

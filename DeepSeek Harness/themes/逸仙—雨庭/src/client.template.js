/* ============================================================================
 * 逸仙—雨庭 · Misty Courtyard —— DSH Web 客户端入口
 * 由 src/client.template.js + src/theme.css + src/overrides.json 生成 client.js
 * ========================================================================== */
window.__ModuleLoader__.load({
  id: 'dsh-yat-sen-theme',
  factory() {
    /* 构建时由 build.cjs 注入 */
    const CSS = __YS_CSS_JSON__;
    const TOKENS = __YS_TOKENS_JSON__;

    const HOST_ATTR = 'data-dsh-yat-sen';
    const SOURCE = 'dsh-yat-sen-theme';
    const CENTER_ATTR = 'data-ys-center';
    const SIDEBAR_ATTR = 'data-ys-sidebar';
    const RIGHTBAR_ATTR = 'data-ys-rightbar';
    const COMPOSER_ATTR = 'data-ys-composer';

    function classOf(el) {
      return el && typeof el.className === 'string' ? el.className : '';
    }

    /* 侧栏：优先用布局中稳定的类名片段；类名哈希变化时退回几何兜底 */
    function findSidebarColumn() {
      const direct = document.querySelector('[class*="_sidebarCol"]');
      if (direct) return direct;
      let node = document.elementFromPoint(8, Math.round(window.innerHeight * 0.45));
      let found = null;
      for (let i = 0; i < 16 && node && node !== document.body && node !== document.documentElement; i++) {
        const r = node.getBoundingClientRect();
        if (r.width > 30 && r.width < 500 && r.height >= window.innerHeight * 0.55 && r.left < 40 && r.right < window.innerWidth * 0.46) {
          found = node;
        }
        node = node.parentElement;
      }
      return found;
    }

    /* 右栏：右半边面积最大的 dockkit 宿主（与常见主题插件相同的判定） */
    function findRightbarHost() {
      const hosts = Array.from(document.querySelectorAll('[data-dockkit-host]'));
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let picked = null;
      let pickedLeft = -Infinity;
      for (const host of hosts) {
        const r = host.getBoundingClientRect();
        if (r.width < 200 || r.height < vh * 0.4 || r.left < vw * 0.5) continue;
        if (r.left >= pickedLeft) { pickedLeft = r.left; picked = host; }
      }
      return picked;
    }

    /* 输入卡：从 contenteditable 往上找那张带按钮、足够宽的 card */
    function findComposerCard(center) {
      const scope = center || document;
      const editables = scope.querySelectorAll('[contenteditable="true"]');
      for (const editable of editables) {
        let node = editable;
        for (let i = 0; i < 9 && node && node !== document.body && node !== document.documentElement; i++) {
          if (node.nodeType === 1) {
            const r = node.getBoundingClientRect();
            if (r.width >= 300 && r.height >= 60 && node.querySelector('button')) {
              if (/_card(\b|_)/.test(classOf(node)) || r.height >= 90) return node;
            }
          }
          node = node.parentElement;
        }
      }
      return null;
    }

    return {
      inject: ['theme'],
      apply(ctx) {
        /* 1. 样式表 */
        ctx.effect(() => {
          const styleTag = document.createElement('style');
          styleTag.setAttribute('data-dsh-yat-sen-theme', '');
          styleTag.textContent = CSS;
          document.head.appendChild(styleTag);
          return () => styleTag.remove();
        });

        /* 2. 根标记（CSS 的作用域） */
        ctx.effect(() => {
          document.documentElement.setAttribute(HOST_ATTR, '');
          return () => document.documentElement.removeAttribute(HOST_ATTR);
        });

        /* 3. 全量浅色调色板覆盖：无论用户选浅色/深色/跟随系统，都是同一张宣纸 */
        ctx.effect(() => ctx.theme.overrideTokens(SOURCE, TOKENS));

        /* 4. 给没有稳定 data 属性的容器打标 */
        ctx.effect(() => {
          let sidebarEl = null;
          let centerEl = null;
          let rightbarEl = null;
          let composerEl = null;
          let timer = 0;

          const detach = (el, attr) => {
            if (el && el.isConnected) el.removeAttribute(attr);
          };

          const sync = () => {
            const nextCenter = document.querySelector('[class*="_centerCol"]');
            if (centerEl !== nextCenter) {
              detach(centerEl, CENTER_ATTR);
              centerEl = nextCenter;
            }
            if (centerEl) centerEl.setAttribute(CENTER_ATTR, '');

            const nextSidebar = findSidebarColumn();
            if (sidebarEl !== nextSidebar) {
              detach(sidebarEl, SIDEBAR_ATTR);
              sidebarEl = nextSidebar;
            }
            if (sidebarEl) sidebarEl.setAttribute(SIDEBAR_ATTR, '');

            const nextRightbar = findRightbarHost();
            if (rightbarEl !== nextRightbar) {
              detach(rightbarEl, RIGHTBAR_ATTR);
              rightbarEl = nextRightbar;
            }
            if (rightbarEl) rightbarEl.setAttribute(RIGHTBAR_ATTR, '');

            const nextComposer = findComposerCard(centerEl);
            if (composerEl !== nextComposer) {
              detach(composerEl, COMPOSER_ATTR);
              composerEl = nextComposer;
            }
            if (composerEl) composerEl.setAttribute(COMPOSER_ATTR, '');
          };

          const schedule = () => {
            if (timer) return;
            timer = window.setTimeout(() => { timer = 0; sync(); }, 150);
          };

          sync();
          if (document.body) {
            const observer = new MutationObserver(schedule);
            observer.observe(document.documentElement, { childList: true, subtree: true });
            window.addEventListener('resize', schedule);
            const interval = window.setInterval(sync, 900);

            return () => {
              observer.disconnect();
              window.removeEventListener('resize', schedule);
              window.clearInterval(interval);
              if (timer) window.clearTimeout(timer);
              detach(sidebarEl, SIDEBAR_ATTR);
              detach(centerEl, CENTER_ATTR);
              detach(rightbarEl, RIGHTBAR_ATTR);
              detach(composerEl, COMPOSER_ATTR);
            };
          }
          return undefined;
        });
      },
    };
  },
});

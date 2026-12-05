import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type DefaultTheme } from 'vitepress';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(rootDir, 'docs');

const EN_PREFIX = '/en';
const SITE_URL = 'https://health.isharkfly.com/';
const FORUM_URL = 'https://www.isharkfly.com';
const DOCS_PORTAL_URL = 'https://docs.isharkfly.com/';
const REPO_URL = 'https://src.sharkdat.com/iSharkFly-Docs/HealthIT';

// iSharkFly links shown as a dropdown at the end of the nav bar.
function isharkflyNav(zh: boolean): DefaultTheme.NavItem {
  return {
    text: 'iSharkFly',
    items: [
      { text: zh ? 'iSharkFly' : 'iSharkFly', link: FORUM_URL },
      { text: zh ? '文档导航' : 'Docs Portal', link: DOCS_PORTAL_URL },
      { text: zh ? '本站源码' : 'Source Code', link: REPO_URL },
    ],
  };
}

const zhThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: '本页目录' },
  docFooter: { prev: '上一页', next: '下一页' },
  darkModeSwitchLabel: '外观',
  lightModeSwitchTitle: '切换到浅色模式',
  darkModeSwitchTitle: '切换到深色模式',
  sidebarMenuLabel: '菜单',
  returnToTopLabel: '回到顶部',
  langMenuLabel: '切换语言',
  skipToContentLabel: '跳到正文',
  notFound: {
    title: '页面未找到',
    quote: '你要找的页面不存在，或者已经被移动。',
    linkLabel: '返回首页',
    linkText: '返回首页',
  },
  footer: {
    message: '基于 MIT 许可证发布。',
    copyright: `版权所有 © 2025-${new Date().getFullYear()} iSharkFly.com`,
  },
};

const zhSearchText = {
  button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
  modal: {
    displayDetails: '显示详细列表',
    resetButtonTitle: '清除查询',
    backButtonTitle: '关闭搜索',
    noResultsText: '没有找到结果',
    footer: {
      selectText: '选择',
      selectKeyAriaLabel: '回车',
      navigateText: '切换',
      navigateUpKeyAriaLabel: '向上',
      navigateDownKeyAriaLabel: '向下',
      closeText: '关闭',
      closeKeyAriaLabel: 'Esc',
    },
  },
};

// 中文侧边栏；英文侧边栏由 mapSidebar 从这里生成。
const sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'FHIR',
    collapsed: true,
    link: '/fhir/',
    items: [
      { text: '简介', link: '/fhir/introduction/' },
      { text: '开发者眼中的 FHIR', link: '/fhir/introduction/toreader' },
      { text: 'FHIR 实现', link: '/fhir/introduction/fhir-overview' },
      { text: 'FHIR 开发者指南', link: '/fhir/introduction/fhir-dev-guide' },
      { text: '开放数据专题', link: '/fhir/introduction/open-data-is-coming' },
    ],
  },
  { text: 'Mumps', link: '/mumps/' },
  { text: '术语和参考', link: '/REFERENCE' },
];

const enThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: 'On this page' },
  footer: {
    message: 'Released under the MIT License.',
    copyright: `Copyright © 2025-${new Date().getFullYear()} iSharkFly.com`,
  },
};

// 侧边栏只维护中文一份，英文侧边栏的文字由下表翻译，没有列出的保持原文。
const enSidebarText: Record<string, string> = {
  '简介': 'Introduction',
  '开发者眼中的 FHIR': 'FHIR for Developers',
  'FHIR 实现': 'FHIR Implementation',
  'FHIR 开发者指南': 'FHIR Developer Guide',
  '开放数据专题': 'Open Data',
  '术语和参考': 'Glossary & References',
};

// 列出某个目录下的 .md 页面（相对路径）；根目录下跳过 en、public。
function listPages(dir: string, rel = ''): string[] {
  if (!fs.existsSync(dir))
    return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const entryRel = rel + entry.name;
    if (entry.isDirectory()) {
      if (!rel && ['en', 'public'].includes(entry.name))
        return [];
      return listPages(path.join(dir, entry.name), `${entryRel}/`);
    }
    return entry.name.endsWith('.md') ? [entryRel] : [];
  });
}

const pagesByLanguage = {
  zh: listPages(srcDir),
  en: listPages(path.join(srcDir, 'en')),
};
const enPages = new Set(pagesByLanguage.en);

// 站内链接对应的 .md 页面，例如 /work/ -> work/index.md，/ai/9537-mac -> ai/9537-mac.md。
function linkToPages(link: string): string[] {
  const p = link.replace(/^\//, '').replace(/[#?].*$/, '');
  if (p === '' || p.endsWith('/'))
    return [`${p}index.md`];
  if (p.endsWith('.md'))
    return [p];
  return [`${p}.md`, `${p}/index.md`];
}

// 英文版有这一页就指向 /en/...，否则仍指向中文页面，避免 404。
function enLink(link: string) {
  if (!link.startsWith('/'))
    return link;
  return linkToPages(link).some(page => enPages.has(page)) ? EN_PREFIX + link : link;
}

function mapSidebar(
  items: DefaultTheme.SidebarItem[],
  mapLink: (link: string) => string,
  mapText: (text: string) => string,
): DefaultTheme.SidebarItem[] {
  return items.map(item => ({
    ...item,
    ...(item.text ? { text: mapText(item.text) } : {}),
    ...(item.link ? { link: mapLink(item.link) } : {}),
    ...(item.items ? { items: mapSidebar(item.items, mapLink, mapText) } : {}),
  }));
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: 'docs',
  lang: 'zh-CN',
  title: 'iSharkFly Health 文档',
  description: 'iSharkFly - Health',
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'iSharkFly Health 文档',
      description: 'iSharkFly - Health',
      themeConfig: {
        ...zhThemeText,
        nav: [
          { text: '主页', link: '/' },
          isharkflyNav(true),
        ],
        sidebar,
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: `${EN_PREFIX}/`,
      title: 'iSharkFly Health Docs',
      description: 'iSharkFly - Health',
      themeConfig: {
        ...enThemeText,
        nav: [
          { text: 'Home', link: `${EN_PREFIX}/` },
          isharkflyNav(false),
        ],
        sidebar: mapSidebar(sidebar, enLink, text => enSidebarText[text] ?? text),
      },
    },
  },
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: true,
  sitemap: {
    hostname: SITE_URL,
  },
  head: [
    // Google Tag Manager
    ['script', {}, `(function (w, d, s, l, i) {
        w[l] = w[l] || [];
        w[l].push({
            'gtm.start':
                new Date().getTime(), event: 'gtm.js'
        });
        var f = d.getElementsByTagName(s)[0],
            j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
        j.async = true;
        j.src =
            'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
        f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-W3NL9V');`],
    // End Google Tag Manager
    // Matomo Tag Manager
    ['script', {}, `var _mtm = window._mtm = window._mtm || [];
    _mtm.push({'mtm.startTime': (new Date().getTime()), 'event': 'mtm.Start'});
    (function() {
      var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
      g.async=true; g.src='https://analytics.sharkdat.com/js/container_yMtZdGlf.js'; s.parentNode.insertBefore(g,s);
    })();`],
    // End Matomo Tag Manager
    // Google AdSense
    ['script', {
      async: '',
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4797644559430915',
      crossorigin: 'anonymous',
    }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: {
      provider: 'local',
      options: {
        locales: {
          root: { translations: zhSearchText },
        },
      },
    },
    socialLinks: [
      { icon: 'git', link: `${REPO_URL}.git` },
    ],
    editLink: undefined,
    languageSwitcher: {
      enPrefix: EN_PREFIX,
      pages: pagesByLanguage,
    },
  } as DefaultTheme.Config,
  vite: {
    build: { chunkSizeWarningLimit: 4096 },
    resolve: {
      // 用自定义的语言切换组件替换默认主题的翻译菜单（与 Angular-iSharkFly-Com 一致）：
      // 对应语言没有当前页面时跳到该语言首页，而不是 404。
      alias: [
        {
          find: /^.*\/VPNavBarTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavBarLanguageSwitcher.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPNavScreenTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavScreenLanguageSwitcher.vue', import.meta.url)),
        },
      ],
    },
  },
});

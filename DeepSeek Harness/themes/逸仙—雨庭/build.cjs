/* 逸仙—雨庭 · Misty Courtyard 主题构建脚本（无第三方依赖）
 * 用法：从本目录执行 `node build.cjs`。
 * 产物：client.js（样式表与 token 表内联）。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const src = path.join(root, 'src');
const pkg = root;

function must(rel) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) throw new Error('缺少文件：' + file);
  return file;
}

/* ---------- 1. 壁纸与样式表 ---------- */
const jpg = fs.readFileSync(must('assets/yat-sen.jpg'));
if (jpg.length > 900 * 1024) throw new Error('壁纸过大：' + jpg.length + ' bytes');
const wallpaper = 'data:image/jpeg;base64,' + jpg.toString('base64');

let css = fs.readFileSync(path.join(src, 'theme.css'), 'utf8');
const placeholderCount = (css.match(/__YS_WALLPAPER__/g) || []).length;
if (placeholderCount !== 1) throw new Error('theme.css 应只包含 1 个 __YS_WALLPAPER__ 占位，实际 ' + placeholderCount);
css = css.replace('__YS_WALLPAPER__', () => wallpaper);
if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(css)) throw new Error('CSS 含非法控制字符');
if (!/\[data-ys-center\]/.test(css) || !/\[data-ys-sidebar\]/.test(css)) throw new Error('CSS 缺少容器作用域规则');

/* ---------- 2. token 表 ---------- */
const raw = JSON.parse(fs.readFileSync(path.join(src, 'overrides.json'), 'utf8'));
const tokens = {};
for (const group of Object.keys(raw)) {
  for (const [name, value] of Object.entries(raw[group] || {})) {
    if (!name.startsWith('--')) throw new Error('非法 token 名：' + name);
    if (typeof value !== 'string' || !value.trim()) throw new Error('非法 token 值：' + name);
    tokens[name] = { light: value, dark: value };
  }
}
if (Object.keys(tokens).length < 100) throw new Error('token 数量不足：' + Object.keys(tokens).length);
if (!tokens['--dsw-alias-bg-base']) throw new Error('缺少 --dsw-alias-bg-base');
delete tokens['--dsw-alias-bg-base']; /* 交给“纸面”CSS 接管，避免不透明铺底 */

/* ---------- 3. 客户端脚本 ---------- */
let client = fs.readFileSync(path.join(src, 'client.template.js'), 'utf8');
for (const ph of ['__YS_CSS_JSON__', '__YS_TOKENS_JSON__']) {
  if (client.split(ph).length !== 2) throw new Error('模板占位数量错误：' + ph);
}
client = client.replace('__YS_CSS_JSON__', () => JSON.stringify(css));
client = client.replace('__YS_TOKENS_JSON__', () => JSON.stringify(tokens));
if (/__YS_[A-Z_]+__/.test(client)) throw new Error('client.js 仍含未替换占位符');

fs.mkdirSync(pkg, { recursive: true });
fs.writeFileSync(path.join(pkg, 'client.js'), client, 'utf8');

console.log(JSON.stringify({
  client: path.join(pkg, 'client.js'),
  bytes: Buffer.byteLength(client, 'utf8'),
  css: css.length,
  tokens: Object.keys(tokens).length,
  wallpaper: jpg.length,
  wallpaperDataUrl: wallpaper.length,
}, null, 2));

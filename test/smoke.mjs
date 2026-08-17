// 独立冒烟测试：导入 dsh-zhipu 安装副本并实测 搜索 + 阅读 + 视觉 + 纯变换。
// 走 profile node_modules 安装副本（junction 解析 @deepseek-ai/*）。
// 默认测 web，可传 headless。注意:真实调用消耗 Coding Plan 额度(约 3 次)。
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const envText = readFileSync(homedir() + '/.dsh/.env', 'utf8');
const key = envText.split(/\r?\n/).find((l) => /^ZAI_API_KEY=/.test(l))?.slice('ZAI_API_KEY='.length)?.trim();
if (!key) {
	console.error('FAIL: ZAI_API_KEY not found in ~/.dsh/.env');
	process.exit(1);
}

const profile = process.argv[2] ?? 'web';
const pluginUrl = pathToFileURL(homedir() + `/.dsh/profiles/${profile}/node_modules/dsh-zhipu/lib/index.js`).href;
const mod = await import(pluginUrl);
console.log('module loaded:', mod.name, '| search:', mod.ZhipuSearchProvider !== undefined, '| reader:', mod.ZhipuReaderProvider !== undefined, '| vision:', mod.DEFAULT_MODEL, '| tasks:', mod.TASK_KEYS.length);
if (mod.TASK_KEYS.length !== 8) { console.error('FAIL: expected 8 task modes'); process.exit(1); }

const makeOptions = (over = {}) => ({
	apiKey: key,
	baseURL: 'https://open.bigmodel.cn',
	searchEngine: 'search_pro',
	contentSize: 'medium',
	returnFormat: 'markdown',
	noCache: false,
	retainImages: false,
	maxResponseChars: 10485760,
	codingBaseURL: 'https://open.bigmodel.cn/api/coding',
	model: 'glm-4.6v',
	maxTokens: 32768,
	timeoutMs: 120000,
	maxSourceBytes: 9437184,
	...over
});

// 1) 搜索
const search = new mod.ZhipuSearchProvider(() => makeOptions());
const r = await search.search({ query: '智谱 GLM-5.2 发布', maxResults: 5 });
console.log('SEARCH sources:', r.sources.length, '| all http(s):', r.sources.every((s) => /^https?:\/\//.test(s.url)));
if (r.sources.length === 0) { console.error('FAIL: no search sources'); process.exit(1); }

// 2) 阅读
const reader = new mod.ZhipuReaderProvider(() => makeOptions());
const f = await reader.fetch({ url: 'https://example.com/' });
console.log('FETCH status:', f.statusCode, '| kind:', f.body.kind, '| body len:', f.body.content.length);
if (f.statusCode !== 200 || f.body.content.length === 0) { console.error('FAIL: fetch result bad'); process.exit(1); }

// 3) 视觉（真实调用）
const TINY_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const client = new mod.VisionClient(() => makeOptions());
const content = await client.analyze({
	system: mod.TASKS.image_analysis.system,
	userText: '用一句话描述这张图片。',
	imageSources: [`data:image/png;base64,${TINY_PNG}`]
});
console.log('VISION OK (first 80):', content.replace(/\s+/g, ' ').slice(0, 80));
if (content.length === 0) { console.error('FAIL: empty vision content'); process.exit(1); }

// 4) 坏 key / 缺 key
try {
	await new mod.ZhipuSearchProvider(() => makeOptions({ apiKey: 'sk-invalid' })).search({ query: 't' });
	console.log('FAIL: invalid key did not throw'); process.exit(1);
} catch (e) { console.log('invalid-key error OK | code:', e.code); }
try {
	await new mod.ZhipuReaderProvider(() => ({ baseURL: 'https://open.bigmodel.cn', resolveApiKey: async () => undefined, apiKeyEnv: 'ZAI_API_KEY' })).fetch({ url: 'https://example.com/' });
	console.log('FAIL: missing key did not throw'); process.exit(1);
} catch (e) { console.log('missing-key error OK | code:', e.code); }

// 5) analyzeMessages 纯变换：替换 + 失败保留原块
const messages = [
	{ role: 'user', content: [
		{ type: 'text', text: '看看这张图' },
		{ type: 'image', attachment: { attachmentId: 'img-1', mediaType: 'image/png', width: 10, height: 10 } }
	] },
	{ role: 'user', content: [ { type: 'text', text: '纯文本消息应原样通过' } ] }
];
const transformed = await mod.analyzeMessages(messages, async (b) => `[image ${b.attachment.attachmentId} 10x10 | vision] 测试图`, undefined);
if (transformed[0].content[1].text.includes('img-1') && transformed[1].content[0].text === '纯文本消息应原样通过') {
	console.log('transform OK');
} else { console.error('FAIL: transform wrong'); process.exit(1); }
const failing = await mod.analyzeMessages(messages, async () => { throw new Error('boom'); }, undefined);
if (failing[0].content[1].type === 'image') {
	console.log('failure keeps original block OK');
} else { console.error('FAIL: failure path wrong'); process.exit(1); }

console.log('ALL CHECKS PASSED');

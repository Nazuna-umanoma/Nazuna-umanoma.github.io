// plot.js - プロット帳の処理
//
// 入力内容はこのブラウザの localStorage（キー：plot-planner-v1）にだけ保存します。
// サーバーや外部サービスへは何も送りません（fetch・XHR・アナリティクス・外部フォームは使わない）。
// ユーザーの入力は必ず textContent / value で表示し、innerHTML には入れません。
//
// 前半：項目の定義と、書き出し（Markdown・テキスト）・読み込みの処理（画面に関係しないので Node でも動く）
// 後半：画面の組み立てと操作

const STORAGE_KEY = 'plot-planner-v1';

// ───────────────────────────── 項目の定義 ─────────────────────────────
// label は書き出しの「**欄名**」・読み込みの目印にも使うので、同じ項目の中で重ならないようにする。
// single: true は1行の欄（見た目が低いだけで、改行も入れられる）。big: true は大きめの欄。

const SECTIONS = [
    {
        key: 'basic', num: '01', title: '作品の基本', chip: '基本', type: 'fields',
        fields: [
            { key: 'title', label: '仮タイトル', single: true, help: '書き出したときの大見出しになります。あとで変えて構いません。', placeholder: '仮のタイトル' },
            { key: 'altTitles', label: 'タイトルの他案', single: true, help: '思いついた候補を並べておく欄です。', placeholder: '案1／案2／案3' },
            { key: 'genre', label: 'ジャンル', single: true, help: '近いものをいくつでも。', placeholder: '例：青春、ミステリー、ファンタジー' },
            { key: 'length', label: '想定の分量', single: true, help: '文字数や話数の目安。', placeholder: '例：短編（1万字）、全5話' },
            { key: 'period', label: '物語の期間', single: true, help: '物語の中で流れる時間。', placeholder: '例：ある夏の1週間、10年間' },
            { key: 'logline', label: '一行で言うと', help: '誰が、何をして、どうなる話か。', placeholder: '〇〇が〇〇して、〇〇になる話' },
        ],
    },
    {
        key: 'want', num: '02', title: 'やりたいこと', chip: 'やりたいこと', type: 'fields',
        fields: [
            { key: 'want', label: 'やりたいこと', big: true, help: '書きたい場面・関係・気持ちを、思いつくまま。', placeholder: 'この話で書きたいこと' },
            { key: 'theme', label: 'テーマ', help: '作品の底に流れている考え。', placeholder: '一言でも、文章でも' },
            { key: 'question', label: '物語が問いかけること', help: '読者に投げかけたい問い。', placeholder: '〇〇とは何か？／〇〇してよいのか？' },
            { key: 'answer', label: '結末で示したい答え', help: '問いに対する、この作品なりの答え。', placeholder: '最後にたどり着く答え' },
            { key: 'musts', label: '譲れないこと', help: '何があっても守りたい要素。', placeholder: '外せない場面・設定・結末など' },
            { key: 'rules', label: '書き方のルール・避けたいこと', help: '視点・人称・文体の決まりや、やらないと決めたこと。', placeholder: '例：一人称、主人公の視点だけで書く' },
        ],
    },
    {
        key: 'aim', num: '03', title: '読み味・目指すところ', chip: '読み味', type: 'fields',
        fields: [
            { key: 'feel', label: '読み味・読後感', help: '読み終えたとき、どんな気持ちになってほしいか。', placeholder: '例：切ないけれど前を向ける' },
            { key: 'refs', label: '参考作品・模倣先', help: '雰囲気・構成・文体で手本にしたいもの。', placeholder: '作品名と、どこを参考にしたいか' },
            { key: 'readers', label: '読んでほしい人', help: '届けたい相手を思い浮かべて。', placeholder: '例：〇〇が好きな人' },
        ],
    },
    { key: 'characters', num: '04', title: '登場人物', chip: '人物', type: 'characters' },
    {
        key: 'world', num: '05', title: '世界観・舞台', chip: '世界観', type: 'fields',
        fields: [
            { key: 'setting', label: '舞台と時代', help: '場所・時代・季節・社会の様子。', placeholder: '物語の舞台' },
            { key: 'rules', label: 'ルールと制約', help: 'この世界で起きること・起きないこと、技術や魔法の限界など。', placeholder: 'この世界の決まりごと' },
        ],
    },
    {
        key: 'synopsis', num: '06', title: 'あらすじ', chip: 'あらすじ', type: 'fields',
        fields: [
            { key: 'flow', label: '全体の流れ', big: true, help: '始まりから結末までを大まかに。', placeholder: '物語全体の流れ' },
            { key: 'legacy', label: '受け継がれるもの', help: '部や世代をまたいで引き継がれるもの（物・思い・約束など）。', placeholder: '次へ渡されていくもの' },
            { key: 'conflict', label: '対立の構図', help: '誰と誰が、何をめぐってぶつかるか。', placeholder: '〇〇 対 〇〇' },
        ],
    },
    { key: 'parts', num: '07', title: '部ごとのプロット', chip: 'プロット', type: 'parts' },
    {
        key: 'notes', num: '08', title: '伏線・メモ', chip: 'メモ', type: 'fields',
        fields: [
            { key: 'foreshadow', label: '伏線と回収', help: 'どこで張って、どこで回収するか。', placeholder: '伏線 → 回収する場面' },
            { key: 'scenes', label: '見せ場・演出メモ', help: '絶対に書きたい場面や、見せ方の工夫。', placeholder: '見せ場の場面' },
            { key: 'other', label: 'その他のメモ', big: true, help: 'どこにも入らないことは、ここへ。', placeholder: '自由に' },
        ],
    },
];

// 登場人物の欄（name は見出しになるので、欄としては書き出さない）
const CHARACTER_FIELDS = [
    { key: 'name', label: '名前', single: true, help: '仮の名前でも構いません。', placeholder: '名前' },
    { key: 'role', label: '役割', single: true, help: '主人公・相手役・敵役など、物語の中での立ち位置。', placeholder: '例：主人公' },
    { key: 'appear', label: '登場', single: true, help: 'どこに出てくるか。', placeholder: '例：2部、全編' },
    { key: 'age', label: '年齢・肩書き', single: true, help: '年齢・学年・職業など。', placeholder: '例：17歳、高校2年' },
    { key: 'persona', label: '人物像・性格', help: '見た目・性格・話し方。', placeholder: 'どんな人か' },
    { key: 'desire', label: '望むもの・動機', help: '何を求めて動くのか。', placeholder: '欲しいもの・やりたいこと' },
    { key: 'weakness', label: '弱さ・わかっていないこと', help: '欠けているもの、まだ気づいていないこと。', placeholder: '弱点・思い込み' },
    { key: 'arc', label: '物語での変化・結末', help: '最初と最後で何が変わるか。', placeholder: 'どう変わり、どうなるか' },
    { key: 'notes', label: '描き方のメモ', help: '口調・癖・見せ方など。', placeholder: '書くときに気をつけること' },
];
const CHARACTER_BODY_FIELDS = CHARACTER_FIELDS.filter(f => f.key !== 'name');

// 部の欄（heading は見出しになるので、欄としては書き出さない）
const PART_FIELDS = [
    { key: 'period', label: '時期', single: true, help: 'この部で描く時期。', placeholder: '例：高校1年の春' },
    { key: 'aim', label: 'この部のねらい', help: 'この部で読者に何を見せ、どこへ運ぶか。', placeholder: 'この部の目的' },
];

// 幕の型
const ACT_TEMPLATES = {
    three: {
        label: '三幕',
        acts: [
            { heading: '1幕', hint: '発端：主人公の日常と、物語を動かす出来事。何を望み、何が始まるのか。' },
            { heading: '2幕', hint: '対立：目的へ向かって動き、障害とぶつかる。中盤の転機と、いちばん追い詰められる場面。' },
            { heading: '3幕', hint: '解決：最大の山場と決着。何を選び、どう変わったのか。' },
        ],
    },
    kishoutenketsu: {
        label: '起承転結',
        acts: [
            { heading: '起', hint: '起：状況と人物を見せる。何が始まるのか。' },
            { heading: '承', hint: '承：出来事が進み、関係や状況が深まっていく。' },
            { heading: '転', hint: '転：予想を裏切る変化や事件。物語の向きが変わる。' },
            { heading: '結', hint: '結：決着と余韻。何が変わり、何が残ったのか。' },
        ],
    },
    single: {
        label: '1枚にまとめる',
        acts: [
            { heading: '流れ', hint: 'この部の出来事を、始まりから終わりまで順に。' },
        ],
    },
    empty: { label: '空にする', acts: [] },
};
const ACT_DEFAULT_HINT = 'この幕で起きること';

const EMPTY_TITLE = '無題のプロット';
const EMPTY_NAME = '（名前未定）';
const EMPTY_PART = '（無題の部）';
const EMPTY_ACT = '（無題）';
const STRAY_HEADING = '（読み込み時に振り分けられなかった内容）';

// ───────────────────────────── データ ─────────────────────────────

let nextId = 1;
const newId = () => `n${nextId++}`;
const str = v => (typeof v === 'string' ? v : '');

function emptyCharacter() {
    const c = { id: newId() };
    CHARACTER_FIELDS.forEach(f => { c[f.key] = ''; });
    return c;
}

function templateActs(type) {
    return ACT_TEMPLATES[type].acts.map(a => ({ id: newId(), heading: a.heading, preset: a.heading, hint: a.hint, body: '' }));
}

// 新しい部（見出し「N部」と三幕の型が入る）。preset は自動で入れた見出しで、これだけなら「空の部」とみなす
function newPart(n) {
    return { id: newId(), heading: `${n}部`, preset: `${n}部`, period: '', aim: '', acts: templateActs('three') };
}

function blankState() {
    const s = { characters: [], parts: [] };
    SECTIONS.forEach(sec => {
        if (sec.type !== 'fields') return;
        s[sec.key] = {};
        sec.fields.forEach(f => { s[sec.key][f.key] = ''; });
    });
    return s;
}

// 初回起動時：人物1人と「1部」（三幕）
function defaultState() {
    const s = blankState();
    s.characters.push(emptyCharacter());
    s.parts.push(newPart(1));
    return s;
}

// 保存データ・元に戻す用の控えを、決まった形に整える（知らないキーや型の違う値は捨てる）
function normalizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const s = blankState();
    SECTIONS.forEach(sec => {
        if (sec.type !== 'fields') return;
        const from = src[sec.key] && typeof src[sec.key] === 'object' ? src[sec.key] : {};
        sec.fields.forEach(f => { s[sec.key][f.key] = str(from[f.key]); });
    });
    if (Array.isArray(src.characters)) {
        s.characters = src.characters.filter(c => c && typeof c === 'object').map(c => {
            const out = emptyCharacter();
            CHARACTER_FIELDS.forEach(f => { out[f.key] = str(c[f.key]); });
            return out;
        });
    }
    if (Array.isArray(src.parts)) {
        s.parts = src.parts.filter(p => p && typeof p === 'object').map(p => ({
            id: newId(),
            heading: str(p.heading),
            preset: str(p.preset),
            period: str(p.period),
            aim: str(p.aim),
            acts: (Array.isArray(p.acts) ? p.acts : []).filter(a => a && typeof a === 'object').map(a => ({
                id: newId(), heading: str(a.heading), preset: str(a.preset), hint: str(a.hint), body: str(a.body),
            })),
        }));
    }
    return s;
}

// ───────────────────────────── 書き出し ─────────────────────────────

// 本文を行に分ける：改行をそろえ、行末の空白を取り、前後の空行を削る
function bodyLines(value) {
    const lines = str(value).replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/[ \t]+$/, ''));
    while (lines.length && lines[0].trim() === '') lines.shift();
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    return lines;
}
// 見出し用の1行（改行は空白にして、前後の空白を取る）
const oneLine = value => str(value).replace(/\s*[\r\n]+\s*/g, ' ').trim();

const hasText = value => bodyLines(value).length > 0;
const actIsEmpty = a => !hasText(a.body) && (oneLine(a.heading) === '' || oneLine(a.heading) === a.preset);
const partIsEmpty = p => !hasText(p.period) && !hasText(p.aim) && p.acts.every(actIsEmpty)
    && (oneLine(p.heading) === '' || oneLine(p.heading) === p.preset);
const characterIsEmpty = c => oneLine(c.name) === '' && CHARACTER_BODY_FIELDS.every(f => !hasText(c[f.key]));

// 書き出す内容だけを集めた形（空の欄・人物・部・幕は入れない）
function buildDocument(state) {
    const doc = { title: oneLine(state.basic.title), sections: [] };
    const fieldsOf = (obj, defs) => defs
        .map(f => ({ label: f.label, lines: bodyLines(obj[f.key]) }))
        .filter(f => f.lines.length > 0);

    SECTIONS.forEach(sec => {
        let entries = [];
        if (sec.type === 'fields') {
            const defs = sec.key === 'basic' ? sec.fields.filter(f => f.key !== 'title') : sec.fields;
            entries = fieldsOf(state[sec.key], defs).map(f => ({ type: 'field', ...f }));
        } else if (sec.type === 'characters') {
            entries = state.characters.filter(c => !characterIsEmpty(c)).map(c => ({
                type: 'item', heading: oneLine(c.name), emptyHeading: EMPTY_NAME,
                fields: fieldsOf(c, CHARACTER_BODY_FIELDS), acts: [],
            }));
        } else if (sec.type === 'parts') {
            entries = state.parts.filter(p => !partIsEmpty(p)).map(p => ({
                type: 'item', heading: oneLine(p.heading), emptyHeading: EMPTY_PART,
                fields: fieldsOf(p, PART_FIELDS),
                acts: p.acts.filter(a => !actIsEmpty(a)).map(a => ({ heading: oneLine(a.heading), lines: bodyLines(a.body) })),
            }));
        }
        if (entries.length > 0) doc.sections.push({ title: sec.title, entries });
    });
    return doc;
}

// 本文の字数（空白・改行を除く）
function countChars(state) {
    const doc = buildDocument(state);
    const parts = [doc.title];
    doc.sections.forEach(sec => sec.entries.forEach(e => {
        if (e.type === 'field') { parts.push(...e.lines); return; }
        parts.push(e.heading);
        e.fields.forEach(f => parts.push(...f.lines));
        e.acts.forEach(a => parts.push(a.heading, ...a.lines));
    }));
    return [...parts.join('').replace(/\s/g, '')].length;
}

// Markdown の本文：#・**・\ で始まる行は行頭に \ を付け、単独の改行は行末に半角スペース2つを付ける
function markdownBody(lines) {
    return lines.map((line, i) => {
        const escaped = /^(#|\*\*|\\)/.test(line) ? `\\${line}` : line;
        const hardBreak = line !== '' && i < lines.length - 1 && lines[i + 1] !== '';
        return hardBreak ? `${escaped}  ` : escaped;
    }).join('\n');
}

function toMarkdown(state) {
    const doc = buildDocument(state);
    const blocks = [`# ${doc.title || EMPTY_TITLE}`];
    const pushFields = fields => fields.forEach(f => blocks.push(`**${f.label}**`, markdownBody(f.lines)));
    doc.sections.forEach(sec => {
        blocks.push(`## ${sec.title}`);
        sec.entries.forEach(e => {
            if (e.type === 'field') { pushFields([e]); return; }
            blocks.push(`### ${e.heading || e.emptyHeading}`);
            pushFields(e.fields);
            e.acts.forEach(a => {
                blocks.push(`#### ${a.heading || EMPTY_ACT}`);
                if (a.lines.length > 0) blocks.push(markdownBody(a.lines));
            });
        });
    });
    return `${blocks.join('\n\n')}\n`;
}

function toText(state) {
    const doc = buildDocument(state);
    const blocks = [doc.title || EMPTY_TITLE];
    const pushFields = fields => fields.forEach(f => blocks.push(`【${f.label}】\n${f.lines.join('\n')}`));
    doc.sections.forEach(sec => {
        blocks.push(`■ ${sec.title}`);
        sec.entries.forEach(e => {
            if (e.type === 'field') { pushFields([e]); return; }
            blocks.push(`▼ ${e.heading || e.emptyHeading}`);
            pushFields(e.fields);
            e.acts.forEach(a => {
                const head = `◆ ${a.heading || EMPTY_ACT}`;
                blocks.push(a.lines.length > 0 ? `${head}\n${a.lines.join('\n')}` : head);
            });
        });
    });
    return `${blocks.join('\n\n')}\n`;
}

// ダウンロードのファイル名：記号を除いた仮タイトル（空なら「プロット」）
function makeFileName(title, ext) {
    let base = oneLine(title)
        .replace(/[\p{P}\p{S}\p{C}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
    base = [...base].slice(0, 60).join('').trim();
    return `${base || 'プロット'}.${ext}`;
}

// ───────────────────────────── 読み込み ─────────────────────────────
// このアプリで書き出した Markdown を、入力内容に戻す。
// 戻り値：{ ok: true, state, stray: 振り分けられなかった内容があったか } か { ok: false }

function parseMarkdown(text) {
    const lines = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
    const sectionByTitle = new Map(SECTIONS.map(s => [s.title, s]));

    // テキスト形式は読み込まない。テキスト形式は本文をエスケープしないので、本文に「## 項目名」の行があっても
    // 受け付けてしまわないよう、形で見分ける（Markdown は必ず「# 」の行で始まり、テキスト形式は「■ 項目名」の行を持つ）
    const firstLine = lines.find(l => l.trim() !== '') || '';
    const looksLikeText = !firstLine.startsWith('# ')
        && lines.some(l => l.startsWith('■ ') && sectionByTitle.has(l.slice(2)));
    if (looksLikeText) return { ok: false };

    const state = blankState();
    const labelMap = defs => new Map(defs.map(f => [f.label, f.key]));
    const sectionLabels = new Map(SECTIONS.filter(s => s.type === 'fields').map(s => [
        s.key, labelMap(s.key === 'basic' ? s.fields.filter(f => f.key !== 'title') : s.fields),
    ]));
    const characterLabels = labelMap(CHARACTER_BODY_FIELDS);
    const partLabels = labelMap(PART_FIELDS);

    let titleSeen = false;
    let section = null; // 今の項目
    let item = null;    // 今の人物・部
    let act = null;     // 今の幕
    let target = null;  // 今の本文の書き込み先
    let recognized = 0;
    const buffers = [];
    const stray = [[]]; // 振り分けられなかった内容（目印の行ごとに区切ったかたまり）

    const startTarget = assign => { target = { lines: [], assign }; buffers.push(target); };
    // 目印の行で区切る（振り分けられなかった内容が、別の場所の内容とつながらないように）
    const marker = () => { if (stray[stray.length - 1].length) stray.push([]); };

    for (const raw of lines) {
        if (!titleSeen && section === null && raw.startsWith('# ')) {
            titleSeen = true;
            const t = raw.slice(2).trim();
            state.basic.title = t === EMPTY_TITLE ? '' : t;
            marker();
            continue;
        }
        if (raw.startsWith('## ') && sectionByTitle.has(raw.slice(3))) {
            section = sectionByTitle.get(raw.slice(3));
            recognized++;
            item = null; act = null; target = null;
            marker();
            continue;
        }
        if (section && raw.startsWith('### ') && (section.type === 'characters' || section.type === 'parts')) {
            const h = raw.slice(4).trim();
            if (section.type === 'characters') {
                item = emptyCharacter();
                item.name = h === EMPTY_NAME ? '' : h;
                state.characters.push(item);
            } else {
                item = { id: newId(), heading: h === EMPTY_PART ? '' : h, preset: '', period: '', aim: '', acts: [] };
                state.parts.push(item);
            }
            act = null; target = null;
            marker();
            continue;
        }
        if (section && section.type === 'parts' && item && raw.startsWith('#### ')) {
            const h = raw.slice(5).trim();
            const a = { id: newId(), heading: h === EMPTY_ACT ? '' : h, preset: '', hint: '', body: '' };
            item.acts.push(a);
            act = a;
            startTarget(v => { a.body = a.body ? `${a.body}\n\n${v}` : v; });
            marker();
            continue;
        }
        const m = section ? raw.match(/^\*\*(.+)\*\*$/) : null;
        if (m) {
            let obj = null;
            let key;
            if (section.type === 'fields') {
                obj = state[section.key];
                key = sectionLabels.get(section.key).get(m[1]);
            } else if (section.type === 'characters' && item) {
                obj = item;
                key = characterLabels.get(m[1]);
            } else if (section.type === 'parts' && item && !act) {
                obj = item;
                key = partLabels.get(m[1]);
            }
            if (obj && key) {
                const o = obj;
                startTarget(v => { o[key] = o[key] ? `${o[key]}\n\n${v}` : v; });
                marker();
                continue;
            }
        }
        // 本文の行：末尾の半角スペース2つを1回だけ取り、行頭の \（直後が # * \ のとき）を1つ取る
        let line = raw.endsWith('  ') ? raw.slice(0, -2) : raw;
        if (/^\\[#*\\]/.test(line)) line = line.slice(1);
        (target ? target.lines : stray[stray.length - 1]).push(line);
    }

    if (recognized === 0) return { ok: false };

    const trimBlank = arr => {
        const a = arr.slice();
        while (a.length && a[0].trim() === '') a.shift();
        while (a.length && a[a.length - 1].trim() === '') a.pop();
        return a.join('\n');
    };
    buffers.forEach(b => {
        const v = trimBlank(b.lines);
        if (v !== '') b.assign(v);
    });
    const strayText = stray.map(trimBlank).filter(t => t !== '').join('\n\n');
    if (strayText !== '') {
        const other = state.notes.other;
        state.notes.other = `${other ? `${other}\n\n` : ''}${STRAY_HEADING}\n${strayText}`;
    }
    return { ok: true, state, stray: strayText !== '' };
}

// ───────────────────────────── 画面 ─────────────────────────────

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initPlotApp);
}

function initPlotApp() {
    const $ = id => document.getElementById(id);
    const editView = $('edit-view');
    const outputView = $('output-view');
    const statusEl = $('save-status');

    let state;
    let storageOk = true;
    let loadFailed = false;
    let format = 'md';
    let saveTimer = null;

    // ── 読み込み・保存 ──
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        state = raw ? normalizeState(JSON.parse(raw)) : defaultState();
    } catch {
        // 保存データが読めないとき：すぐには上書きせず、入力が始まるまで残しておく
        state = defaultState();
        loadFailed = true;
    }

    function setStatus(kind) {
        statusEl.classList.toggle('is-error', kind === 'error');
        statusEl.textContent = {
            saving: '保存中…',
            saved: 'この端末に自動保存しました',
            error: '保存できませんでした。『MDコピー』で内容を手元に残してください',
        }[kind];
    }
    function saveNow() {
        clearTimeout(saveTimer);
        saveTimer = null;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            storageOk = true;
            setStatus('saved');
        } catch {
            storageOk = false;
            setStatus('error');
        }
    }
    function scheduleSave() {
        setStatus('saving');
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveNow, 500);
    }
    // ページを閉じる・別のアプリへ切り替えるときは、待たずに保存する
    const flush = () => { if (saveTimer) saveNow(); };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

    // ── 小さな部品 ──
    function el(tag, props = {}, ...children) {
        const node = document.createElement(tag);
        Object.entries(props).forEach(([k, v]) => {
            if (v === undefined || v === null || v === false) return;
            if (k === 'className') node.className = v;
            else if (k === 'text') node.textContent = v;
            else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
            else if (k in node && typeof v !== 'string') node[k] = v;
            else node.setAttribute(k, v === true ? '' : v);
        });
        node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
        return node;
    }

    // テキストエリアを内容に合わせて伸ばす
    function grow(ta) {
        if (!ta.isConnected || editView.hidden) return;
        ta.style.height = 'auto';
        ta.style.height = `${ta.scrollHeight + ta.offsetHeight - ta.clientHeight}px`;
    }
    const growAll = () => editView.querySelectorAll('textarea').forEach(grow);

    // 1つの欄（ラベル・説明・入力欄）
    function field({ id, label, help, placeholder, value, single, big, heading, onInput }) {
        const helpId = `${id}-help`;
        let control;
        if (heading) {
            control = el('input', { type: 'text', id, className: 'input input-heading', placeholder, autocomplete: 'off' });
        } else {
            control = el('textarea', {
                id, className: `input${big ? ' is-big' : ''}${single ? ' is-single' : ''}`,
                rows: String(single ? 1 : big ? 5 : 3), placeholder,
            });
        }
        control.value = value;
        if (help) control.setAttribute('aria-describedby', helpId);
        control.addEventListener('input', () => {
            onInput(control.value);
            if (control.tagName === 'TEXTAREA') grow(control);
            scheduleSave();
        });
        return el('div', { className: 'field' },
            el('label', { for: id, className: 'field-label', text: label }),
            help ? el('p', { id: helpId, className: 'field-help', text: help }) : null,
            control,
        );
    }

    // ── トースト（画面下の通知） ──
    const toast = $('toast');
    const toastText = $('toast-text');
    const toastUndo = $('toast-undo');
    let toastTimer = null;
    let undoAction = null;
    function showToast(message, { undo = null, error = false } = {}) {
        clearTimeout(toastTimer);
        toastText.textContent = message;
        toast.classList.toggle('is-error', error);
        undoAction = undo;
        toastUndo.hidden = !undo;
        toast.classList.add('is-shown');
        toastTimer = setTimeout(hideToast, undo ? 8000 : 4000);
    }
    function hideToast() {
        toast.classList.remove('is-shown');
        undoAction = null;
    }
    toastUndo.addEventListener('click', () => {
        const action = undoAction;
        undoAction = null;
        if (action) action();
    });
    // マウスを乗せている・フォーカスしている間は消さない
    const holdToast = () => clearTimeout(toastTimer);
    const releaseToast = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 4000); };
    toast.addEventListener('mouseenter', holdToast);
    toast.addEventListener('focusin', holdToast);
    toast.addEventListener('mouseleave', releaseToast);
    toast.addEventListener('focusout', releaseToast);

    // 取り消せる操作：実行前の内容を控えておき、トーストの「元に戻す」で戻す
    function undoable(message, action, focusAfter) {
        const before = JSON.stringify(state);
        action();
        renderEditor();
        saveNow();
        if (focusAfter) focusAfter();
        showToast(message, {
            undo: () => {
                state = normalizeState(JSON.parse(before));
                renderEditor();
                saveNow();
                showToast('元に戻しました');
            },
        });
    }

    // ── 編集画面 ──
    function sectionCard(sec, ...content) {
        return el('section', { className: 'card plot-section', id: `sec-${sec.key}`, 'aria-labelledby': `sec-${sec.key}-title` },
            el('h2', { id: `sec-${sec.key}-title` },
                el('span', { className: 'section-num', text: sec.num }),
                el('span', { text: sec.title })),
            ...content);
    }

    function moveButtons(kindLabel, index, list, after) {
        const last = list.length - 1;
        const move = (dir) => {
            const target = index + dir;
            undoable(`${kindLabel}を${dir < 0 ? '上' : '下'}へ移動しました`, () => {
                [list[index], list[target]] = [list[target], list[index]];
            }, () => after(target, dir < 0 ? 'up' : 'down'));
        };
        return [
            el('button', { type: 'button', className: 'mini-btn', text: '↑上へ', disabled: index === 0, 'aria-label': `${kindLabel}を上へ`, 'data-act': 'up', onclick: () => move(-1) }),
            el('button', { type: 'button', className: 'mini-btn', text: '↓下へ', disabled: index === last, 'aria-label': `${kindLabel}を下へ`, 'data-act': 'down', onclick: () => move(1) }),
        ];
    }

    // 移動・削除のあとに、同じ場所のボタンか、近くの要素へフォーカスを戻す
    function focusIn(id, act) {
        const box = document.getElementById(id);
        if (!box) return;
        const btn = box.querySelector(`:scope > .item-head [data-act="${act}"]`);
        const fallback = box.querySelector(':scope > .item-head [data-act]:not(:disabled)');
        (btn && !btn.disabled ? btn : fallback || box).focus();
    }

    function renderCharacters(container) {
        const list = state.characters;
        const items = list.map((c, i) => {
            const boxId = `char-${c.id}`;
            const label = `人物${i + 1}`;
            const after = (to, act) => focusIn(`char-${list[to].id}`, act);
            return el('article', { className: 'item', id: boxId, 'aria-label': label, tabindex: '-1' },
                el('div', { className: 'item-head' },
                    el('h3', { className: 'item-title', text: label }),
                    el('div', { className: 'item-tools' },
                        ...moveButtons(label, i, list, after),
                        el('button', {
                            type: 'button', className: 'mini-btn is-danger', text: '削除', 'aria-label': `${label}を削除`, 'data-act': 'del',
                            onclick: () => undoable(`${label}を削除しました`, () => list.splice(i, 1), () => {
                                if (list.length === 0) $('add-character').focus();
                                else focusIn(`char-${list[Math.min(i, list.length - 1)].id}`, 'del');
                            }),
                        }))),
                ...CHARACTER_FIELDS.map(f => field({
                    id: `${boxId}-${f.key}`, label: f.label, help: f.help, placeholder: f.placeholder,
                    value: c[f.key], single: f.single, heading: f.key === 'name',
                    onInput: v => { c[f.key] = v; },
                })));
        });
        container.replaceChildren(...items);
        if (items.length === 0) container.append(el('p', { className: 'empty-note', text: 'まだ人物がいません。' }));
    }

    function renderActs(part, partLabel, container) {
        const list = part.acts;
        const items = list.map((a, i) => {
            const boxId = `act-${a.id}`;
            const label = `${partLabel}の幕${i + 1}`;
            const after = (to, act) => focusIn(`act-${list[to].id}`, act);
            return el('div', { className: 'item act', id: boxId, role: 'group', 'aria-label': label, tabindex: '-1' },
                el('div', { className: 'item-head' },
                    el('p', { className: 'item-title is-act', text: `幕${i + 1}` }),
                    el('div', { className: 'item-tools' },
                        ...moveButtons(label, i, list, after),
                        el('button', {
                            type: 'button', className: 'mini-btn is-danger', text: '削除', 'aria-label': `${label}を削除`, 'data-act': 'del',
                            onclick: () => undoable(`${label}を削除しました`, () => list.splice(i, 1), () => {
                                if (list.length === 0) document.getElementById(`add-act-${part.id}`).focus();
                                else focusIn(`act-${list[Math.min(i, list.length - 1)].id}`, 'del');
                            }),
                        }))),
                field({
                    id: `${boxId}-heading`, label: '幕の見出し', placeholder: '見出し',
                    value: a.heading, heading: true, onInput: v => { a.heading = v; },
                }),
                field({
                    id: `${boxId}-body`, label: '本文', placeholder: a.hint || ACT_DEFAULT_HINT,
                    value: a.body, big: true, onInput: v => { a.body = v; },
                }));
        });
        container.replaceChildren(...items);
    }

    function renderParts(container) {
        const list = state.parts;
        const items = list.map((p, i) => {
            const boxId = `part-${p.id}`;
            const label = `部${i + 1}`;
            const after = (to, act) => focusIn(`part-${list[to].id}`, act);
            const acts = el('div', { className: 'acts' });
            renderActs(p, label, acts);
            const templateBtn = (type) => el('button', {
                type: 'button', className: 'mini-btn', text: ACT_TEMPLATES[type].label,
                onclick: () => undoable(
                    type === 'empty' ? `${label}の幕を空にしました` : `${label}に「${ACT_TEMPLATES[type].label}」の型を入れました`,
                    () => { p.acts = templateActs(type); },
                    () => document.getElementById(`${boxId}-templates`).querySelector('button').focus(),
                ),
            });
            return el('article', { className: 'item part', id: boxId, 'aria-label': label, tabindex: '-1' },
                el('div', { className: 'item-head' },
                    el('h3', { className: 'item-title', text: label }),
                    el('div', { className: 'item-tools' },
                        ...moveButtons(label, i, list, after),
                        el('button', {
                            type: 'button', className: 'mini-btn is-danger', text: '削除', 'aria-label': `${label}を削除`, 'data-act': 'del',
                            onclick: () => undoable(`${label}を削除しました`, () => list.splice(i, 1), () => {
                                if (list.length === 0) $('add-part').focus();
                                else focusIn(`part-${list[Math.min(i, list.length - 1)].id}`, 'del');
                            }),
                        }))),
                field({
                    id: `${boxId}-heading`, label: '部の見出し', help: '例：1部、2部、最終話', placeholder: '見出し',
                    value: p.heading, heading: true, onInput: v => { p.heading = v; },
                }),
                ...PART_FIELDS.map(f => field({
                    id: `${boxId}-${f.key}`, label: f.label, help: f.help, placeholder: f.placeholder,
                    value: p[f.key], single: f.single, onInput: v => { p[f.key] = v; },
                })),
                el('div', { className: 'templates', id: `${boxId}-templates`, role: 'group', 'aria-label': `${label}の幕の型` },
                    el('span', { className: 'templates-label', text: '幕の型' }),
                    ...['three', 'kishoutenketsu', 'single', 'empty'].map(templateBtn)),
                acts,
                el('button', {
                    type: 'button', className: 'add-btn is-small', id: `add-act-${p.id}`, text: '＋ 幕を追加',
                    onclick: () => {
                        const a = { id: newId(), heading: '', preset: '', hint: '', body: '' };
                        p.acts.push(a);
                        renderEditor();
                        saveNow();
                        document.getElementById(`act-${a.id}-heading`).focus();
                    },
                }));
        });
        container.replaceChildren(...items);
        if (items.length === 0) container.append(el('p', { className: 'empty-note', text: 'まだ部がありません。' }));
    }

    function renderEditor() {
        const cards = SECTIONS.map(sec => {
            if (sec.type === 'fields') {
                return sectionCard(sec, ...sec.fields.map(f => field({
                    id: `f-${sec.key}-${f.key}`, label: f.label, help: f.help, placeholder: f.placeholder,
                    value: state[sec.key][f.key], single: f.single, big: f.big,
                    heading: sec.key === 'basic' && f.key === 'title',
                    onInput: v => { state[sec.key][f.key] = v; },
                })));
            }
            if (sec.type === 'characters') {
                const list = el('div', { className: 'items' });
                renderCharacters(list);
                return sectionCard(sec,
                    el('p', { className: 'section-help', text: '何人でも追加できます。名前が空でも書き出せます。' }),
                    list,
                    el('button', {
                        type: 'button', className: 'add-btn', id: 'add-character', text: '＋ 人物を追加',
                        onclick: () => {
                            const c = emptyCharacter();
                            state.characters.push(c);
                            renderEditor();
                            saveNow();
                            document.getElementById(`char-${c.id}-name`).focus();
                        },
                    }));
            }
            const list = el('div', { className: 'items' });
            renderParts(list);
            return sectionCard(sec,
                el('p', { className: 'section-help', text: '部の中に幕を入れ子で追加できます。「幕の型」は今の幕を置き換えます（元に戻せます）。' }),
                list,
                el('button', {
                    type: 'button', className: 'add-btn', id: 'add-part', text: '＋ 部を追加',
                    onclick: () => {
                        const p = newPart(state.parts.length + 1);
                        state.parts.push(p);
                        renderEditor();
                        saveNow();
                        document.getElementById(`part-${p.id}-heading`).focus();
                    },
                }));
        });
        $('editor').replaceChildren(...cards);
        growAll();
    }

    // 項目へ移動するチップ
    $('chips').replaceChildren(...SECTIONS.map(sec => el('a', {
        href: `#sec-${sec.key}`, className: 'chip',
    }, el('span', { className: 'chip-num', text: sec.num }), sec.chip)));

    // ── 画面の切り替え ──
    function showMode(mode) {
        const isEdit = mode === 'edit';
        editView.hidden = !isEdit;
        outputView.hidden = isEdit;
        $('mode-edit').setAttribute('aria-pressed', String(isEdit));
        $('mode-output').setAttribute('aria-pressed', String(!isEdit));
        if (isEdit) growAll();
        else renderOutput();
        window.scrollTo(0, 0);
    }
    $('mode-edit').addEventListener('click', () => showMode('edit'));
    $('mode-output').addEventListener('click', () => showMode('output'));

    // ── 出力画面 ──
    const preview = $('preview');
    const currentText = () => (format === 'md' ? toMarkdown(state) : toText(state));
    function renderOutput() {
        const fmtName = format === 'md' ? 'Markdown' : 'テキスト';
        const ext = format === 'md' ? 'md' : 'txt';
        preview.textContent = currentText();
        $('char-count').textContent = `本文 ${countChars(state).toLocaleString('ja-JP')} 字（空白・改行を除く）`;
        $('copy-all').textContent = `全文をコピー（${fmtName}）`;
        $('download').textContent = `ダウンロード（.${ext}）`;
        document.querySelectorAll('input[name="format"]').forEach(r => { r.checked = r.value === format; });
    }
    document.querySelectorAll('input[name="format"]').forEach(r => r.addEventListener('change', () => {
        format = r.value;
        renderOutput();
    }));

    // コピー：書式なしのプレーンテキストで。だめなら隠したテキストエリア＋execCommand、それもだめなら選択して案内する
    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch { /* 次の方法を試す */ }
        try {
            const ta = el('textarea', { className: 'copy-buffer', readonly: true, 'aria-hidden': 'true', tabindex: '-1' });
            ta.value = text;
            document.body.append(ta);
            ta.select();
            ta.setSelectionRange(0, text.length);
            const ok = document.execCommand('copy');
            ta.remove();
            if (ok) return true;
        } catch { /* 次の方法へ */ }
        return false;
    }
    function selectPreviewForManualCopy(fmt) {
        format = fmt;
        if (outputView.hidden) showMode('output'); else renderOutput();
        const range = document.createRange();
        range.selectNodeContents(preview);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        preview.scrollIntoView({ block: 'start' });
        showToast('コピーできませんでした。選択されたプレビューを長押しでコピーしてください', { error: true });
    }
    async function copyAll(fmt) {
        flush();
        const text = fmt === 'md' ? toMarkdown(state) : toText(state);
        const ok = await copyText(text);
        if (ok) showToast(`${fmt === 'md' ? 'Markdown' : 'テキスト'}で全文をコピーしました`);
        else selectPreviewForManualCopy(fmt);
    }
    $('md-copy').addEventListener('click', () => copyAll('md'));
    $('copy-all').addEventListener('click', () => copyAll(format));

    $('download').addEventListener('click', () => {
        const ext = format === 'md' ? 'md' : 'txt';
        const blob = new Blob([currentText()], { type: `${format === 'md' ? 'text/markdown' : 'text/plain'};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const a = el('a', { href: url, download: makeFileName(state.basic.title, ext), className: 'visually-hidden' });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    });

    // ── 続きから書く（Markdown の読み込み） ──
    const importMsg = $('import-message');
    function importMarkdown(text) {
        const result = parseMarkdown(text);
        if (!result.ok) {
            const msg = '読み込めませんでした。このアプリで書き出したMarkdownを選んでください。';
            importMsg.textContent = msg;
            importMsg.hidden = false;
            showToast(msg, { error: true });
            return false;
        }
        importMsg.hidden = true;
        flush();
        const before = JSON.stringify(state);
        state = result.state;
        renderEditor();
        saveNow();
        showMode('edit');
        showToast(result.stray
            ? '読み込みました。振り分けられなかった内容は「その他のメモ」の末尾に入れました'
            : '読み込みました（今までの内容と置き換えました）', {
            undo: () => {
                state = normalizeState(JSON.parse(before));
                renderEditor();
                saveNow();
                showToast('読み込む前の内容に戻しました');
            },
        });
        return true;
    }
    $('import-file').addEventListener('change', async (e) => {
        const input = e.target;
        const file = input.files && input.files[0];
        input.value = '';
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            showToast('ファイルが大きすぎます（5MBまで）', { error: true });
            return;
        }
        try {
            importMarkdown(await file.text());
        } catch {
            showToast('ファイルを読めませんでした', { error: true });
        }
    });
    $('import-paste-btn').addEventListener('click', () => {
        const box = $('import-paste');
        if (box.value.trim() === '') {
            showToast('貼り付け欄が空です', { error: true });
            box.focus();
            return;
        }
        if (importMarkdown(box.value)) box.value = '';
    });

    // ── 固定バーの高さ（項目へ移動したとき、見出しがバーに隠れないように） ──
    const bar = $('plot-bar');
    const setBarHeight = () => document.documentElement.style.setProperty('--bar-h', `${bar.offsetHeight}px`);
    if ('ResizeObserver' in window) new ResizeObserver(setBarHeight).observe(bar);
    setBarHeight();

    // 画面の幅が変わったら、テキストエリアの高さを測り直す
    let lastWidth = window.innerWidth;
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; growAll(); }
        }, 150);
    });
    // Web フォントが読み込まれたら、文字の幅が変わるので測り直す
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(growAll);

    renderEditor();
    if (loadFailed) {
        setStatus('error');
        showToast('保存されていた内容を読み込めませんでした。入力を始めると上書きされます', { error: true });
    } else {
        saveNow();
    }
    if (!storageOk) showToast('この端末に保存できません。『MDコピー』で内容を手元に残してください', { error: true });
}

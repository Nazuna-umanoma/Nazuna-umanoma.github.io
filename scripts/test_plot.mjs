// test_plot.mjs - プロット帳（plot/plot.js）の書き出し・読み込みの検査（Node.js だけで動きます。追加のインストール不要）
//
// 使い方（リポジトリのいちばん上のフォルダで）:
//     node scripts/test_plot.mjs
// すべて通れば「○件すべて成功」と表示します。失敗があれば内容を表示して、終了コード 1 で終わります。
//
// 検査すること
//   1. Markdown を書き出し → 読み込み → もう一度書き出したとき、文字列が完全に一致するか
//   2. 見出し風の行・** だけの行・\ で始まる行・空行を含む段落・（仮）を含む名前・空の見出し・幕のない部が元どおりに戻るか
//   3. テキスト形式を読み込ませると拒否され、データが変わらないか
//   4. BOM・CRLF の正規化、振り分けられない内容の行き先、ファイル名、字数
//
// テストデータはすべて架空のものです。このスクリプトはファイルを書き出しません。

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(ROOT, 'plot', 'plot.js'), 'utf8');
// plot.js は画面（document）がないと画面の処理を始めないので、書き出し・読み込みの関数だけを取り出せる
const P = vm.runInNewContext(`${src}\n;({ toMarkdown, toText, parseMarkdown, defaultState, normalizeState, newPart, emptyCharacter, templateActs, makeFileName, countChars })`, {}, { filename: 'plot/plot.js' });

let n = 0;
let failed = 0;
const ok = (name, fn) => {
    try {
        fn();
        n++;
        console.log(`OK  ${name}`);
    } catch (e) {
        failed++;
        console.log(`NG  ${name}\n    ${String(e.message).split('\n').join('\n    ')}`);
    }
};
const roundTrip = (state) => {
    const md1 = P.toMarkdown(state);
    const r = P.parseMarkdown(md1);
    assert.ok(r.ok, 'parse failed');
    const md2 = P.toMarkdown(r.state);
    assert.equal(md2, md1);
    return { md1, r };
};

// テストデータ（架空のもの）
const s = P.defaultState();
s.basic.title = 'テスト用の仮タイトル';
s.basic.genre = 'テストジャンル';
s.basic.logline = '一行目\n二行目';
s.want.want = '# 見出し風の行\n**太字だけの行**\n\\バックスラッシュで始まる行\n\\# 両方\n\n空行のあとの段落\n  字下げした行\n行末に空白   ';
s.want.theme = '\n\n前後に空行\n\n';
s.world.rules = '## 作品の基本\n### 人物風\n#### 幕風\n*星ひとつ\n**役割**';
s.characters[0].name = '（仮）テスト太郎';
s.characters[0].role = '（仮）主人公';
s.characters[0].persona = '性格の説明\n二行目';
const c2 = P.emptyCharacter(); c2.role = '名前なしの人物の役割'; s.characters.push(c2);
s.characters.push(P.emptyCharacter()); // 空の人物（出力しない）
s.parts[0].acts[0].body = '1幕の本文\n**時期**\n続き';
s.parts[0].acts[1].heading = '';
s.parts[0].acts[1].body = '見出しが空の幕';
const p2 = P.newPart(2); p2.heading = ''; p2.period = '見出しが空の部の時期'; p2.acts = []; s.parts.push(p2);
const p3 = P.newPart(3); p3.heading = '幕のない部'; p3.aim = 'ねらいだけ'; p3.acts = []; s.parts.push(p3);
s.parts.push(P.newPart(4)); // 空の部（出力しない）
const p5 = P.newPart(5); p5.heading = '見出しだけの部'; p5.acts = []; s.parts.push(p5);
s.notes.other = '既存のメモ';

ok('Markdown → 読み込み → Markdown が完全一致', () => {
    const { r } = roundTrip(s);
    assert.equal(r.stray, false);
});

ok('特殊な行・空の見出し・（仮）・幕のない部が元どおり', () => {
    const r = P.parseMarkdown(P.toMarkdown(s)).state;
    const norm = v => v.split('\n').map(l => l.replace(/[ \t]+$/, '')).join('\n').replace(/^\s*\n+|\n\s*$/g, '');
    assert.equal(r.basic.title, s.basic.title);
    assert.equal(r.want.want, norm(s.want.want));
    assert.equal(r.want.theme, '前後に空行');
    assert.equal(r.world.rules, s.world.rules);
    assert.equal(r.basic.logline, s.basic.logline);
    assert.equal(r.characters.length, 2);
    assert.equal(r.characters[0].name, '（仮）テスト太郎');
    assert.equal(r.characters[0].role, '（仮）主人公');
    assert.equal(r.characters[0].persona, s.characters[0].persona);
    assert.equal(r.characters[1].name, '');
    assert.equal(r.characters[1].role, '名前なしの人物の役割');
    assert.equal(r.parts.length, 4);
    assert.equal(r.parts[0].acts[0].body, '1幕の本文\n**時期**\n続き');
    assert.equal(r.parts[0].period, '');
    assert.equal(r.parts[0].acts[1].heading, '');
    assert.equal(r.parts[0].acts[1].body, '見出しが空の幕');
    assert.equal(r.parts[0].acts.length, 2); // 3幕目は空なので出力されない
    assert.equal(r.parts[1].heading, '');
    assert.equal(r.parts[1].period, '見出しが空の部の時期');
    assert.equal(r.parts[1].acts.length, 0);
    assert.equal(r.parts[2].heading, '幕のない部');
    assert.equal(r.parts[2].aim, 'ねらいだけ');
    assert.equal(r.parts[2].acts.length, 0);
    assert.equal(r.parts[3].heading, '見出しだけの部');
    assert.equal(r.notes.other, '既存のメモ');
});

ok('空のタイトルは「無題のプロット」で出し、読み込むと空に戻る', () => {
    const t = P.normalizeState(JSON.parse(JSON.stringify(s)));
    t.basic.title = '';
    const { md1, r } = roundTrip(t);
    assert.ok(md1.startsWith('# 無題のプロット\n\n'));
    assert.equal(r.state.basic.title, '');
});

ok('初期状態（何も書いていない）は見出しだけを出す（## が無いので読み込みは拒否される＝仕様どおり）', () => {
    const md1 = P.toMarkdown(P.defaultState());
    assert.equal(md1, '# 無題のプロット\n');
    assert.equal(P.parseMarkdown(md1).ok, false);
});

ok('書き出し形式（仮タイトルは欄として出さない・ブロック間は空行1つ・改行は行末スペース2つ）', () => {
    const md = P.toMarkdown(s);
    assert.ok(!md.includes('**仮タイトル**'));
    assert.ok(!/\n\n\n/.test(md)); // ブロックの間は空行1つ（本文の空行も1つだけ）
    assert.ok(md.endsWith('\n') && !md.endsWith('\n\n'));
    assert.ok(md.includes('**一行で言うと**\n\n一行目  \n二行目\n\n'));
    assert.ok(md.includes('\\# 見出し風の行  \n\\**太字だけの行**  \n\\\\バックスラッシュで始まる行  \n\\\\# 両方\n\n空行のあとの段落'));
    assert.ok(md.includes('### （名前未定）'));
    assert.ok(md.includes('### （無題の部）'));
    assert.ok(md.includes('#### （無題）'));
    assert.ok(!md.includes('4部'));
});

ok('テキスト形式を読み込ませると拒否され、データは変わらない', () => {
    const before = JSON.stringify(s);
    const txt = P.toText(s);
    assert.ok(txt.includes('■ 作品の基本') && txt.includes('▼ ') && txt.includes('◆ ') && txt.includes('【ジャンル】'));
    const r = P.parseMarkdown(txt);
    assert.equal(r.ok, false);
    assert.equal(JSON.stringify(s), before);
    assert.equal(P.parseMarkdown('').ok, false);
    assert.equal(P.parseMarkdown('# タイトルだけ\n本文\n## 知らない項目').ok, false);
});

ok('BOM・CRLF を正規化して読める', () => {
    const md = P.toMarkdown(s);
    const r = P.parseMarkdown('\uFEFF' + md.replace(/\n/g, '\r\n'));
    assert.ok(r.ok);
    assert.equal(P.toMarkdown(r.state), md);
});

ok('振り分けられない内容は「その他のメモ」の末尾へ', () => {
    const md = '前置きの文\n\n# 題\n\n## 作品の基本\n\n知らない文\n\n**ジャンル**\n\nジャンルA\n\n## 登場人物\n\n人物の前の文\n\n### 甲\n\n**知らない欄**\n\n欄の中身\n\n## 伏線・メモ\n\n**その他のメモ**\n\n元のメモ\n';
    const r = P.parseMarkdown(md);
    assert.ok(r.ok && r.stray);
    assert.equal(r.state.basic.genre, 'ジャンルA');
    assert.equal(r.state.characters[0].name, '甲');
    assert.equal(r.state.notes.other, '元のメモ\n\n（読み込み時に振り分けられなかった内容）\n前置きの文\n\n知らない文\n\n人物の前の文\n\n**知らない欄**\n\n欄の中身');
});

ok('部の欄名は幕の中では本文扱い・### は人物/部の中だけ', () => {
    const md = '# 題\n\n## 部ごとのプロット\n\n### 一\n\n#### 幕\n\n**時期**\n\n本文\n\n## あらすじ\n\n**全体の流れ**\n\n### ここは本文\n';
    const r = P.parseMarkdown(md).state;
    assert.equal(r.parts[0].period, '');
    assert.equal(r.parts[0].acts[0].body, '**時期**\n\n本文');
    assert.equal(r.synopsis.flow, '### ここは本文');
});

ok('ファイル名', () => {
    assert.equal(P.makeFileName('（仮）夜の／話!?', 'md'), '仮夜の話.md');
    assert.equal(P.makeFileName('', 'md'), 'プロット.md');
    assert.equal(P.makeFileName('「」', 'txt'), 'プロット.txt');
    assert.equal(P.makeFileName('a/b\\c:d', 'md'), 'abcd.md');
});

ok('字数（空白・改行を除く）', () => {
    const t = P.defaultState();
    t.basic.title = 'ab c';
    t.basic.genre = 'あい\nう';
    assert.equal(P.countChars(t), 6);
});

if (failed > 0) {
    console.log(`\n${failed} 件失敗（成功 ${n} 件）`);
    process.exit(1);
}
console.log(`\n${n} 件すべて成功`);

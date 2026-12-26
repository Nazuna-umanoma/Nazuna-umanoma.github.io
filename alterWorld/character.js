// character.js - キャラクターの詳細ページの処理（中身は data.js、部品は parts.js）
(() => {
    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const key = params.get('work') === 'sr' ? 'sr' : 'en';
    const work = AW_WORKS[key];
    const index = work.characters.findIndex(c => c.id === params.get('id'));
    const c = work.characters[index];

    document.documentElement.dataset.work = key;
    $('back').href = `index.html?work=${key}#${c ? `c-${c.id}` : 'characters'}`;
    $('bar-work').href = `index.html?work=${key}`;
    $('bar-work').textContent = `${work.title} - AW設定資料集`;

    if (!c) {
        $('sheet').append(el('div', 'sheet-main',
            el('h1', '', 'キャラクターが見つかりません'),
            el('p', 'text', 'URL が変わったか、まだ公開されていない可能性があります。上の「キャラクター一覧へ」から選び直してください。')));
        return;
    }

    document.title = `${c.name} - ${work.title} | AW設定資料集`;
    const facts = [
        ...[['種族', c.race], ['所属', c.org]].filter(f => f[1]),
        ...(c.profile || []).map(p => [p.title, p.text]),
    ];
    $('sheet').append(...[
        portrait(c),
        el('div', 'sheet-main',
            el('h1', '', c.name),
            c.kana ? el('p', 'kana', c.kana) : null,
            body('p', c.text),
            facts.length ? el('dl', 'facts', ...facts.map(([k, v]) => el('div', '', el('dt', '', k), body('dd', v)))) : null,
            ...(c.detail || []).map(d => el('section', '', el('h2', '', d.title), body('p', d.text)))),
    ].filter(Boolean));

    // 前後のキャラクターへのリンク
    const link = (other, className, label) => {
        if (!other) return null;
        const a = el('a', className, el('span', '', label), other.name);
        a.href = characterUrl(key, other);
        return a;
    };
    $('siblings').append(...[
        link(work.characters[index - 1], 'prev', '前のキャラクター'),
        link(work.characters[index + 1], 'next', '次のキャラクター'),
    ].filter(Boolean));
})();

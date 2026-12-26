// alterWorld.js - AW設定資料集の処理（中身は data.js、詳細ページと共通の部品は parts.js）
(() => {
    const $ = id => document.getElementById(id);

    function character(c, key) {
        const facts = [['種族', c.race], ['所属', c.org]].filter(f => f[1]);
        const more = el('a', 'btn', '詳細');
        more.href = characterUrl(key, c);
        more.setAttribute('aria-label', `${c.name}の詳細`);
        const card = el('article', '',
            portrait(c),
            el('h3', '', c.name),
            c.kana ? el('p', 'kana', c.kana) : null,
            facts.length ? el('dl', 'facts', ...facts.map(([k, v]) => el('div', '', el('dt', '', k), el('dd', '', v)))) : null,
            body('p', c.text),
            more);
        card.id = `c-${c.id}`; // 詳細ページから戻る位置
        return card;
    }

    const group = g => el('div', '', el('dt', '', g.name), body('dd', g.text));

    // 世界の1項目（共通の世界観と、作品ごとの「世界」で同じ形）
    const topic = t => el('div', '', el('h3', '', t.title), body('p', t.text));

    function render(key) {
        const w = AW_WORKS[key];
        document.documentElement.dataset.work = key; // 配色と情景は CSS がこれを見て切り替える
        document.title = `${w.title} - AW設定資料集 | 凪不凪`;
        $('work-title').textContent = w.title;
        $('work-lead').textContent = w.lead;
        $('synopsis-body').replaceChildren(body('p', w.synopsis));
        $('world-body').replaceChildren(...w.world.map(topic));
        $('timeline-body').replaceChildren(...w.timeline.map(t => el('li', '',
            el('p', 'year', t.year), el('div', '', el('h3', '', t.title), body('p', t.text)))));
        $('characters-body').replaceChildren(...w.characters.map(c => character(c, key)));
        $('orgs-body').replaceChildren(...w.orgs.map(group));
        $('races-body').replaceChildren(...w.races.map(group));
        $('nations-body').replaceChildren(...w.nations.map(group));
        document.querySelectorAll('[data-pick]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.pick === key));
        });
    }

    // 作品を切り替える。読んでいた項目（年表など）の位置はそのまま保つ
    function pick(key) {
        if (key === document.documentElement.dataset.work) return;
        const line = document.querySelector('.bar').offsetHeight + 40;
        const reading = Array.from(document.querySelectorAll('main section'))
            .filter(s => s.getBoundingClientRect().top <= line).pop();
        render(key);
        if (reading) reading.scrollIntoView({ behavior: 'instant' });
        // URL に ?work=sr を付けて、再読み込みや共有でも同じ作品が開くようにする
        const url = new URL(location.href);
        url.searchParams.set('work', key);
        history.replaceState(null, '', url);
    }

    document.querySelectorAll('[data-pick]').forEach(b => {
        b.addEventListener('click', () => pick(b.dataset.pick));
    });

    if (AW_STATUS) {
        $('status').textContent = AW_STATUS;
        $('status').hidden = false;
    }
    if (AW_NOTICE) {
        $('notice').textContent = AW_NOTICE;
        $('notice').hidden = false;
    }
    // 共通の世界観は作品を切り替えても変わらないので、最初に1回だけ並べる
    $('common-title').textContent = AW_COMMON.title;
    $('common-body').append(...AW_COMMON.world.map(topic));

    render(new URLSearchParams(location.search).get('work') === 'sr' ? 'sr' : 'en');
    // #timeline などを付けて開かれたときは、中身を並べ終えてからその位置へ移動する
    const target = location.hash && $(location.hash.slice(1));
    if (target) {
        if (target.id === 'common') target.open = true;
        const jump = () => target.scrollIntoView({ behavior: 'instant' });
        jump();
        window.addEventListener('load', jump); // 文字の読み込みで高さが変わるので、終わったら合わせ直す
    }
})();

// script.js - トップページ（index.html）の処理

// 最終更新日：GitHub API から index.html の最新コミット日時を取得して表示する
// ・間違った日付は出さない：エラー・上限超過（配列以外の応答）・通信失敗のときは行ごと非表示のまま
// ・取得できた日時は sessionStorage に保存し、同じタブで開き直したときは API を呼ばない
(() => {
    const el = document.getElementById('last-updated');
    if (!el) return;
    const API_URL = 'https://api.github.com/repos/Nazuna-umanoma/Nazuna-umanoma.github.io/commits?path=index.html&per_page=1';
    const CACHE_KEY = 'nazuna:last-updated';

    function show(isoDate) {
        const date = new Date(isoDate);
        if (Number.isNaN(date.getTime())) return false;
        const text = date.toLocaleDateString('ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' });
        el.textContent = `最終更新日: ${text}`;
        el.hidden = false;
        return true;
    }

    let cached = null;
    try { cached = sessionStorage.getItem(CACHE_KEY); } catch (e) { /* 保存できない環境では毎回取得 */ }
    if (cached && show(cached)) return;

    fetch(API_URL)
        .then(response => (response.ok ? response.json() : null))
        .then(data => {
            const isoDate = Array.isArray(data) && data[0] && data[0].commit
                && data[0].commit.committer && data[0].commit.committer.date;
            if (!isoDate || !show(isoDate)) return;
            try { sessionStorage.setItem(CACHE_KEY, isoDate); } catch (e) { /* 無視 */ }
        })
        .catch(() => { /* 通信失敗：行は非表示のまま */ });
})();

// Interactive features: Example button for demonstration
const button = document.createElement('button');
button.className = 'like-btn'; // 見た目は style.css の .like-btn
button.innerText = '何が好きー？';
button.onclick = () => alert('リサゆきが好き。お前もリサゆき推しにならないか？');
document.body.appendChild(button);

// オープニング（style.css の .intro）を終わらせる
// 最後まで再生されたとき、またはクリック・スクロール・キー操作で飛ばしたとき
(() => {
    const root = document.documentElement;
    if (!root.classList.contains('intro')) return;
    const skipEvents = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
    function finish() {
        root.classList.remove('intro');
        skipEvents.forEach(type => window.removeEventListener(type, finish));
    }
    skipEvents.forEach(type => window.addEventListener(type, finish, { passive: true }));
    document.addEventListener('animationend', e => {
        if (e.animationName === 'intro-page') finish();
    });
})();

// 起動の動き：見出しとパネルが画面に入ったら .is-seen を付ける（動きは style.css の .fx）
(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-seen');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -12% 0px' });
    root.classList.add('fx');

    // Now Loading とオープニングが終わってから始める（隠れている間に動き終わらないように）
    const targets = document.querySelectorAll('h2, .about-panel, .interest-section');
    function startWhenVisible() {
        if (root.classList.contains('is-loading') || root.classList.contains('intro')) return false;
        targets.forEach(el => observer.observe(el));
        return true;
    }
    if (startWhenVisible()) return;
    const watcher = new MutationObserver(() => { if (startWhenVisible()) watcher.disconnect(); });
    watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
})();

// 作品ページへ移るとき、シャッターを閉じてから移動する（移動先の Now Loading 画面にそのままつながる）
// 新しいタブで開く操作や「動きを減らす」設定のときは、ふつうに移動する
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let closing = false;
    document.querySelectorAll('.section-link-btn').forEach(link => {
        link.addEventListener('click', e => {
            if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (closing) return;
            closing = true;
            document.getElementById('loading')?.remove();
            const el = document.createElement('div');
            el.id = 'loading'; // 見た目は common/loading.css
            el.className = 'is-open';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = '<div class="loading-door"></div><div class="loading-door"></div>'
                + '<div class="loading-plate">Now Loading' + '<span>.</span>'.repeat(6) + '</div>';
            document.body.appendChild(el);
            el.getBoundingClientRect(); // 開いた状態を一度確定させてから閉じる
            el.classList.remove('is-open');
            setTimeout(() => { location.href = link.href; }, 460);
        });
    });
    // ブラウザの「戻る」でこのページが復元されたときは、シャッターを片付ける
    window.addEventListener('pageshow', e => {
        if (!e.persisted) return;
        closing = false;
        document.getElementById('loading')?.remove();
    });
})();

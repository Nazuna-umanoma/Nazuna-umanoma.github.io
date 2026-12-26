// loading.js - ページを開いた直後の「Now Loading......」画面（全ページ共通。見た目は loading.css）
// 画面が出る前に動かす必要があるので、各ページの <head> で読み込みます（defer や async は付けない）
// JavaScript が無効なときは何も出ず、ページがそのまま表示されます。
(() => {
    const MIN_MS = 700;   // 短すぎてちらつかないよう、最低でもこの時間は表示する
    const MAX_MS = 2500;  // 画像などの読み込みが遅くても、この時間で必ず開く

    // ブラウザの「戻る」「進む」では出さない（すぐ前のページに戻れるように）
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'back_forward') return;

    const root = document.documentElement;
    const el = document.createElement('div');
    el.id = 'loading';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="loading-door"></div><div class="loading-door"></div>'
        + '<div class="loading-plate">Now Loading' + '<span>.</span>'.repeat(6) + '</div>';
    root.appendChild(el);
    root.classList.add('is-loading'); // 表示中の目印（トップのネオンはこれが外れてから点滅を始める）

    const start = performance.now();
    let opened = false;
    function open() {
        if (opened) return;
        opened = true;
        el.classList.add('is-open');
        root.classList.remove('is-loading');
        setTimeout(() => el.remove(), 600);
    }
    window.addEventListener('load', () => {
        setTimeout(open, Math.max(0, MIN_MS - (performance.now() - start)));
    });
    setTimeout(open, MAX_MS);
})();

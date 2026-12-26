// shutter.js - リンクを押したとき、シャッターを閉じてから移動する（トップと好きなもの紹介で使用）
// 移動先の Now Loading 画面（loading.js）にそのままつながる
// 対象：.section-link-btn（トップの作品集など）と、data-shutter を付けたリンク
// 新しいタブで開く操作や「動きを減らす」設定のときは、ふつうに移動する
(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let closing = false;
    document.querySelectorAll('.section-link-btn, a[data-shutter]').forEach(link => {
        link.addEventListener('click', e => {
            if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            if (closing) return;
            closing = true;
            document.getElementById('loading')?.remove();
            const el = document.createElement('div');
            el.id = 'loading'; // 見た目は loading.css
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

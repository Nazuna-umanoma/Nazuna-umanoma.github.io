// hobby.js - 好きなもの紹介ページの処理
(() => {
    const items = Array.from(document.querySelectorAll('details.hobby'));

    // 「すべて開く／すべて閉じる」ボタン（JavaScript が動かないときは HTML の hidden で隠れたまま）
    const toggleArea = document.getElementById('toggle-all');
    if (toggleArea && items.length > 0) {
        document.getElementById('btn-open-all').addEventListener('click', () => {
            items.forEach(d => { d.open = true; });
        });
        document.getElementById('btn-close-all').addEventListener('click', () => {
            items.forEach(d => { d.open = false; });
        });
        toggleArea.hidden = false;
    }

    // URL の末尾に #roselia のように項目の id が付いていたら、その項目を開いてそこまでスクロールする
    function openFromHash() {
        const id = decodeURIComponent(location.hash.slice(1));
        if (!id) return;
        const target = document.getElementById(id);
        if (!target || !items.includes(target)) return;
        target.open = true;
        target.scrollIntoView();
    }
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
})();

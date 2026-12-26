// parts.js - AW設定資料集の一覧ページと詳細ページで共通の部品

// 要素を作る。文字は textContent で入れるので、data.js に < や & を書いても崩れない
function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children.filter(c => c !== null));
    return node;
}
// 説明文。空なら「準備中」
const body = (tag, text) => (text ? el(tag, 'text', text) : el(tag, 'text is-empty', '準備中'));

// キャラクターの画像。image が空なら写真欄ごと出さない
function portrait(c) {
    if (!c.image) return null;
    const img = el('img');
    img.src = c.image;
    img.alt = c.name;
    img.loading = 'lazy';
    return el('div', 'portrait', img);
}

// キャラクターの詳細ページの URL
const characterUrl = (key, c) => `character.html?work=${key}&id=${encodeURIComponent(c.id)}`;

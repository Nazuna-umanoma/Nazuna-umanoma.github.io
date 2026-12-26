// parts.js - AW設定資料集の一覧ページと詳細ページで共通の部品

// 絵の部品：ドラゴン（扉絵の情景とキャラクターの仮画像で共用）
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" class="defs" aria-hidden="true">
    <defs>
        <path id="wing" d="M5,-36 C30,-42 56,-70 84,-92 L87,-108 L95,-92 C138,-88 180,-58 206,-4 C184,-20 162,-19 146,-7 C151,16 147,38 136,62 C126,36 110,23 92,23 C91,47 83,68 66,88 C60,60 44,42 8,36 Z"/>
        <g id="dragon">
            <use href="#wing"/>
            <use href="#wing" transform="scale(-1 1)"/>
            <path d="M0,-142 C5,-137 7,-128 10,-119 C15,-114 21,-104 23,-92 C18,-99 13,-103 8,-104 C6,-90 8,-74 11,-58 C18,-40 17,-8 12,16 L24,40 L18,58 L14,44 L8,40 C7,72 12,96 20,116 C30,142 20,168 -4,184 L-2,200 L-26,192 L-14,170 C6,160 12,142 4,122 C-6,98 -9,72 -8,40 L-14,44 L-18,58 L-24,40 L-12,16 C-17,-8 -18,-40 -11,-58 C-8,-74 -6,-90 -8,-104 C-13,-103 -18,-99 -23,-92 C-21,-104 -15,-114 -10,-119 C-7,-128 -5,-137 0,-142 Z"/>
        </g>
    </defs>
</svg>`);

// 要素を作る。文字は textContent で入れるので、data.js に < や & を書いても崩れない
function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children.filter(c => c !== null));
    return node;
}
// 説明文。空なら「準備中」
const body = (tag, text) => (text ? el(tag, 'text', text) : el(tag, 'text is-empty', '準備中'));

function portrait(c) {
    const box = el('div', 'portrait');
    if (c.image) {
        const img = el('img');
        img.src = c.image;
        img.alt = c.name;
        img.loading = 'lazy';
        box.append(img);
    } else {
        box.innerHTML = '<svg viewBox="-230 -260 460 575" aria-hidden="true"><use href="#dragon" transform="rotate(24)"/></svg>';
    }
    return box;
}

// キャラクターの詳細ページの URL
const characterUrl = (key, c) => `character.html?work=${key}&id=${encodeURIComponent(c.id)}`;

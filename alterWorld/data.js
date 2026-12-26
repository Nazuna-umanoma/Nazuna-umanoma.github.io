// data.js - AW設定資料集の中身（更新するときに触るのはこのファイルだけ）
//
// ・en が End Night、sr が Star Rising です。
// ・{ … }, の1かたまりが1項目。増やすときはまるごとコピーして書き換えます。
// ・text を '' （空）にしておくと、ページでは「準備中」と表示されます。
// ・長い文章は ` ` で囲むと、改行がそのままページに反映されます。
// ・（ ）で囲んだ名前は仮の文字です。決まったものから書き換えてください。
// ・ネタバレや非公開の設定は書かないでください（リンクを閉じていても、公開リポジトリなので誰でも読めます）。

// ページ上部のお知らせ。'' にすると消えます
const AW_NOTICE = 'この資料集は制作中です。（ ）の項目は仮のものです。';

const AW_WORKS = {
    // ==================== End Night ====================
    en: {
        title: 'End Night',
        lead: '現代ダークファンタジーと、ドラゴンの棲む異世界ファンタジーが交わる物語。',

        // 世界観：見出しと文章
        world: [
            { title: '舞台', text: '' },
            { title: 'ドラゴン', text: '' },
            { title: '物語のはじまり', text: '' },
        ],

        // 年表：上から順に並びます（自動では並べ替えません）
        timeline: [
            { year: '（年）', title: '（できごと）', text: '' },
            { year: '（年）', title: '（できごと）', text: '' },
            { year: '（年）', title: '（できごと）', text: '' },
        ],

        // キャラクター：race（種族）・org（所属）は '' なら表示しません
        // image は画像のファイル名（例 'img/hero.webp'）。'' ならドラゴンの絵が入ります
        // text は一覧に出る簡単な紹介。profile と detail は「詳細」ボタンの先のページにだけ出ます（増減は自由）
        // id は詳細ページの URL になる半角英数字の名前。同じ作品の中で重ならないようにします
        characters: [
            {
                id: 'chara1',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
            {
                id: 'chara2',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
            {
                id: 'chara3',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
        ],

        // 種族
        races: [
            { name: 'ドラゴン', text: '' },
            { name: '（種族名）', text: '' },
        ],

        // 組織
        orgs: [
            { name: '（組織名）', text: '' },
            { name: '（組織名）', text: '' },
        ],
    },

    // ==================== Star Rising ====================
    sr: {
        title: 'Star Rising',
        lead: '異世界を舞台にした、ドラゴンの物語。',

        world: [
            { title: '舞台', text: '' },
            { title: 'ドラゴン', text: '' },
            { title: '物語のはじまり', text: '' },
        ],

        timeline: [
            { year: '（年）', title: '（できごと）', text: '' },
            { year: '（年）', title: '（できごと）', text: '' },
            { year: '（年）', title: '（できごと）', text: '' },
        ],

        characters: [
            {
                id: 'chara1',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
            {
                id: 'chara2',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
            {
                id: 'chara3',
                name: '（名前）', kana: '（よみ）', race: '', org: '', image: '',
                text: '',
                profile: [
                    { title: '年齢', text: '' },
                    { title: '身長', text: '' },
                ],
                detail: [
                    { title: '人物', text: '' },
                    { title: '能力', text: '' },
                    { title: '関係', text: '' },
                ],
            },
        ],

        races: [
            { name: 'ドラゴン', text: '' },
            { name: '（種族名）', text: '' },
        ],

        orgs: [
            { name: '（組織名）', text: '' },
            { name: '（組織名）', text: '' },
        ],
    },
};

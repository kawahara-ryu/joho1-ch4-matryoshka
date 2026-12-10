/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （4章_関数とスコープ演習）関数マトリョーシカの遺言
 */
(function initCh4MatryoshkaSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch4-matryoshka';
    const PASSCODE = 'マトリョーシカの合鍵';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: '関数マトリョーシカの遺言',
                chapter: 4,
                charName: '名探偵マトリョーシカ猫',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: '関数マトリョーシカの遺言',
        chapter: 4,
        unitTitle: '関数の構造・スコープ（密室）＆ コールスタック・再帰呼び出し',
        charName: '名探偵マトリョーシカ猫',
        mascotSrc: './matryoshka_title.jpg',
        mascotQuote: '関数という密室で生まれたローカル変数は部屋を出た瞬間に消滅する！持ち出せるのは戻り値だけニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '密室見習い探偵猫' },
            { minScore: 1000, title: 'スコープ鑑定官' },
            { minScore: 2200, title: 'コールスタック捜査課長' },
            { minScore: 3400, title: '伝説のマトリョーシカ名探偵' }
        ],
        cramFormulas: [
            { head: '実引数・仮引数・戻り値', body: '呼出側が渡す値＝実引数 ／ 受取る変数＝仮引数 ／ returnで返す値＝戻り値！' },
            { head: '変数のスコープ（密室）', body: '関数内限定＝ローカル変数 ／ 全体共有＝グローバル変数（同名でも別箱＝シャドーイング!）' },
            { head: 'コールスタック(LIFO)', body: '関数呼出で記憶部屋が上に積まれ、returnで一番上の部屋から後入れ先出しで消滅！' },
            { head: '再帰とベースケース', body: '自分自身を呼ぶ再帰関数は終了条件(ベースケース)必須！無いとスタックオーバーフロー！' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ'].includes(q.label)) {
                return { id: 'func_io', name: '引数⇔戻り値＆部品化うっかり症', tip: '渡す入力が「引数」、持ち出す出力が「戻り値」！再利用性・保守性を高める！' };
            }
            if (['エ', 'オ'].includes(q.label)) {
                return { id: 'scope_mix', name: 'ローカル⇔グローバル密室混同病', tip: '関数内のローカル変数を書き換えても、外の同名グローバル変数は原則変わらない！' };
            }
            return { id: 'rec_base', name: '再帰ベースケース＆スタック見落とし症', tip: 'ベースケースで折り返し、上に積まれたスタックから順に巻き戻して計算する！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：関数の仕組み（引数・戻り値）＆ 密室スコープ推理',
                badge: '名探偵マトリョーシカ図・DNCLスコープ検証コード（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：引数と戻り値', body: '図1のとおり関数へ渡す入力が<b>引数</b>、密室から持ち出す出力が<b>戻り値</b>！' },
                    { head: 'STEP 2：DNCL密室スコープ追跡', body: '関数内の <code>rate ← 10</code> は<b>ローカル変数</b>！外側のグローバル変数 <code>rate = 5</code> とは別の密室！' },
                    { head: 'STEP 3：計算結果を検算', body: '<code>calc_tax(200)</code> → <code>200 + 200 × 10 ÷ 100 = 220</code>。外の <code>rate</code> は <b>5</b> のまま！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        まとまった処理に名前を付けて独立させた部品を関数という。<strong>図1</strong>のように、呼び出し元から関数へ渡す値を <span class="ls-blank-chip" id="ls-chip-0">ア</span>、関数が処理を終えて呼び出し元へ返す結果を <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。共通の処理を関数にまとめることで、同じコードを何度も書く手間が減り、修正や管理がしやすくなる（<span class="ls-blank-chip" id="ls-chip-2">ウ</span> や保守性の向上）。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🪆 図1：密室（関数）の入出力構造 ＆ DNCLスコープ検証（表1：スコープ比較）</div>
                        <div class="ls-img-figure">
                            <img src="./matryoshka_title.jpg" alt="名探偵マトリョーシカ猫" class="ls-img-thumb">
                            <svg class="ls-svg-light" viewBox="0 0 350 96" style="flex:1;min-width:220px;" aria-label="関数密室ブラックボックス図">
                                <rect x="8" y="30" width="76" height="36" rx="6" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
                                <text x="46" y="46" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">［ア］</text>
                                <text x="46" y="59" text-anchor="middle" font-size="8" font-weight="700" fill="#1d4ed8">price = 200</text>
                                <path d="M84 48 L112 48" stroke="#2563eb" stroke-width="2.2"/>
                                <rect x="114" y="12" width="124" height="72" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
                                <text x="176" y="30" text-anchor="middle" font-size="9.5" font-weight="800" fill="#92400e">密室 calc_tax</text>
                                <text x="176" y="48" text-anchor="middle" font-size="8" font-weight="700" fill="#b45309">［エ］変数 rate ← 10</text>
                                <text x="176" y="64" text-anchor="middle" font-size="8" font-weight="800" fill="#78350f">200 + 200×10÷100</text>
                                <text x="176" y="78" text-anchor="middle" font-size="7.5" fill="#92400e">(外のrate=5とは別密室!)</text>
                                <path d="M238 48 L266 48" stroke="#16a34a" stroke-width="2.2"/>
                                <rect x="268" y="30" width="74" height="36" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.6"/>
                                <text x="305" y="46" text-anchor="middle" font-size="9" font-weight="800" fill="#14532d">［イ］</text>
                                <text x="305" y="59" text-anchor="middle" font-size="8.5" font-weight="800" fill="#15803d">［カ］</text>
                            </svg>
                        </div>
                        <div class="ls-fig-grid2" style="margin-top:8px;">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">DNCLプログラム</div>
                                <div class="ls-code-mock">関数 calc_tax(price):
    rate ← 10
    戻す price + price * rate ÷ 100
rate ← 5
ans ← calc_tax(200)
表示する(ans, rate)</div>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：変数の有効範囲（スコープ）</div>
                                <table class="ls-table">
                                    <thead><tr><th>種別</th><th>有効範囲</th></tr></thead>
                                    <tbody>
                                        <tr><td class="hl-blank">［エ］変数</td><td>定義した関数(密室)の中だけ</td></tr>
                                        <tr><td class="hl-blank">［オ］変数</td><td>プログラム全体で共有</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        変数を利用できる有効範囲をスコープといい、<strong>表1</strong>のとおり関数内だけで有効な変数を <span class="ls-blank-chip" id="ls-chip-3">エ</span> 変数、プログラム全体で有効な変数を <span class="ls-blank-chip" id="ls-chip-4">オ</span> 変数と呼ぶ。図1のDNCLプログラムを実行すると、<code>ans</code> には <span class="ls-blank-chip" id="ls-chip-5">カ</span> が代入され、最後に表示される関数外の <code>rate</code> の値は <span class="ls-blank-chip" id="ls-chip-6">キ</span> のままである。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：関数を呼び出すときに外部から関数へ渡す入力データ（図1左）', opts: ['引数', '戻り値', '添字', '定数'], ans: 0, hint: '関数に「引き渡す数（値）」と書いて何と読む？', exp: '呼び出し元から関数へ渡す値を<strong>引数</strong>（ひきすう）といいます。' },
                    { label: 'イ', title: '空欄［イ］：関数が計算を終えて呼び出し元へ返す出力データ（図1右）', opts: ['戻り値', '引数', '変数名', '仮定値'], ans: 0, hint: 'DNCLの「戻す 〜」で密室から持ち帰る値（返り値）！', exp: '関数から呼び出し元へ返される処理結果を<strong>戻り値</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：同じ処理を関数に部品化することで高まるメリット', opts: ['再利用性', '冗長性', '揮発性', '不確実性'], ans: 0, hint: '1回作った部品を別画面や別箇所でも「何度も使い回せる」性質！', exp: '処理を関数化すると<strong>再利用性</strong>・可読性・保守性が大きく向上します。' },
                    { label: 'エ', title: '空欄［エ］：定義した関数(密室)の内部だけで有効な変数（表1）', opts: ['ローカル', 'グローバル', 'パブリック', 'ランダム'], ans: 0, hint: '局所的（Local）にその密室の中だけで生きる変数！', exp: '関数内部だけで有効で外へ影響しない変数を<strong>ローカル</strong>変数といいます。' },
                    { label: 'オ', title: '空欄［オ］：プログラム全体から参照できる変数（表1）', opts: ['グローバル', 'ローカル', 'テンポラリ', 'プライベート'], ans: 0, hint: '全体（Global）にまたがって有効な変数！', exp: 'プログラム全体で有効な変数を<strong>グローバル</strong>変数といいます。' },
                    { label: 'カ', title: '空欄［カ］：DNCLコードで ans ← calc_tax(200) を実行したときの戻り値', opts: ['220', '210', '200', '2000'], ans: 0, hint: '密室内の rate は 10！ 200 + 200 × 10 ÷ 100 を計算しよう！', exp: '関数内のローカル変数 rate=10 が使われ 200 + 20 ＝ <strong>220</strong> が戻ります。' },
                    { label: 'キ', title: '空欄［キ］：ans ← calc_tax(200) 実行後に表示される関数外の rate の値', opts: ['5', '10', '15', '220'], ans: 0, hint: '密室内の rate ← 10 はローカル変数なので外の rate は上書きされないよ！', exp: '関数外のグローバル変数 <code>rate</code> は影響を受けず <strong>5</strong> のまま表示されます。' }
                ]
            },
            {
                shortName: '類題2（応用）：マトリョーシカ再帰 ＆ コールスタック・ベースケース',
                badge: 'コールスタック＆再帰ツリーSVG・階乗トレース表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：再帰とベースケース', body: 'マトリョーシカのように自分自身を呼ぶのが<b>再帰呼び出し</b>！終了条件（<b>ベースケース</b>）が無いと<b>スタックオーバーフロー</b>で崩壊！' },
                    { head: 'STEP 2：階乗 fact(4) の巻き戻し', body: '表1のとおり <code>fact(1)=1</code> → <code>fact(2)=2</code> → <code>fact(3)=6</code> → <code>fact(4)=4×6=<b>24</b></code>！' },
                    { head: 'STEP 3：2分岐再帰の総呼出数', body: '図1のとおり <code>f(2)</code>(1回) → <code>f(1)</code>(2回) → <code>f(0)</code>(4回) ＝ 計<b>7回</b>！深さ+1で末端数は約<b>2倍</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        マトリョーシカ人形のように、関数の定義の中で<strong>自分自身を呼び出す</strong>構造を <span class="ls-blank-chip" id="ls-chip-0">ア</span> 呼び出しという。関数を呼ぶたびに記憶の部屋（コールスタック）が積み上がるため、無限に呼び出し続けてメモリ領域を使い果たす <span class="ls-blank-chip" id="ls-chip-1">イ</span> を防ぐには、必ず再帰を打ち切る終了条件（<span class="ls-blank-chip" id="ls-chip-2">ウ</span>）を記述しなければならない。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🪆 図1：2分岐再帰 f(2) の呼出ツリー ＆ 表1：階乗再帰 fact(4) のスタック巻き戻し</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：f(2) → 呼出回数は計［オ］回</div>
                                <svg class="ls-svg-light" viewBox="0 0 250 124" aria-label="マトリョーシカ再帰コールツリー">
                                    <rect x="92" y="8" width="66" height="22" rx="5" fill="#dbeafe" stroke="#2563eb" stroke-width="1.6"/>
                                    <text x="125" y="22" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1e3a8a">f(2)</text>
                                    <line x1="108" y1="30" x2="66" y2="50" stroke="#475569" stroke-width="1.6"/>
                                    <line x1="142" y1="30" x2="184" y2="50" stroke="#475569" stroke-width="1.6"/>
                                    <rect x="34" y="50" width="64" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
                                    <text x="66" y="64" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">f(1) 左</text>
                                    <rect x="152" y="50" width="64" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
                                    <text x="184" y="64" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">f(1) 右</text>
                                    <line x1="52" y1="72" x2="34" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="80" y1="72" x2="96" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="170" y1="72" x2="154" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <line x1="198" y1="72" x2="216" y2="92" stroke="#64748b" stroke-width="1.4"/>
                                    <rect x="10" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="34" y="106" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">f(0)</text>
                                    <rect x="72" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="96" y="106" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">f(0)</text>
                                    <rect x="130" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="154" y="106" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">f(0)</text>
                                    <rect x="192" y="92" width="48" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/><text x="216" y="106" text-anchor="middle" font-size="8" font-weight="800" fill="#14532d">f(0)</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：階乗 fact(n)（n=1で1を戻す）</div>
                                <table class="ls-table">
                                    <thead><tr><th>スタック呼出</th><th>計算式</th><th>戻り値</th></tr></thead>
                                    <tbody>
                                        <tr><td>fact(1)</td><td>［ウ］到達</td><td>1</td></tr>
                                        <tr><td>fact(2)</td><td>2 × fact(1)</td><td>2</td></tr>
                                        <tr><td>fact(3)</td><td>3 × fact(2)</td><td>6</td></tr>
                                        <tr><td>fact(4)</td><td>4 × fact(3)</td><td class="hl-blank">［エ］</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>の階乗再帰関数 <code>fact(n)</code> に <code>n = 4</code> を渡すと、<code>fact(1)</code> で折り返して下層のスタックへ順に掛け戻され、最終的な戻り値は <span class="ls-blank-chip" id="ls-chip-3">エ</span> となる。また、<strong>図1</strong>のように1回の呼び出しで左右2回ずつ <code>f(d - 1)</code> を呼ぶ再帰で <code>f(2)</code> を実行すると（<code>f(0)</code> の終了判定呼び出しも含め）、関数の総呼び出し回数は <span class="ls-blank-chip" id="ls-chip-4">オ</span> 回となる。このように2分岐再帰では、深さ <code>d</code> が1増えるごとに末端の呼び出し数は約 <span class="ls-blank-chip" id="ls-chip-5">カ</span> 倍へ指数関数的に増加する。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：関数の定義内部で自分自身の関数を呼び出す手法', opts: ['再帰', '並列', '逐次', '同期'], ans: 0, hint: '英語の Recursion！マトリョーシカのように再び自分へ帰ってくる呼び出し！', exp: '自分自身を呼び出して問題を縮小しながら解く手法を<strong>再帰</strong>呼び出しといいます。' },
                    { label: 'イ', title: '空欄［イ］：終了条件がなく無限再帰を起こしたときのメモリあふれエラー', opts: ['スタックオーバーフロー', 'ゼロ除算エラー', '文字化けエラー', 'パケット欠損'], ans: 0, hint: 'コールスタックの部屋が積み上がりすぎてあふれるエラー！', exp: '呼び出し履歴のスタック領域が満杯になって停止する異常が<strong>スタックオーバーフロー</strong>です。' },
                    { label: 'ウ', title: '空欄［ウ］：再帰呼び出しを止めて折り返すための終了条件（例：n=1）', opts: ['ベースケース', 'ループ変数', 'ヘッダ領域', 'デフォルト値'], ans: 0, hint: '再帰の土台・基底（Base）となって呼び出しを終わらせる条件！', exp: '再帰を終了させて値を返す基底条件を<strong>ベースケース</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：表1の階乗再帰関数 fact(4) の最終的な戻り値（4×3×2×1）', opts: ['24', '10', '12', '16'], ans: 0, hint: '4 × fact(3) ＝ 4 × 6 ＝ ？', exp: 'fact(4) ＝ 4 × 3 × 2 × 1 ＝ <strong>24</strong> です。' },
                    { label: 'オ', title: '空欄［オ］：図1の f(2) で f(0) も含めた関数の総呼び出し回数', opts: ['7', '4', '6', '8'], ans: 0, hint: '図1の四角い箱の数を上から数えよう！（1個 ＋ 2個 ＋ 4個）', exp: '深さ2(1回) ＋ 深さ1(2回) ＋ 深さ0(4回) ＝ 合計 <strong>7回</strong> です。' },
                    { label: 'カ', title: '空欄［カ］：2分岐再帰で深さ d が1増えるごとの末端呼び出し数の増え方', opts: ['2', '1', '0.5', '10'], ans: 0, hint: '1つが左右の2つに分かれる → 深さ+1で 2倍 → 4倍 → 8倍！', exp: '各呼び出しが2つに分岐するため、深さが1増えるごとに末端数は <strong>2倍</strong>（2^d）に急増します。' }
                ]
            },
            {
                shortName: '類題3（2027予想）：配列を引数に取る関数 ＆ FIFO前詰め・break抜けバグ',
                badge: '配列シフト＆バグ比較SVG・2026進研9月直撃（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：配列前詰めシフトは n - 2 まで', body: '<code>A[i] ← A[i + 1]</code> を使うので <code>i = n - 1</code> は範囲外！必ず <b>0 から n - 2</b> まで回し末尾に <b>0</b>！' },
                    { head: 'STEP 2：1件補充で break を忘れると暴走', body: '空き枠 <code>0</code> に <code>99</code> を入れた直後に<b>繰り返しを抜ける</b>が無いと、後ろの空き枠すべてが <code>99</code> で埋まる！' },
                    { head: 'STEP 3：配列引数は呼び出し元の実体を共有', body: '配列を引数に渡すと関数内での要素書き換えが呼び出し元にも反映される（<b>参照渡し</b>）！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        2026年9月進研模試で本格登場した<strong>「配列を引数にとる関数」</strong>による自販機レーン（FIFOキュー）制御を考える。長さ <code>n = 4</code> の配列 <code>Q = [11, 22, 0, 0]</code>（<code>0</code> は空き）から先頭を取り出して残りを左へ1つ詰める関数 <code>popHead(A)</code> では、<code>A[i] ← A[i + 1]</code> を <code>i = 0</code> から <span class="ls-blank-chip" id="ls-chip-0">ア</span> まで繰り返し、最後に末尾 <code>A[n - 1]</code> へ空きを表す <span class="ls-blank-chip" id="ls-chip-1">イ</span> を代入する。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📦 図1：配列引数関数 <code>popHead</code> ＆ <code>pushOne</code>（break抜けバグ比較）＆ 表1：仕様整理</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：正常版 vs break抜けバグ版の挙動差</div>
                                <svg class="ls-svg-light" viewBox="0 0 264 134" aria-label="配列シフトとbreak抜けバグ比較図">
                                    <text x="8" y="16" font-size="8" font-weight="800" fill="#475569">初期 Q:</text>
                                    <rect x="52" y="5" width="46" height="18" rx="3" fill="#fee2e2" stroke="#dc2626"/><text x="75" y="17" text-anchor="middle" font-size="8.5" font-weight="800" fill="#991b1b">11</text>
                                    <rect x="102" y="5" width="46" height="18" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="125" y="17" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1e3a8a">22</text>
                                    <rect x="152" y="5" width="46" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="175" y="17" text-anchor="middle" font-size="8.5" fill="#64748b">0</text>
                                    <rect x="202" y="5" width="46" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="225" y="17" text-anchor="middle" font-size="8.5" fill="#64748b">0</text>

                                    <text x="132" y="37" text-anchor="middle" font-size="8" font-weight="900" fill="#2563eb">▼ popHead(Q) 実行後 ＝ ［ウ］</text>
                                    <rect x="52" y="42" width="46" height="18" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="75" y="54" text-anchor="middle" font-size="8.5" font-weight="800" fill="#14532d">22</text>
                                    <rect x="102" y="42" width="46" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="125" y="54" text-anchor="middle" font-size="8.5" fill="#64748b">0</text>
                                    <rect x="152" y="42" width="46" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="175" y="54" text-anchor="middle" font-size="8.5" fill="#64748b">0</text>
                                    <rect x="202" y="42" width="46" height="18" rx="3" fill="#fef3c7" stroke="#d97706"/><text x="225" y="54" text-anchor="middle" font-size="8.5" font-weight="800" fill="#92400e">［イ］</text>

                                    <text x="132" y="75" text-anchor="middle" font-size="8" font-weight="900" fill="#16a34a">▼ pushOne(Q, 99) 正常版（［エ］あり）</text>
                                    <rect x="52" y="80" width="196" height="17" rx="3" fill="#dcfce7" stroke="#16a34a"/><text x="150" y="92" text-anchor="middle" font-size="8.5" font-weight="800" fill="#14532d">[ 22, 99, 0, 0 ]（1枠だけ補充！）</text>

                                    <text x="132" y="110" text-anchor="middle" font-size="8" font-weight="900" fill="#dc2626">▼ pushOne(Q, 99) バグ版（［エ］忘れ！）</text>
                                    <rect x="52" y="114" width="196" height="17" rx="3" fill="#fee2e2" stroke="#dc2626"/><text x="150" y="126" text-anchor="middle" font-size="8.5" font-weight="900" fill="#991b1b">［オ］（空き枠が全部暴走上書き!）</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：関数2本の重要チェック</div>
                                <table class="ls-table">
                                    <thead><tr><th>関数名</th><th>チェック項目</th><th>正しい内容</th></tr></thead>
                                    <tbody>
                                        <tr><td><code>popHead</code></td><td>シフト上限</td><td class="hl-blank">0 〜 ［ア］</td></tr>
                                        <tr><td><code>popHead</code></td><td>実行後の Q</td><td class="hl-blank">［ウ］</td></tr>
                                        <tr><td><code>pushOne</code></td><td>代入直後</td><td class="hl-blank">［エ］</td></tr>
                                        <tr><td>配列引数</td><td>データ渡し</td><td class="hl-blank">［カ］</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        初期配列 <code>Q = [11, 22, 0, 0]</code> に <code>popHead(Q)</code> を1回実行すると配列は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> になる。続いて先頭から最初の空き（<code>A[i] == 0</code>）へ商品 <code>99</code> を1個だけ入れる関数 <code>pushOne(A, 99)</code> では、代入直後に <span class="ls-blank-chip" id="ls-chip-3">エ</span> を実行してループを止める必要がある。もしこの1行を書き忘れたまま実行すると、配列 <code>Q</code> は <span class="ls-blank-chip" id="ls-chip-4">オ</span> へ書き換わってしまう。このように関数へ渡した配列の変更が呼び出し元へそのまま反映される仕組みを <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：要素数 n の配列を左詰め（A[i] ← A[i+1]）する際のループ上限', opts: ['n - 2', 'n - 1', 'n', 'n - 3'], ans: 0, hint: 'i = n - 1 にすると右辺 A[n] が配列範囲外エラー！1つ手前で止めよう！', exp: 'n=4 のとき i = 0, 1, 2 まで回すため上限は <strong>n - 2</strong> です。' },
                    { label: 'イ', title: '空欄［イ］：左詰め後に配列の末尾 A[n - 1] へ空き枠として入れる値', opts: ['0', '1', 'A[0]', 'n - 1'], ans: 0, hint: 'この自販機プログラムで「空き枠」は何という数値で表すルールだった？', exp: '末尾に空き枠の <strong>0</strong> を入れないと、後ろから2番目の値が重複して残ってしまいます。' },
                    { label: 'ウ', title: '空欄［ウ］：Q = [11, 22, 0, 0] に popHead(Q) を1回実行した直後の配列 Q', opts: ['[22, 0, 0, 0]', '[11, 0, 0, 0]', '[22, 22, 0, 0]', '[0, 11, 22, 0]'], ans: 0, hint: '先頭11を取り出して22・0・0を左へ1つ詰め、末尾に0を入れる！', exp: '11が排出されて残りが前へ詰まるため <strong>[22, 0, 0, 0]</strong> です。' },
                    { label: 'エ', title: '空欄［エ］：最初の空き枠へ1本だけ補充した直後にループを打ち切る命令', opts: ['繰り返しを抜ける', '先頭へ戻す', '配列を消去する', '要素数を増やす'], ans: 0, hint: 'Pythonなどの break 文にあたるDNCL表記！', exp: '1本入れた時点で即終了させるため <strong>繰り返しを抜ける</strong>（break）を入れます。' },
                    { label: 'オ', title: '空欄［オ］：Q = [22, 0, 0, 0] へ break 忘れバグ版 pushOne(Q, 99) を実行した結果', opts: ['[22, 99, 99, 99]', '[22, 99, 0, 0]', '[99, 99, 99, 99]', '[22, 0, 0, 99]'], ans: 0, hint: 'i=1 で99を入れた後も止まらず、i=2(0) と i=3(0) もすべて99で上書き！', exp: '空き枠だった添字 1, 2, 3 がすべて上書きされ <strong>[22, 99, 99, 99]</strong> になります。' },
                    { label: 'カ', title: '空欄［カ］：配列を引数に渡すと関数内での変更が呼び出し元へも反映される仕組み', opts: ['参照渡し（実体の共有）', '定数展開（固定の複製）', '再帰呼出（自己の反復）', '暗号変換（鍵での置換）'], ans: 0, hint: '数値の値渡しと違い、配列の場所（参照）を共有して渡す仕組み！', exp: '配列の記憶場所（参照）を共有して渡すため、関数内の更新が呼び出し元へ反映されます（<strong>参照渡し</strong>）。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'mat-rp1', tab: '答案1：密室ローカル変数の行方', student: '🐱 スコープ迷子刑事の答案',
                intro: '関数（密室）の中で作ったローカル変数を、外の世界でも使えると思い込んでいる！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '関数の外でグローバル変数 x ← 10 を定義し、別の関数 f() を呼び出したニャ。', isWrong: false },
                    { text: '関数 f() の中でローカル変数 x ← 999 を代入したから、外の x も必ず 999 に変わるニャ！', isWrong: true },
                    { text: 'ローカル変数のスコープは密室内限定なので、関数外の x は 10 のまま保たれるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 密室スコープの鉄則をビシッと教えろ！',
                tsukkomiOpts: [
                    '関数内のローカル変数は外の同名変数とは別物！関数外の x は 10 のまま変わらない！',
                    '同じ名前の変数を関数内で使うとコンピュータが必ず物理破壊される！',
                    '関数内の変数を変えると外の x は 10 + 999 = 1009 に足し算される！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'scope_mix', name: 'ローカル⇔グローバル密室混同病', tip: 'ローカル変数のスコープはその関数内限定！外へ持ち出すには戻り値(return)を使う！' },
                exp: '関数内のローカル変数は密室終了と同時に消滅し、外の <code>x</code> は <strong>10のまま</strong> です。'
            },
            {
                id: 'mat-rp2', tab: '答案2：ベースケース消し爆発', student: '🪆 無茶ぶりマトリョーシカ猫の答案',
                intro: '終了条件（ベースケース）を削った再帰関数でコールスタック大崩壊！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '階乗を計算する再帰関数 fact(n) を作成したニャ。', isWrong: false },
                    { text: 'もし n = 1 ならば 1 を戻す の終了条件は行数を減らすため削除しても勝手に止まるニャ！', isWrong: true },
                    { text: '終了条件がないと n が 0, -1, -2... と永遠に積まれてスタックオーバーフローになるニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 再帰関数の絶対ルールを叩き込め！',
                tsukkomiOpts: [
                    'ベースケース（終了条件）が無い再帰は永遠に止まらずスタックオーバーフローで落ちる！',
                    '再帰関数は深さ100になるとコンピュータが自動で終了条件を書き足してくれる！',
                    'n - 1 の代わりに n + 1 を渡せば1に近づいて安全に止まる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'rec_base', name: 'ベースケース消去爆発病', tip: '再帰には「終了条件（ベースケース）」と「そこへ近づく引数変化」が必須！' },
                exp: 'ベースケースが無い再帰はコールスタックがあふれて<strong>スタックオーバーフロー</strong>を起こします！'
            },
            {
                id: 'mat-rp3', tab: '答案3：return忘れの空手形', student: '🕵️ 怪盗リターン見習いの答案',
                intro: '関数内で計算したのに「戻す(return)」を書き忘れて呼び出し元へ値が届かない！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '合計金額を計算して呼び出し元へ返す関数 calc(a, b) を作ったニャ。', isWrong: false },
                    { text: '関数内で total ← a + b と書けば、return を書かなくても ans ← calc(3, 5) に自動で 8 が入るニャ！', isWrong: true },
                    { text: '密室の計算結果を呼び出し元へ渡すには、必ず「戻す total（return total）」と明示するニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 戻り値を持ち出す正しい手順を教え込め！',
                tsukkomiOpts: [
                    'return（戻す）を書かないとローカル変数 total は密室で消滅し呼び出し元へ届かない！',
                    '関数内で表示する(total)を書けば必ず ans へ数値が自動代入される！',
                    '戻り値は常に 0 しか返せないのがプログラミングの決まりだ！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'func_io', name: '戻り値(return)書き忘れ症候群', tip: '密室から値を持ち帰る唯一の鍵が「戻す(return)」！' },
                exp: 'ローカル変数は関数終了で消えるため、必ず <strong>戻す(return)</strong> で戻り値を返します。'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '関数', text: '関数を呼び出すとき関数へ渡す入力データの名称は？', o: ['引数', '戻り値', '添字', '配列'], a: 0 },
                { tag: '関数', text: '関数が処理結果として呼び出し元へ返す値は？', o: ['戻り値', '引数', '定数', '仮変数'], a: 0 },
                { tag: 'スコープ', text: '定義した関数(密室)の中だけで有効な変数を何という？', o: ['ローカル変数', 'グローバル変数', '配列変数', '静的引数'], a: 0 },
                { tag: 'スタック', text: '関数呼出の記憶部屋が積まれ後入れ先出しで管理される領域は？', o: ['コールスタック', 'キュー行列', 'ハッシュ表', 'パケット'], a: 0 },
                { tag: '再帰', text: '再帰呼び出しを終了させる条件（例: n=1）を何という？', o: ['ベースケース', 'インデント', 'トレース表', 'パケット'], a: 0 },
                { tag: 'エラー', text: '無限再帰で呼び出し履歴メモリがあふれるエラーは？', o: ['スタックオーバーフロー', '範囲外参照', '文字化け', 'ゼロ除算'], a: 0 },
                { tag: '階乗', text: '階乗再帰関数 fact(4) = 4×3×2×1 の戻り値は？', o: ['24', '10', '12', '16'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 関数の入出力', q: '関数に「渡す値」と関数が「返す値」の正しい組合せは？', choices: ['① 渡す=戻り値 / 返す=引数', '② 渡す=引数 / 返す=戻り値', '③ 渡す=添字 / 返す=定数', '④ 両方ともグローバル変数'], ans: 1, exp: '入力＝引数（ひきすう）、出力＝戻り値（返り値）！' },
            { badge: 'LIVE Q2 // 密室スコープ', q: '関数内部で定義したローカル変数が有効な範囲（スコープ）は？', choices: ['① その関数の中だけ', '② プログラム全体', '③ 隣の関数の中だけ', '④ OS全体'], ans: 0, exp: 'ローカル変数はその密室(関数)限定！外の同名グローバル変数を壊さない！' },
            { badge: 'LIVE Q3 // 再帰の必須条件', q: '再帰関数が無限ループせず正しく止まるために必須の終了条件を何という？', choices: ['① ベースケース', '② テストケース', '③ エッジケース', '④ スイッチ文'], ans: 0, exp: '終了条件（ベースケース）が無いとスタックオーバーフローで停止する！' },
            { badge: 'LIVE Q4 // 階乗トレース', q: 'fact(n) が n=1 で1を返し、それ以外は n × fact(n-1) を返す。fact(4) は？', choices: ['① 10', '② 16', '③ 24', '④ 120'], ans: 2, exp: '4 × 3 × 2 × 1 ＝ 24！' },
            { badge: 'LIVE Q5 // コールスタック', q: 'A()がB()を呼び、B()がC()を呼んだ。一番最初にreturnで消滅する記憶部屋は？', choices: ['① A()の部屋', '② B()の部屋', '③ C()の部屋', '④ 3つ同時'], ans: 2, exp: '後入れ先出し（LIFO）なので最後に積まれた一番上の C() から戻る！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();

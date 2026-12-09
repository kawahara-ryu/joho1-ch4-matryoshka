// 『関数マトリョーシカの遺言 〜スコープと戻り値の密室殺人事件〜』メインスクリプト

(function () {
  'use strict';

  // ==========================================
  // アプリ状態管理
  // ==========================================
  const STATE = {
    currentMode: 'all',
    questionList: [],
    currentIndex: 0,
    score: 0,
    wrongQuestions: [],
    isSoundOn: false,
    audioCtx: null,
    reviewModal: {
      question: null,
      currentStep: 0
    }
  };

  // DOM要素キャッシュ
  const DOM = {
    titleScreen: document.getElementById('title-screen'),
    quizScreen: document.getElementById('quiz-screen'),
    resultScreen: document.getElementById('result-screen'),
    feedbackOverlay: document.getElementById('feedback-overlay'),
    traceModal: document.getElementById('trace-modal'),
    
    soundBtn: document.getElementById('sound-btn'),
    titleBtn: document.getElementById('title-btn'),
    
    progressBar: document.getElementById('quiz-progress-bar'),
    levelBadge: document.getElementById('level-badge'),
    categoryBadge: document.getElementById('category-badge'),
    qCounter: document.getElementById('q-counter'),
    qTitle: document.getElementById('question-title'),
    qDesc: document.getElementById('question-desc'),
    codeContainer: document.getElementById('code-container'),
    choicesContainer: document.getElementById('choices-container'),
    stackContainer: document.getElementById('stack-container'),
    
    feedbackBadge: document.getElementById('feedback-badge'),
    feedbackBody: document.getElementById('feedback-body'),
    nextQBtn: document.getElementById('next-q-btn'),
    
    resultScore: document.getElementById('result-score'),
    resultRank: document.getElementById('result-rank'),
    resultComment: document.getElementById('result-comment'),
    classroomPassword: document.getElementById('classroom-password'),
    copyPasswordBtn: document.getElementById('copy-password-btn'),
    reviewSection: document.getElementById('review-section'),
    reviewCardsList: document.getElementById('review-cards-list'),
    retryWrongBtn: document.getElementById('retry-wrong-btn'),
    returnTitleBtn: document.getElementById('return-title-btn'),
    
    modalTitle: document.getElementById('modal-title'),
    modalCode: document.getElementById('modal-code'),
    traceTableHead: document.getElementById('trace-table-head'),
    traceTableBody: document.getElementById('trace-table-body'),
    prevStepBtn: document.getElementById('prev-step-btn'),
    nextStepBtn: document.getElementById('next-step-btn'),
    stepIndicator: document.getElementById('step-indicator'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    
    bgmTitle: document.getElementById('bgm-title'),
    bgmMain: document.getElementById('bgm-main')
  };

  // ==========================================
  // Web Audio API による効果音合成
  // ==========================================
  function initAudio() {
    if (!STATE.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      STATE.audioCtx = new AudioContext();
    }
    if (STATE.audioCtx.state === 'suspended') {
      STATE.audioCtx.resume();
    }
  }

  function playSE(type) {
    if (!STATE.isSoundOn || !STATE.audioCtx) return;
    const ctx = STATE.audioCtx;
    const now = ctx.currentTime;

    if (type === 'correct') {
      // ピロリロン♪ 和音ファンファーレ
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.15, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.3);
      });
    } else if (type === 'wrong') {
      // ドスン！ 密室の衝撃音
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.3);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'push') {
      // ポンッ！ スタックに部屋が積まれる音
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'pop') {
      // シュワッ！ 部屋が消えて戻り値が返る音
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.exponentialRampToValueAtTime(250, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'click') {
      // カチッ
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  // ==========================================
  // BGM制御
  // ==========================================
  function updateBgm(target) {
    if (!STATE.isSoundOn) {
      DOM.bgmTitle.pause();
      DOM.bgmMain.pause();
      return;
    }
    if (target === 'title') {
      DOM.bgmMain.pause();
      DOM.bgmTitle.currentTime = 0;
      DOM.bgmTitle.play().catch(() => {});
    } else if (target === 'main') {
      DOM.bgmTitle.pause();
      DOM.bgmMain.currentTime = 0;
      DOM.bgmMain.play().catch(() => {});
    } else {
      DOM.bgmTitle.pause();
      DOM.bgmMain.pause();
    }
  }

  function toggleSound() {
    initAudio();
    STATE.isSoundOn = !STATE.isSoundOn;
    if (STATE.isSoundOn) {
      DOM.soundBtn.textContent = '🔊 BGM ON';
      DOM.soundBtn.style.borderColor = 'var(--primary-gold)';
      DOM.soundBtn.style.color = 'var(--primary-gold)';
      const currentScreen = !DOM.titleScreen.classList.contains('hidden') ? 'title' : 'main';
      updateBgm(currentScreen);
    } else {
      DOM.soundBtn.textContent = '🔇 BGM OFF';
      DOM.soundBtn.style.borderColor = 'var(--border-cyan)';
      DOM.soundBtn.style.color = 'var(--neon-cyan)';
      updateBgm(null);
    }
  }

  // ==========================================
  // DNCL シンタックスハイライト（単一パス一括置換でタグ破壊を完全防止）
  // ==========================================
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightDNCL(rawText) {
    if (!rawText) return '';
    let processed = escapeHtml(rawText);

    // 予約語、数値、演算子を1回の正規表現で同時に判定（タグ二重置換による破壊を防止）
    const regex = /(&quot;.*?&quot;)|(関数|もし|ならば|そうでなくもし|そうでなければ|を返す|の間繰り返す|を|から|まで|増分|増やしながら繰り返す|減らしながら繰り返す|抜ける|を表示する|の整数部)|(\d+)|(←|&lt;=|&gt;=|==|!=|&lt;&gt;|&lt;|&gt;|[=+\-*/%]+)/g;

    processed = processed.replace(regex, (match, p1, p2, p3, p4) => {
      if (p1) return `<span class="code-keyword" style="color: #f1fa8c;">${p1}</span>`;
      if (p2) return `<span class="code-keyword">${p2}</span>`;
      if (p3) return `<span class="code-num">${p3}</span>`;
      if (p4) return `<span class="code-op">${p4}</span>`;
      return match;
    });

    // 空欄【 ア 】等の穴埋め強調
    processed = processed.replace(/(【\s*ア\s*】|【\s*イ\s*】|【\s*？\s*】)/g,
      '<span style="background: rgba(255, 45, 117, 0.35); border: 1px dashed var(--neon-pink); padding: 1px 8px; border-radius: 4px; font-weight: bold; color: #fff;">$1</span>');

    return processed;
  }


  // ==========================================
  // ゲームフロー制御
  // ==========================================
  function startMode(modeKey) {
    initAudio();
    STATE.currentMode = modeKey;
    STATE.score = 0;
    STATE.currentIndex = 0;
    STATE.wrongQuestions = [];

    if (modeKey === 'beginner') {
      STATE.questionList = QUESTIONS.filter(q => q.level === '初級');
    } else if (modeKey === 'intermediate') {
      STATE.questionList = QUESTIONS.filter(q => q.level === '中級');
    } else if (modeKey === 'advanced') {
      STATE.questionList = QUESTIONS.filter(q => q.level === '上級');
    } else if (modeKey === 'all') {
      STATE.questionList = [...QUESTIONS];
    }

    DOM.titleScreen.classList.add('hidden');
    DOM.resultScreen.classList.add('hidden');
    DOM.quizScreen.classList.remove('hidden');
    DOM.titleBtn.classList.remove('hidden');

    updateBgm('main');
    renderQuestion();
  }

  function renderQuestion() {
    const q = STATE.questionList[STATE.currentIndex];
    if (!q) {
      showResult();
      return;
    }

    // プログレスバー
    const progressPercent = ((STATE.currentIndex) / STATE.questionList.length) * 100;
    DOM.progressBar.style.width = `${progressPercent}%`;

    // ヘッダー情報
    DOM.levelBadge.textContent = q.level;
    DOM.levelBadge.className = `level-tag level-${q.level}`;
    DOM.categoryBadge.textContent = q.category;
    DOM.qCounter.textContent = `第 ${STATE.currentIndex + 1} 問 / ${STATE.questionList.length} 問`;

    DOM.qTitle.textContent = q.title;
    DOM.qDesc.innerHTML = q.desc;

    // DNCLコード
    DOM.codeContainer.innerHTML = highlightDNCL(q.code);

    // コールスタックHUD描画
    renderStackHUD(q.stackFrames);

    // 選択肢
    DOM.choicesContainer.innerHTML = '';
    q.choices.forEach((choiceText, index) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span style="color: var(--primary-gold); font-weight: bold;">${index + 1}.</span> <span>${choiceText}</span>`;
      btn.addEventListener('click', () => handleChoice(index, btn));
      DOM.choicesContainer.appendChild(btn);
    });
  }

  function renderStackHUD(frames) {
    DOM.stackContainer.innerHTML = '';
    if (!frames || frames.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.style.color = 'var(--text-sub)';
      emptyMsg.style.fontSize = '0.8rem';
      emptyMsg.textContent = 'スタックは空です';
      DOM.stackContainer.appendChild(emptyMsg);
      return;
    }

    frames.forEach((frame, idx) => {
      const frameEl = document.createElement('div');
      frameEl.className = 'stack-frame';
      if (idx === frames.length - 1) {
        frameEl.classList.add('active');
      }

      const nameEl = document.createElement('div');
      nameEl.className = 'stack-func-name';
      nameEl.innerHTML = `<span>🚪</span> <span>${frame.name}</span>`;

      const varsEl = document.createElement('div');
      varsEl.className = 'stack-vars';
      varsEl.textContent = frame.vars || (frame.status ? `状態: ${frame.status}` : '');

      frameEl.appendChild(nameEl);
      frameEl.appendChild(varsEl);
      DOM.stackContainer.appendChild(frameEl);
    });

    playSE('push');
  }

  function handleChoice(selectedIndex, clickedBtn) {
    const q = STATE.questionList[STATE.currentIndex];
    const isCorrect = (selectedIndex === q.answerIndex);

    // 選択肢ボタンの無効化
    const allBtns = DOM.choicesContainer.querySelectorAll('.choice-btn');
    allBtns.forEach(btn => btn.disabled = true);

    if (isCorrect) {
      clickedBtn.classList.add('correct');
      STATE.score++;
      playSE('correct');
      showFeedback(true, q.explanation);
    } else {
      clickedBtn.classList.add('wrong');
      allBtns[q.answerIndex].classList.add('correct');
      STATE.wrongQuestions.push(q);
      playSE('wrong');
      showFeedback(false, q.explanation);
    }
  }

  function showFeedback(isCorrect, explanationText) {
    DOM.feedbackBadge.className = `feedback-badge ${isCorrect ? 'correct' : 'wrong'}`;
    DOM.feedbackBadge.innerHTML = isCorrect 
      ? '<span>⭕</span> <span>見事な推理ニャ！正解！</span>' 
      : '<span>❌</span> <span>密室の罠にハマったニャ…</span>';
    
    DOM.feedbackBody.innerHTML = explanationText;
    DOM.feedbackOverlay.classList.remove('hidden');
  }

  function nextQuestion() {
    DOM.feedbackOverlay.classList.add('hidden');
    STATE.currentIndex++;
    if (STATE.currentIndex < STATE.questionList.length) {
      renderQuestion();
    } else {
      showResult();
    }
  }

  // ==========================================
  // リザルト画面
  // ==========================================
  function showResult() {
    DOM.progressBar.style.width = '100%';
    DOM.quizScreen.classList.add('hidden');
    DOM.resultScreen.classList.remove('hidden');

    const total = STATE.questionList.length;
    const score = STATE.score;
    DOM.resultScore.textContent = `${score} / ${total} 問正解！`;

    // 称号とコメント
    let rank = '';
    let comment = '';
    let passwordKey = 'beginner';

    const percentage = (score / total) * 100;
    if (percentage === 100) {
      rank = '🏆 称号：伝説のマトリョーシカ名探偵';
      comment = 'お見事ニャ！関数スコープの罠を完全に見破り、怪盗リターンの持ち出した戻り値をすべて回収したニャ！';
      passwordKey = 'perfect';
    } else if (percentage >= 70) {
      rank = '🥈 称号：敏腕警部マトリョーシカ';
      comment = '素晴らしい推理力！あと一歩で密室の完全解明ニャ！間違えた問題のトレース演武を見て弱点を克服するニャ！';
      passwordKey = 'advanced';
    } else if (percentage >= 40) {
      rank = '🥉 称号：見習い鑑識猫';
      comment = '関数と引数の基本は掴めているニャ！ローカル変数の寿命やスコープの消滅トリックを復習しよう！';
      passwordKey = 'intermediate';
    } else {
      rank = '🐾 称号：迷宮の迷子猫';
      comment = 'マトリョーシカの皮に包まれて混乱してしまったニャ…！間違えた問題のトレース演武で1行ずつ進めて再挑戦ニャ！';
      passwordKey = 'beginner';
    }

    DOM.resultRank.textContent = rank;
    DOM.resultComment.textContent = comment;

    // あいことば
    const pass = PASSWORDS[passwordKey] || PASSWORDS.perfect;
    DOM.classroomPassword.textContent = pass;

    // 不正解復習セクション
    if (STATE.wrongQuestions.length > 0) {
      DOM.reviewSection.classList.remove('hidden');
      DOM.retryWrongBtn.classList.remove('hidden');
      renderReviewCards();
    } else {
      DOM.reviewSection.classList.add('hidden');
      DOM.retryWrongBtn.classList.add('hidden');
    }
  }

  function renderReviewCards() {
    DOM.reviewCardsList.innerHTML = '';
    STATE.wrongQuestions.forEach((q) => {
      const card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `
        <div class="review-card-info">
          <div class="review-card-title">${q.title}（${q.category}）</div>
          <div class="review-card-reason">正解: ${q.choices[q.answerIndex]}</div>
        </div>
        <button class="open-trace-btn">🔍 トレース演武を見る</button>
      `;
      card.querySelector('.open-trace-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openTraceModal(q);
      });
      card.addEventListener('click', () => openTraceModal(q));
      DOM.reviewCardsList.appendChild(card);
    });
  }

  function retryWrongQuestions() {
    if (STATE.wrongQuestions.length === 0) return;
    STATE.questionList = [...STATE.wrongQuestions];
    STATE.wrongQuestions = [];
    STATE.currentIndex = 0;
    STATE.score = 0;

    DOM.resultScreen.classList.add('hidden');
    DOM.quizScreen.classList.remove('hidden');
    renderQuestion();
  }

  // ==========================================
  // トレース演武モーダル（1行ずつ進むアニメーション復習）
  // ==========================================
  function openTraceModal(question) {
    STATE.reviewModal.question = question;
    STATE.reviewModal.currentStep = 0;

    DOM.modalTitle.textContent = `🔍 トレース演武：${question.title}`;
    DOM.modalCode.innerHTML = highlightDNCL(question.code);

    buildTraceTable(question.traceSteps);
    highlightTraceStep(0);

    DOM.traceModal.classList.remove('hidden');
  }

  function closeTraceModal() {
    DOM.traceModal.classList.add('hidden');
  }

  function buildTraceTable(steps) {
    if (!steps || steps.length === 0) return;

    // 変数キーの抽出
    const keys = new Set();
    steps.forEach(s => {
      Object.keys(s).forEach(k => {
        if (k !== 'step' && k !== 'line' && k !== 'action') {
          keys.add(k);
        }
      });
    });
    const varKeys = Array.from(keys);

    // ヘッダー生成
    let headHtml = '<th>ステップ</th><th>実行行</th>';
    varKeys.forEach(vk => {
      headHtml += `<th>${vk}</th>`;
    });
    headHtml += '<th>解説・アクション</th>';
    DOM.traceTableHead.innerHTML = headHtml;

    // ボディ生成
    let bodyHtml = '';
    steps.forEach((s, idx) => {
      bodyHtml += `<tr id="trace-row-${idx}">`;
      bodyHtml += `<td>${s.step}</td>`;
      bodyHtml += `<td style="color: var(--primary-gold); font-weight: bold;">${s.line || '-'}</td>`;
      varKeys.forEach(vk => {
        const val = s[vk] !== undefined ? s[vk] : '-';
        bodyHtml += `<td>${val}</td>`;
      });
      bodyHtml += `<td style="color: #c4b5fd;">${s.action || '-'}</td>`;
      bodyHtml += '</tr>';
    });
    DOM.traceTableBody.innerHTML = bodyHtml;
  }

  function highlightTraceStep(stepIdx) {
    const steps = STATE.reviewModal.question.traceSteps;
    if (!steps || steps.length === 0) return;

    STATE.reviewModal.currentStep = stepIdx;
    DOM.stepIndicator.textContent = `ステップ ${stepIdx + 1} / ${steps.length}`;

    // 行ハイライト
    steps.forEach((_, idx) => {
      const row = document.getElementById(`trace-row-${idx}`);
      if (row) {
        if (idx === stepIdx) {
          row.classList.add('active-step');
        } else {
          row.classList.remove('active-step');
        }
      }
    });

    DOM.prevStepBtn.disabled = (stepIdx === 0);
    DOM.nextStepBtn.disabled = (stepIdx === steps.length - 1);
    playSE('click');
  }

  function nextTraceStep() {
    const steps = STATE.reviewModal.question.traceSteps;
    if (STATE.reviewModal.currentStep < steps.length - 1) {
      highlightTraceStep(STATE.reviewModal.currentStep + 1);
    }
  }

  function prevTraceStep() {
    if (STATE.reviewModal.currentStep > 0) {
      highlightTraceStep(STATE.reviewModal.currentStep - 1);
    }
  }

  // ==========================================
  // クリップボードコピー
  // ==========================================
  function copyClassroomPassword() {
    const pass = DOM.classroomPassword.textContent;
    navigator.clipboard.writeText(pass).then(() => {
      const originalText = DOM.copyPasswordBtn.textContent;
      DOM.copyPasswordBtn.textContent = '✅ コピー完了！';
      DOM.copyPasswordBtn.style.background = '#50fa7b';
      setTimeout(() => {
        DOM.copyPasswordBtn.textContent = originalText;
        DOM.copyPasswordBtn.style.background = 'var(--primary-gold)';
      }, 1500);
    }).catch(() => {
      alert('コピーに失敗しました。手動で選択してコピーしてください： ' + pass);
    });
  }

  function returnToTitle() {
    DOM.quizScreen.classList.add('hidden');
    DOM.resultScreen.classList.add('hidden');
    DOM.titleBtn.classList.add('hidden');
    DOM.titleScreen.classList.remove('hidden');
    updateBgm('title');
  }

  // ==========================================
  // イベントリスナー初期化
  // ==========================================
  function initEvents() {
    // サウンドトグル
    DOM.soundBtn.addEventListener('click', toggleSound);

    // タイトルへ戻るボタン
    DOM.titleBtn.addEventListener('click', returnToTitle);
    DOM.returnTitleBtn.addEventListener('click', returnToTitle);

    // モード選択
    document.querySelectorAll('.mode-card').forEach(card => {
      card.addEventListener('click', () => {
        const mode = card.getAttribute('data-mode');
        startMode(mode);
      });
    });

    // 次へボタン
    DOM.nextQBtn.addEventListener('click', nextQuestion);

    // あいことばコピー
    DOM.copyPasswordBtn.addEventListener('click', copyClassroomPassword);

    // 再特訓
    DOM.retryWrongBtn.addEventListener('click', retryWrongQuestions);

    // トレース演武モーダル
    DOM.modalCloseBtn.addEventListener('click', closeTraceModal);
    DOM.nextStepBtn.addEventListener('click', nextTraceStep);
    DOM.prevStepBtn.addEventListener('click', prevTraceStep);
    DOM.traceModal.addEventListener('click', (e) => {
      if (e.target === DOM.traceModal) closeTraceModal();
    });
  }

  // DOM構築完了時に起動
  document.addEventListener('DOMContentLoaded', () => {
    initEvents();
  });

})();

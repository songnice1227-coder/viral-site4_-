let nickname = '';

const expressions = {
  기본:     'images/기본.png',
  살짝웃음: 'images/살짝웃음.png',
  활짝웃음: 'images/활짝웃음.png',
  시무룩:   'images/시무룩.png',
  피곤:     'images/피곤.png',
  사탕물기: 'images/사탕물기.png',
};

// 게임 시작 시 인트로 대사
const introSequence = [
  { speaker: 'char', expression: '피곤', text: '아..피곤하다.' },
];

// 버튼별 반응 데이터
// sequence: 표정이 순서대로 바뀌는 2단계 (tap으로 다음 단계)
// responses: 랜덤으로 하나 선택
const actions = {
  candy: {
    sequence: [
      { expression: '활짝웃음', text: '헉! 나 이거 정말 필요했는데, 고마워' },
      { expression: '사탕물기', text: '이가 썩겠지만.... {nickname}이가 준거니까 좋다' },
    ]
  },
  advice: {
    responses: [
      { expression: '시무룩', text: '많이 힘들지... 우리 같이 힘내자' },
      { expression: '기본',   text: '누가 너에게 똥을 던지면, 꼭꼭 씹어 먹고 소화시켜야해' },
      { expression: '시무룩', text: '왜? 무슨 일인데..ㅜㅜ' },
      { expression: '기본',   text: '뭐? 대체 어떤 사람이 그러는거야? 어이가 없네.' },
    ]
  },
  joke: {
    responses: [
      { expression: '활짝웃음', text: '하하! 그 말 너무 웃기다' },
      { expression: '살짝웃음', text: '말도 안돼! 그런말이 어딨어?' },
      { expression: '활짝웃음', text: '코르티스보다 웃기다, {nickname}!' },
      { expression: '살짝웃음', text: '...방금 건 좀 웃겼다? 참을만은 했어.' },
    ]
  },
  praise: {
    responses: [
      { expression: '활짝웃음', text: '고마워.. 나 그 말 듣고 더 힘낼게!' },
      { expression: '활짝웃음', text: '좋은말 해주는 {nickname} 너무 좋다. 평생 잊지 않을게' },
      { expression: '활짝웃음', text: '나도 널 무척 아끼고 응원하는거 알지?' },
    ]
  }
};

// DOM
const nicknameScreen = document.getElementById('nickname-screen');
const gameScreen     = document.getElementById('game-screen');
const nicknameInput  = document.getElementById('nickname-input');
const startBtn       = document.getElementById('start-btn');
const characterImg   = document.getElementById('character-img');
const charBubbleWrap = document.getElementById('char-bubble-wrap');
const charText       = document.getElementById('char-text');
const tapArrow       = document.getElementById('tap-arrow');
const commentArea    = document.getElementById('comment-area');
const commentInput   = document.getElementById('comment-input');
const commentSubmit  = document.getElementById('comment-submit');
const choiceBtns     = document.querySelectorAll('.choice-btn');
const buttonSide     = document.getElementById('button-side');
const sceneTitle     = document.getElementById('scene-title');

let introStep      = 0;
let pendingNext    = null;
let pendingAction  = null;
let buttonsVisible = false; // 인트로 완료 후 최초 1회 등장

function fill(text) {
  return text.replace(/{nickname}/g, nickname);
}

// 표정 변경
function setExpression(expr) {
  if (!expr) return;
  const src = expressions[expr] || expressions['기본'];
  characterImg.style.opacity = '0';
  characterImg.style.visibility = 'visible';
  characterImg.src = src;
  characterImg.onload = () => { characterImg.style.opacity = '1'; };
  characterImg.onerror = () => { characterImg.style.visibility = 'hidden'; };
}

// 캐릭터 말풍선 표시 (하나만)
function showCharBubble(text, expression) {
  setExpression(expression);
  charText.textContent = fill(text);
  charBubbleWrap.classList.remove('hidden', 'fade-in');
  void charBubbleWrap.offsetWidth; // 애니메이션 재시작
  charBubbleWrap.classList.add('fade-in');
  charBubbleWrap.classList.remove('hidden');
  tapArrow.classList.remove('hidden');
}

// 대화 영역 초기화
function clearDialogue() {
  charBubbleWrap.classList.add('hidden');
  charBubbleWrap.classList.remove('fade-in');
  tapArrow.classList.add('hidden');
  commentArea.classList.add('hidden');
  commentInput.value = '';
}

function enableButtons() {
  buttonsVisible = true;
  buttonSide.style.display = 'grid';
  choiceBtns.forEach(b => { b.disabled = false; });
  sceneTitle.classList.add('hidden'); // 인트로 끝나면 자막 숨김
}

function disableButtons() {
  choiceBtns.forEach(b => { b.disabled = true; });
}

// 인트로 시퀀스
function advanceIntro() {
  if (introStep >= introSequence.length) {
    clearDialogue();
    enableButtons();
    return;
  }
  const step = introSequence[introStep++];
  if (step.speaker === 'char') {
    showCharBubble(step.text, step.expression);
    pendingNext = advanceIntro;
  }
}

// 버튼 클릭 → 댓글 입력창 먼저 등장
function handleChoice(action) {
  if (!actions[action]) return;
  disableButtons();
  clearDialogue();
  pendingAction = action;
  commentArea.classList.remove('hidden');
  commentInput.focus();
}

// 입력 완료 → 캐릭터 반응 (하나씩)
function triggerCharResponse() {
  const data = actions[pendingAction];
  pendingAction = null;
  buttonSide.style.display = 'none'; // 반응 중 버튼 숨김

  if (data.sequence) {
    // 2단계: 사탕물기 → 살짝웃음 (tap으로 순서대로)
    const [step1, step2] = data.sequence;
    showCharBubble(step1.text, step1.expression);
    pendingNext = () => {
      const text2 = step2.texts
        ? step2.texts[Math.floor(Math.random() * step2.texts.length)]
        : step2.text;
      showCharBubble(text2, step2.expression);
      pendingNext = () => {
        clearDialogue();
        enableButtons();
      };
    };
  } else {
    // 단일 랜덤 반응 하나만
    const response = data.responses[Math.floor(Math.random() * data.responses.length)];
    showCharBubble(response.text, response.expression);
    pendingNext = () => {
      clearDialogue();
      enableButtons();
    };
  }
}

// ===== 이벤트 =====

tapArrow.addEventListener('click', () => {
  if (pendingNext) {
    const next = pendingNext;
    pendingNext = null;
    next();
  }
});

startBtn.addEventListener('click', () => {
  const val = nicknameInput.value.trim();
  if (!val) {
    nicknameInput.style.borderColor = '#e05555';
    nicknameInput.placeholder = '이름을 입력해주세요!';
    setTimeout(() => {
      nicknameInput.style.borderColor = '';
      nicknameInput.placeholder = '이름 입력';
    }, 1200);
    nicknameInput.focus();
    return;
  }
  nickname = val;
  nicknameScreen.classList.remove('active');
  gameScreen.classList.add('active');
  disableButtons();
  introStep = 0;
  advanceIntro();
});

nicknameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') startBtn.click();
});

commentSubmit.addEventListener('click', () => {
  const text = commentInput.value.trim();
  if (!text) return;
  commentArea.classList.add('hidden');
  commentInput.value = '';
  triggerCharResponse();
});

commentInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    commentSubmit.click();
  }
});

choiceBtns.forEach(btn => {
  btn.addEventListener('click', () => handleChoice(btn.dataset.action));
});

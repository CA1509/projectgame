// =====================
// CONFIG (bộ câu hỏi lớn)
// =====================
const CONFIG = {
    MAX_QUESTIONS: 8, // sẽ chọn ngẫu nhiên X câu từ pool bên dưới
    MAX_WRONG: 5,
    questions: [
        { id: 'q1', text: 'HTML là viết tắt của…', choices: ['Hyperlinks and Text Markup Language', 'Home Tool Markup Language', 'Hyper Text Markup Language', 'Hyper Transfer Markup Language'], correctIndex: 2 },
        { id: 'q2', text: 'Thẻ nào dùng để chèn JavaScript?', choices: ['<javascript>', '<script>', '<js>', '<code>'], correctIndex: 1 },
        { id: 'q3', text: 'CSS thuộc loại ngôn ngữ gì?', choices: ['Ngôn ngữ lập trình', 'Ngôn ngữ kịch bản', 'Ngôn ngữ định kiểu', 'Ngôn ngữ máy'], correctIndex: 2 },
        { id: 'q4', text: 'Trong CSS, thuộc tính nào đổi màu chữ?', choices: ['font-style', 'text-color', 'background-color', 'color'], correctIndex: 3 },
        { id: 'q5', text: 'Phương thức HTTP thường dùng để lấy dữ liệu?', choices: ['POST', 'PUT', 'GET', 'PATCH'], correctIndex: 2 },
        { id: 'q6', text: 'Trong JS, kiểu dữ liệu của [1,2,3] là?', choices: ['Object', 'Array', 'Map', 'Set'], correctIndex: 1 },
        { id: 'q7', text: 'JSON hợp lệ là…', choices: ['{a:1}', '{"a":1}', '{a=1}', '(a:1)'], correctIndex: 1 },
        { id: 'q8', text: 'const x = 1; x = 2; sẽ…', choices: ['OK', 'Cảnh báo', 'Lỗi', 'Tùy trình duyệt'], correctIndex: 2 },
        { id: 'q9', text: 'DOM là viết tắt của…', choices: ['Document Object Model', 'Data Object Mapping', 'Document Oriented Memory', 'Dynamic Object Manager'], correctIndex: 0 },
        { id: 'q10', text: 'Flexbox thuộc…', choices: ['CSS', 'HTML', 'JS', 'HTTP'], correctIndex: 0 },
        { id: 'q11', text: 'Thuộc tính CSS nào căn giữa theo trục chính trong flex?', choices: ['align-items', 'justify-content', 'place-items', 'gap'], correctIndex: 1 },
        { id: 'q12', text: 'Phương thức mảng JS trả về mảng mới đã lọc?', choices: ['map', 'forEach', 'filter', 'reduce'], correctIndex: 2 },
        { id: 'q13', text: 'LocalStorage lưu được kiểu dữ liệu gốc?', choices: ['Object', 'Number', 'String', 'Boolean'], correctIndex: 2 },
        { id: 'q14', text: 'Thuộc tính CSS tạo bo góc?', choices: ['border', 'border-style', 'border-radius', 'outline'], correctIndex: 2 },
        { id: 'q15', text: 'JS strict mode kích hoạt bằng…', choices: ['"use strict"', '<script strict>', 'import strict from "js"', 'new Strict()'], correctIndex: 0 },
        { id: 'q16', text: 'Selector chọn phần tử có id="app"?', choices: ['.app', '#app', 'app', '*[app]'], correctIndex: 1 },
        { id: 'q17', text: 'Promise.resolve(5).then(x=>x*2) trả…', choices: ['5', '10', 'Promise', 'undefined'], correctIndex: 1 },
        { id: 'q18', text: 'fetch trả về kiểu gì?', choices: ['Array', 'Promise', 'Response ngay lập tức', 'Observable'], correctIndex: 1 },
        { id: 'q19', text: 'display: none khác visibility: hidden ở chỗ…', choices: ['Cả hai ẩn và không chiếm chỗ', 'Cả hai ẩn nhưng vẫn chiếm chỗ', 'none ẩn và không chiếm chỗ, hidden ẩn nhưng vẫn chiếm chỗ', 'Ngược lại'], correctIndex: 2 },
        { id: 'q20', text: 'Sự kiện ngăn bubble dùng…', choices: ['event.stopPropagation()', 'event.preventDefault()', 'return false', 'cancelBubble()'], correctIndex: 0 },
    ]
};

// =====================
// Helpers: chọn ngẫu nhiên X câu (không lặp)
// =====================
function sampleQuestions(pool, n){
    const arr = pool.slice();
    // Fisher-Yates shuffle
    for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const take = Math.min(n, arr.length);
    if (n > arr.length) {
    console.warn(`CONFIG.MAX_QUESTIONS = ${n} lớn hơn số câu trong pool (${arr.length}). Sẽ dùng ${take} câu.`);
    }
    return arr.slice(0, take);
}

// =====================
// STATE
// =====================
let i = 0;            // current question index
let wrong = 0;        // wrong answers count
let gameStatus = 'playing'; // 'playing' | 'won' | 'lost'
let GAME_QUESTIONS = []; // mảng câu hỏi đã chọn
let TOTAL = 0;        // số câu thực sự chơi (có thể < X nếu pool nhỏ)

// Blade movement range (pixels)
const MAX_DROP = 60; // total pixels the blade can drop during wrong<=Y

// =====================
// DOM refs
// =====================
const stageEl = document.getElementById('stage');
const overlayEl = document.getElementById('overlay');
const ovTitle = document.getElementById('ov-title');
const ovDesc = document.getElementById('ov-desc');
const retryBtn = document.getElementById('retryBtn');

const progressEl = document.getElementById('progress');
const wrongEl = document.getElementById('wrong');
const ymaxEl = document.getElementById('ymax');

const qText = document.getElementById('qText');
const answersEl = document.getElementById('answers');

const blade = document.getElementById('blade');
const heartsHost = document.getElementById('hearts');

// =====================
// INIT
// =====================
function init() {
    i = 0;
    wrong = 0;
    gameStatus = 'playing';
    stageEl.classList.remove('lost','win');
    overlayEl.classList.remove('show');
    positionBlade(0);

    // Lấy ngẫu nhiên X câu hỏi từ pool
    GAME_QUESTIONS = sampleQuestions(CONFIG.questions, CONFIG.MAX_QUESTIONS);
    TOTAL = GAME_QUESTIONS.length;

    renderHUD();
    renderQuestion(i);
    makeHearts(22); // pre-create hearts
}

function renderHUD(){
    progressEl.textContent = `${Math.min(i+1, TOTAL)}/${TOTAL}`;
    wrongEl.innerHTML = `<span class="warn">${wrong}</span>/<span id="ymax">${CONFIG.MAX_WRONG}</span>`;
    ymaxEl.textContent = CONFIG.MAX_WRONG;
}

function renderQuestion(index){
    const q = GAME_QUESTIONS[index];
    qText.textContent = q.text;
    answersEl.innerHTML = '';
    q.choices.forEach((choice, idx) => {
        const b = document.createElement('button');
        b.textContent = choice;
        b.addEventListener('click', () => onAnswer(idx, b));
        answersEl.appendChild(b);
    });
    renderHUD();
}

function freezeButtons(ms=600){
    [...answersEl.children].forEach(btn=>btn.disabled=true);
    setTimeout(()=>{ if(gameStatus==='playing'){[...answersEl.children].forEach(btn=>btn.disabled=false);} }, ms);
}

function onAnswer(idx, btn){
    if (gameStatus !== 'playing') return;
    const q = GAME_QUESTIONS[i];
    const correct = idx === q.correctIndex;

    // feedback coloring
    btn.classList.add(correct ? 'correct' : 'wrong');
    freezeButtons();

    if (!correct) {
        wrong++;
        if (wrong <= CONFIG.MAX_WRONG) {
            animateBlade(wrong, CONFIG.MAX_WRONG);
        }
    }

    // Advance after a brief delay for feedback
    setTimeout(() => {
        if (!correct && wrong > CONFIG.MAX_WRONG) {
            return lose();
        }
        i++;
        if (i >= TOTAL) {
            return (wrong <= CONFIG.MAX_WRONG) ? win() : lose();
        }
        renderQuestion(i);
    }, 500);
}

// =====================
// Blade movement
// =====================
function positionBlade(ratio){ // ratio 0..1
    const y = Math.max(0, Math.min(1, ratio)) * MAX_DROP;
    blade.style.transform = `translateY(${y}px)`;
}

function animateBlade(w, Y){
    if (Y === 0) { return; }
    const ratio = Math.min(w / Y, 1);
    positionBlade(ratio);
}

// =====================
// Win / Lose
// =====================
function win() {
    gameStatus = 'won';
    stageEl.classList.add('win');
    ovTitle.textContent = '🎉 Tuyệt vời!';
    ovDesc.textContent = 'Bạn đã chiến thắng!';
    overlayEl.classList.add('show');
}

function lose() {
    gameStatus = 'lost';
    stageEl.style.setProperty('--final-drop', '44px');
    stageEl.classList.add('lost');
    ovTitle.textContent = 'Ôi không 😵';
    ovDesc.textContent = `Bạn đã trả lời sai quá ${CONFIG.MAX_WRONG} câu.`;
    overlayEl.classList.add('show');
}

retryBtn.addEventListener('click', init);

// =====================
// Hearts (win effect)
// =====================
function makeHearts(n=18){
    heartsHost.innerHTML = '';
    for(let k=0;k<n;k++){
    const h = document.createElement('div');
    h.className = 'heart';
    h.textContent = '❤';
    const x = Math.random();
    const delay = Math.random() * 1.2;
    const dur = 1.6 + Math.random()*0.9;
    h.style.left = `${x*100}%`;
    h.style.animationDelay = `${delay}s`;
    h.style.animationDuration = `${dur}s`;
    heartsHost.appendChild(h);
    }
}

// =====================
// Keyboard shortcuts 1-4
// =====================
window.addEventListener('keydown', (e)=>{
    if (gameStatus !== 'playing') return;
    const k = e.key;
    const idx = ['1','2','3','4'].indexOf(k);
    if (idx>=0 && answersEl.children[idx]){
    answersEl.children[idx].click();
    }
});

// Start
window.addEventListener('load', init);
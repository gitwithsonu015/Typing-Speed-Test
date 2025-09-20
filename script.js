const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice makes perfect — keep typing and improving every day.",
  "Typing tests help increase both speed and accuracy.",
  "Small daily improvements lead to big long-term gains.",
  "Consistency beats intensity when learning any skill." 
];

const textDisplay = document.getElementById('text-display');
const input = document.getElementById('input');
const timeEl = document.getElementById('time');
const wpmEl = document.getElementById('wpm');
const accEl = document.getElementById('accuracy');
const errEl = document.getElementById('errors');
const restartBtn = document.getElementById('restart');
const results = document.getElementById('results');
const resWpm = document.getElementById('res-wpm');
const resAcc = document.getElementById('res-accuracy');
const resErr = document.getElementById('res-errors');
const modeSelect = document.getElementById('mode');

let targetText = '';
let chars = [];
let timer = null;
let timeLeft = 60;
let started = false;
let totalTyped = 0;
let correctTyped = 0;
let errors = 0;

function pickText(){
  if(modeSelect.value === 'words'){
    const wordsNeeded = 25;
    let words = [];
    while(words.length < wordsNeeded){
      words = words.concat(SAMPLE_TEXTS[Math.floor(Math.random()*SAMPLE_TEXTS.length)].split(/\s+/));
    }
    targetText = words.slice(0, wordsNeeded).join(' ') + '.';
    timeLeft = 60;
    timeEl.textContent = timeLeft;
  } else {
    targetText = SAMPLE_TEXTS[Math.floor(Math.random()*SAMPLE_TEXTS.length)];
    timeLeft = 60;
    timeEl.textContent = timeLeft;
  }
  renderText();
}

function renderText(){
  chars = targetText.split('');
  textDisplay.innerHTML = '';
  chars.forEach((c, i) =>{
    const span = document.createElement('span');
    span.textContent = c;
    span.className = 'char';
    if(i===0) span.classList.add('current');
    textDisplay.appendChild(span);
  });
}

function startTimer(){
  if(started) return;
  started = true;
  timer = setInterval(()=>{
    timeLeft -= 1;
    timeEl.textContent = timeLeft;

    if(modeSelect.value === 'words'){
      const allSpans = textDisplay.querySelectorAll('.char');
      const finished = Array.from(allSpans).every(s => s.classList.contains('correct') || s.classList.contains('wrong'));
      if(finished) { endTest(); return; }
    }

    if(timeLeft <= 0){ endTest(); }
  }, 1000);
}

function endTest(){
  clearInterval(timer);
  input.disabled = true;
  started = false;
  const wpm = Math.max(0, Math.round((correctTyped/5) / ((60 - timeLeft)/60 || 1)));
  const accuracy = totalTyped ? Math.round((correctTyped/totalTyped)*100) : 0;
  resWpm.textContent = wpm;
  resAcc.textContent = accuracy;
  resErr.textContent = errors;
  results.classList.remove('hidden');
}

function reset(){
  clearInterval(timer);
  started = false;
  totalTyped = 0;
  correctTyped = 0;
  errors = 0;
  input.value = '';
  input.disabled = false;
  results.classList.add('hidden');
  pickText();
}

input.addEventListener('input', ()=>{
  const value = input.value;
  if(!started) startTimer();

  totalTyped = value.length;

  const spans = textDisplay.querySelectorAll('.char');
  spans.forEach((span, i)=>{
    span.classList.remove('current');
    const typedChar = value[i];
    if(typedChar == null){
      span.classList.remove('correct','wrong');
    } else if(typedChar === span.textContent){
      span.classList.add('correct');
      span.classList.remove('wrong');
    } else {
      span.classList.add('wrong');
      span.classList.remove('correct');
    }
  });

  const currentIndex = Math.min(value.length, spans.length - 1);
  if(spans[currentIndex]) spans[currentIndex].classList.add('current');

  const correct = textDisplay.querySelectorAll('.char.correct').length;
  const wrong = textDisplay.querySelectorAll('.char.wrong').length;
  correctTyped = correct;
  errors = wrong;

  const elapsed = (60 - timeLeft) || 1;
  const wpmLive = Math.max(0, Math.round((correctTyped/5) / (elapsed/60)));
  const accuracy = totalTyped ? Math.round((correctTyped/totalTyped)*100) : 100;
  wpmEl.textContent = wpmLive;
  accEl.textContent = accuracy;
  errEl.textContent = errors;

  if(modeSelect.value === 'words'){
    const allSpans = textDisplay.querySelectorAll('.char');
    const finished = Array.from(allSpans).every(s => s.classList.contains('correct') || s.classList.contains('wrong'));
    if(finished){ endTest(); }
  }
});

restartBtn.addEventListener('click', reset);
modeSelect.addEventListener('change', reset);

pickText();

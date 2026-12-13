import { sendFreeTalkTurn } from './api.js';
import { addCorrectionNote, recordSpoken } from './storage.js';
import { speakText, startListening, stopListening } from './voice.js';

export function renderTalk({ root, state, scenarios, activeScenarioId, onSelectScenario, showToast }) {
  let scenario = activeScenarioId ? scenarios.find((s) => s.id === activeScenarioId) : null;
  let history = [];
  let reportMode = false;
  let sending = false;
  let listening = false;
  let showHints = false;

  function startSession(sc) {
    scenario = sc;
    reportMode = false;
    showHints = false;
    history = [{ from: 'ai', text: sc.starter, ko: sc.starterKo }];
    draw();
    speakText(sc.starter, state.lang, state.ttsRate, showToast);
  }

  async function handleUserSend(rawText) {
    const text = rawText.trim();
    if (!text || sending) return;
    sending = true;
    const userMsg = { from: 'user', text, fb: null };
    history.push(userMsg);
    recordSpoken(state);
    draw();

    try {
      const res = await sendFreeTalkTurn({
        lang: state.lang,
        scenario,
        history,
        userText: text,
      });
      userMsg.fb = {
        ok: Boolean(res.ok),
        better: res.better || text,
        alts: Array.isArray(res.alts) ? res.alts : [],
        tip: res.tip || '',
      };
      if (!userMsg.fb.ok || userMsg.fb.better !== text) {
        addCorrectionNote(state, {
          lang: state.lang,
          situation: scenario.title,
          said: text,
          better: userMsg.fb.better,
          alts: userMsg.fb.alts,
          tip: userMsg.fb.tip,
        });
      }
      history.push({ from: 'ai', text: res.reply, ko: res.replyKo || '' });
      sending = false;
      draw();
      speakText(res.reply, state.lang, state.ttsRate, showToast);
    } catch (err) {
      sending = false;
      showToast(err.message || '응답을 받지 못했어요.');
      draw();
    }
  }

  function drawPicker() {
    root.innerHTML = '';
    const card = document.createElement('section');
    card.className = 'card';
    card.innerHTML = `
      <h1>AI 프리토크 상황극</h1>
      <p class="sub">외국어가 막히면 <strong>한국어로 말해도</strong> 바로 바꿔 줍니다. 실수한 문장은 교정노트에 자동 저장돼요.</p>
    `;
    const list = document.createElement('div');
    list.className = 'course-list';
    scenarios.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'course-item';
      btn.innerHTML = `
        <div><strong>${sc.title}</strong><span>${sc.desc}</span></div>
        <span class="badge">시작</span>
      `;
      btn.onclick = () => startSession(sc);
      list.appendChild(btn);
    });
    card.appendChild(list);
    root.appendChild(card);
  }

  function drawReport() {
    root.innerHTML = '';
    const fixes = history.filter((m) => m.from === 'user' && m.fb);
    const card = document.createElement('section');
    card.className = 'card';
    card.innerHTML = `
      <h1>프리토크 결과 리포트</h1>
      <p class="sub">${scenario.title} · 내가 말한 문장 ${fixes.length}개</p>
    `;
    if (fixes.length === 0) {
      card.innerHTML += `<p class="sub">아직 말한 문장이 없어요. 다음엔 한 마디라도 먼저 말해 보세요!</p>`;
    } else {
      fixes.forEach((m) => {
        const box = document.createElement('div');
        box.className = `msg-fb ${m.fb.ok ? 'good' : 'fix'}`;
        box.style.marginBottom = '10px';
        box.innerHTML = `
          <div><strong>내가 한 말:</strong> ${m.text}</div>
          <div><strong>자연스러운 표현:</strong> ${m.fb.better}</div>
          ${m.fb.alts.length ? `<div><strong>다른 말투:</strong> ${m.fb.alts.join(' / ')}</div>` : ''}
          ${m.fb.tip ? `<div class="msg-ko">${m.fb.tip}</div>` : ''}
        `;
        card.appendChild(box);
      });
    }
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'btn btn-primary btn-full';
    backBtn.textContent = '다른 상황극 고르기';
    backBtn.onclick = () => {
      scenario = null;
      reportMode = false;
      onSelectScenario(null);
      drawPicker();
    };
    card.appendChild(backBtn);
    root.appendChild(card);
  }

  function drawChat() {
    root.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'card row between';
    head.innerHTML = `<div><strong>${scenario.title}</strong><div class="sub" style="margin:0;">${scenario.role}</div></div>`;
    const endBtn = document.createElement('button');
    endBtn.type = 'button';
    endBtn.className = 'btn btn-ghost';
    endBtn.textContent = '끝내고 리포트';
    endBtn.onclick = () => {
      stopListening();
      reportMode = true;
      drawReport();
    };
    head.appendChild(endBtn);
    root.appendChild(head);

    const log = document.createElement('div');
    log.className = 'chat-log';
    history.forEach((m) => {
      const bubble = document.createElement('div');
      bubble.className = `msg ${m.from === 'ai' ? 'msg-ai' : 'msg-user'}`;
      bubble.innerHTML = `<div class="${state.lang === 'ja' ? 'jp' : ''}">${m.text}</div>`;
      if (m.from === 'ai') {
        if (m.ko) bubble.innerHTML += `<div class="msg-ko">${m.ko}</div>`;
        const row = document.createElement('div');
        row.className = 'row';
        row.style.marginTop = '8px';
        const hear = document.createElement('button');
        hear.type = 'button';
        hear.className = 'chip';
        hear.textContent = '🔊 듣기';
        hear.onclick = () => speakText(m.text, state.lang, state.ttsRate, showToast);
        const slow = document.createElement('button');
        slow.type = 'button';
        slow.className = 'chip';
        slow.textContent = '🐢 느리게';
        slow.onclick = () => speakText(m.text, state.lang, 0.65, showToast);
        row.append(hear, slow);
        bubble.appendChild(row);
      } else if (m.fb) {
        const fb = document.createElement('div');
        fb.className = `msg-fb ${m.fb.ok ? 'good' : 'fix'}`;
        fb.innerHTML = `
          <strong>${m.fb.ok ? '통했어요!' : '이렇게 말하면 더 자연스러워요'}</strong>
          <div>${m.fb.better}</div>
          ${m.fb.alts.length ? `<div class="msg-ko">다른 표현: ${m.fb.alts.join(' · ')}</div>` : ''}
          ${m.fb.tip ? `<div class="msg-ko">${m.fb.tip}</div>` : ''}
        `;
        bubble.appendChild(fb);
      }
      log.appendChild(bubble);
    });
    root.appendChild(log);

    const helpRow = document.createElement('div');
    helpRow.className = 'row';
    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-soft';
    hintBtn.textContent = showHints ? '힌트 닫기' : '💡 뭐라고 말하지? (힌트)';
    hintBtn.onclick = () => {
      showHints = !showHints;
      drawChat();
    };
    helpRow.appendChild(hintBtn);
    root.appendChild(helpRow);

    if (showHints) {
      const hBox = document.createElement('div');
      hBox.className = 'slot-chips';
      scenario.hints.forEach((h) => {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'chip';
        c.textContent = h;
        c.onclick = () => handleUserSend(h);
        hBox.appendChild(c);
      });
      root.appendChild(hBox);
    }

    const bar = document.createElement('div');
    bar.className = 'talk-input-bar';
    const mic = document.createElement('button');
    mic.type = 'button';
    mic.className = `mic-btn ${listening ? 'listening' : ''}`;
    mic.setAttribute('aria-label', listening ? '마이크 중지' : '마이크로 말하기');
    mic.textContent = listening ? '⏹' : '🎤';

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.placeholder = sending ? '선생님 답변 기다리는 중...' : '말하거나 직접 입력 (한국어도 OK)';
    inp.disabled = sending;

    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'btn btn-primary';
    sendBtn.textContent = sending ? '...' : '보내기';
    sendBtn.disabled = sending;
    sendBtn.onclick = () => handleUserSend(inp.value);
    inp.onkeydown = (e) => { if (e.key === 'Enter') handleUserSend(inp.value); };

    mic.onclick = () => {
      if (listening) {
        stopListening();
        listening = false;
        drawChat();
        return;
      }
      listening = true;
      drawChat();
      const ok = startListening({
        lang: state.lang,
        onResult: (t) => { inp.value = t; },
        onEnd: (finalTxt) => {
          listening = false;
          if (finalTxt) handleUserSend(finalTxt);
          else drawChat();
        },
        onError: (msg) => {
          listening = false;
          showToast(msg);
          drawChat();
        },
      });
      if (!ok) listening = false;
    };

    bar.append(mic, inp, sendBtn);
    root.appendChild(bar);
  }

  function draw() {
    if (!scenario) drawPicker();
    else if (reportMode) drawReport();
    else drawChat();
  }

  if (scenario && history.length === 0) startSession(scenario);
  else draw();
}

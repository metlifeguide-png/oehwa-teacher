import { EN_COURSES, EN_SCENARIOS } from './data-en.js';
import { JA_COURSES, JA_SCENARIOS } from './data-ja.js';
import { loadState, saveState } from './storage.js';
import { renderDrill } from './ui-drill.js';
import { renderNotes } from './ui-notes.js';
import { renderTalk } from './ui-talk.js';
import { renderToday } from './ui-today.js';
import { speakText, stopListening } from './voice.js';

const state = loadState();
let activeTab = 'today';
let activeCourseId = null;
let activeScenarioId = null;
let toastTimer = null;

const mainEl = document.getElementById('app-main');
const toastEl = document.getElementById('toast');
const dialog = document.getElementById('settings-dialog');
const settingsBtn = document.getElementById('btn-settings');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function getLangData() {
  return state.lang === 'ja'
    ? { courses: JA_COURSES, scenarios: JA_SCENARIOS }
    : { courses: EN_COURSES, scenarios: EN_SCENARIOS };
}

function updateHeader() {
  document.getElementById('lang-ja').classList.toggle('active', state.lang === 'ja');
  document.getElementById('lang-en').classList.toggle('active', state.lang === 'en');
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === activeTab);
  });
}

function render() {
  stopListening();
  updateHeader();
  window.scrollTo(0, 0);
  const { courses, scenarios } = getLangData();

  if (activeTab === 'today') {
    renderToday({
      root: mainEl,
      state,
      courses,
      scenarios,
      onGoTab: (tab) => { activeTab = tab; render(); },
      onStartCourse: (id) => { activeCourseId = id; activeTab = 'drill'; render(); },
      onStartScenario: (id) => { activeScenarioId = id; activeTab = 'talk'; render(); },
    });
  } else if (activeTab === 'drill') {
    renderDrill({
      root: mainEl,
      state,
      courses,
      activeCourseId,
      onSelectCourse: (id) => { activeCourseId = id; render(); },
      showToast,
      onRefresh: render,
    });
  } else if (activeTab === 'talk') {
    renderTalk({
      root: mainEl,
      state,
      scenarios,
      activeScenarioId,
      onSelectScenario: (id) => { activeScenarioId = id; },
      showToast,
    });
  } else {
    renderNotes({ root: mainEl, state, showToast });
  }
}

document.getElementById('lang-ja').onclick = () => {
  state.lang = 'ja';
  activeCourseId = null;
  activeScenarioId = null;
  saveState(state);
  render();
};
document.getElementById('lang-en').onclick = () => {
  state.lang = 'en';
  activeCourseId = null;
  activeScenarioId = null;
  saveState(state);
  render();
};

document.querySelectorAll('.nav-btn').forEach((b) => {
  b.onclick = () => {
    activeTab = b.dataset.tab;
    if (activeTab !== 'talk') activeScenarioId = null;
    render();
  };
});

settingsBtn.onclick = () => {
  document.getElementById('sel-tts-rate').value = String(state.ttsRate || 0.8);
  document.getElementById('sel-hint-mode').value = state.hintMode || 'auto';
  dialog.showModal();
};
document.getElementById('btn-close-settings').onclick = () => dialog.close();
dialog.onclick = (e) => { if (e.target === dialog) dialog.close(); };
dialog.onclose = () => settingsBtn.focus();

document.getElementById('btn-test-voice').onclick = () => {
  const sample = state.lang === 'ja' ? 'こんにちは、いっしょに練習しましょう。' : 'Hi! Let us practice speaking together.';
  speakText(sample, state.lang, Number(document.getElementById('sel-tts-rate').value), showToast);
};
document.getElementById('btn-save-settings').onclick = () => {
  state.ttsRate = Number(document.getElementById('sel-tts-rate').value) || 0.8;
  state.hintMode = document.getElementById('sel-hint-mode').value;
  saveState(state);
  dialog.close();
  updateHeader();
  showToast('설정을 저장했어요.');
};

render();

const sourceText = document.querySelector('#sourceText');
const resultText = document.querySelector('#resultText');
const sourceLang = document.querySelector('#sourceLang');
const targetLang = document.querySelector('#targetLang');
const translateBtn = document.querySelector('#translateBtn');
const copyBtn = document.querySelector('#copyBtn');
const charCount = document.querySelector('#charCount');
const resultMeta = document.querySelector('#resultMeta');
const errorMessage = document.querySelector('#errorMessage');
const copyFeedback = document.querySelector('#copyFeedback');
let lastTranslation = '';

function refreshCount() {
  charCount.textContent = sourceText.value.length.toLocaleString('tr-TR') + ' / 5.000';
}

function decodeEntities(value) {
  const decoder = document.createElement('textarea');
  decoder.innerHTML = value;
  return decoder.value;
}

function setTranslation(value) {
  lastTranslation = value;
  resultText.textContent = value || 'Çevirin burada görünecek';
  resultText.classList.toggle('placeholder', !value);
  copyBtn.disabled = !value;
  resultMeta.textContent = value ? value.length.toLocaleString('tr-TR') + ' karakter' : '—';
}

const languageCodes = {
  'Türkçe': 'tr', 'İngilizce': 'en', 'İspanyolca': 'es', 'Fransızca': 'fr',
  'Almanca': 'de', 'İtalyanca': 'it', 'Japonca': 'ja', 'Korece': 'ko',
  'Arapça': 'ar', 'Rusça': 'ru', 'Portekizce': 'pt', 'Çince (Basitleştirilmiş)': 'zh-CN',
  'Felemenkçe': 'nl', 'Lehçe': 'pl', 'Yunanca': 'el', 'Hintçe': 'hi',
  'Urduca': 'ur', 'Tayca': 'th', 'Vietnamca': 'vi', 'Endonezce': 'id',
  'Malayca': 'ms', 'İbranice': 'he', 'Ukraynaca': 'uk', 'İsveççe': 'sv',
  'Norveççe': 'no', 'Danca': 'da', 'Bengalce': 'bn', 'Fince': 'fi',
  'Çekçe': 'cs', 'Macarca': 'hu', 'Romence': 'ro', 'Slovakça': 'sk'
};

async function translate() {
  const text = sourceText.value.trim();
  errorMessage.textContent = '';
  copyFeedback.textContent = '';
  if (!text) {
    errorMessage.textContent = 'Önce çevirmek istediğin metni yaz.';
    sourceText.focus();
    return;
  }
  if (sourceLang.value !== 'Otomatik algıla' && sourceLang.value === targetLang.value) {
    errorMessage.textContent = 'Kaynak ve hedef dil farklı olmalı.';
    return;
  }
  translateBtn.disabled = true;
  translateBtn.querySelector('span').textContent = 'Çevriliyor…';
  translateBtn.querySelector('svg').style.display = 'none';
  resultText.textContent = 'Metnin çevriliyor…';
  resultText.classList.add('placeholder');
  try {
    const params = new URLSearchParams({
      q: text,
      langpair: (sourceLang.value === 'Otomatik algıla' ? 'autodetect' : languageCodes[sourceLang.value]) + '|' + languageCodes[targetLang.value]
    });
    const response = await fetch('https://api.mymemory.translated.net/get?' + params.toString());
    if (!response.ok) throw new Error('Translation service unavailable');
    const data = await response.json();
    if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
      throw new Error(data.responseDetails || 'Translation unavailable');
    }
    setTranslation(decodeEntities(data.responseData.translatedText).trim());
  } catch (error) {
    setTranslation('');
    errorMessage.textContent = 'Çeviri servisine şu an ulaşılamıyor. Lütfen tekrar dene.';
    console.error('Translation request failed:', error);
  } finally {
    translateBtn.disabled = false;
    translateBtn.querySelector('span').textContent = 'Çevir';
    translateBtn.querySelector('svg').style.display = '';
  }
}

sourceText.addEventListener('input', () => {
  refreshCount();
  errorMessage.textContent = '';
});
translateBtn.addEventListener('click', translate);
document.querySelector('#clearBtn').addEventListener('click', () => {
  sourceText.value = '';
  refreshCount();
  setTranslation('');
  errorMessage.textContent = '';
  copyFeedback.textContent = '';
  sourceText.focus();
});
document.querySelector('#swapBtn').addEventListener('click', () => {
  if (sourceLang.value === 'Otomatik algıla') {
    sourceLang.value = targetLang.value;
    targetLang.value = 'İngilizce';
    if (sourceLang.value === 'İngilizce') targetLang.value = 'Türkçe';
  } else {
    const previous = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = previous;
  }
  if (lastTranslation) {
    sourceText.value = lastTranslation;
    refreshCount();
    setTranslation('');
  }
  errorMessage.textContent = '';
});
copyBtn.addEventListener('click', async () => {
  if (!lastTranslation) return;
  try {
    await navigator.clipboard.writeText(lastTranslation);
    copyFeedback.textContent = 'Kopyalandı';
    setTimeout(() => { copyFeedback.textContent = ''; }, 1800);
  } catch {
    copyFeedback.textContent = 'Kopyalanamadı';
  }
});
sourceText.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') translate();
});
refreshCount();
window.websim?.screenshotReady?.();
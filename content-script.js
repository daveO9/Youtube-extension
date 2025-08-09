// Remove or comment out this line:
// const observer = new MutationObserver((mutations) => { });

let scanActive = false;
let observer = null;

function normalizeFancyLetters(text) {
  const charMap = {
    // Enclosed, circled, fullwidth, bold, etc. (A-Z, a-z, 0-9)
    '🅐':'a','🅑':'b','🅒':'c','🅓':'d','🅔':'e','🅕':'f','🅖':'g','🅗':'h','🅘':'i','🅙':'j',
    '🅚':'k','🅛':'l','🅜':'m','🅝':'n','🅞':'o','🅟':'p','🅠':'q','🅡':'r','🅢':'s','🅣':'t',
    '🅤':'u','🅥':'v','🅦':'w','🅧':'x','🅨':'y','🅩':'z',
    '🅰':'a','🅱':'b','🅲':'c','🅳':'d','🅴':'e','🅵':'f','🅶':'g','🅷':'h','🅸':'i','🅹':'j',
    '🅺':'k','🅻':'l','🅼':'m','🅽':'n','🅾':'o','🅿':'p','🆀':'q','🆁':'r','🆂':'s','🆃':'t',
    '🆄':'u','🆅':'v','🆆':'w','🆇':'x','🆈':'y','🆉':'z',
    'Ⓐ':'a','Ⓑ':'b','Ⓒ':'c','Ⓓ':'d','Ⓔ':'e','Ⓕ':'f','Ⓖ':'g','Ⓗ':'h','Ⓘ':'i','Ⓙ':'j',
    'Ⓚ':'k','Ⓛ':'l','Ⓜ':'m','Ⓝ':'n','Ⓞ':'o','Ⓟ':'p','Ⓠ':'q','Ⓡ':'r','Ⓢ':'s','Ⓣ':'t',
    'Ⓤ':'u','Ⓥ':'v','Ⓦ':'w','Ⓧ':'x','Ⓨ':'y','Ⓩ':'z',
    'ⓐ':'a','ⓑ':'b','ⓒ':'c','ⓓ':'d','ⓔ':'e','ⓕ':'f','ⓖ':'g','ⓗ':'h','ⓘ':'i','ⓙ':'j',
    'ⓚ':'k','ⓛ':'l','ⓜ':'m','ⓝ':'n','ⓞ':'o','ⓟ':'p','ⓠ':'q','ⓡ':'r','ⓢ':'s','ⓣ':'t',
    'ⓤ':'u','ⓥ':'v','ⓦ':'w','ⓧ':'x','ⓨ':'y','ⓩ':'z',
    'ａ':'a','ｂ':'b','ｃ':'c','ｄ':'d','ｅ':'e','ｆ':'f','ｇ':'g','ｈ':'h','ｉ':'i','ｊ':'j',
    'ｋ':'k','ｌ':'l','ｍ':'m','ｎ':'n','ｏ':'o','ｐ':'p','ｑ':'q','ｒ':'r','ｓ':'s','ｔ':'t',
    'ｕ':'u','ｖ':'v','ｗ':'w','ｘ':'x','ｙ':'y','ｚ':'z',
    'Ａ':'a','Ｂ':'b','Ｃ':'c','Ｄ':'d','Ｅ':'e','Ｆ':'f','Ｇ':'g','Ｈ':'h','Ｉ':'i','Ｊ':'j',
    'Ｋ':'k','Ｌ':'l','Ｍ':'m','Ｎ':'n','Ｏ':'o','Ｐ':'p','Ｑ':'q','Ｒ':'r','Ｓ':'s','Ｔ':'t',
    'Ｕ':'u','Ｖ':'v','Ｗ':'w','Ｘ':'x','Ｙ':'y','Ｚ':'z',
    'ᗩ':'a','ᗷ':'b','ᑕ':'c','ᗪ':'d','ᕮ':'e','ᖴ':'f','ᘜ':'g','ᕼ':'h','ᓰ':'i','ᒍ':'j',
    'ᛕ':'k','ᒪ':'l','ᗰ':'m','ᑎ':'n','ᗝ':'o','ᑭ':'p','ᑫ':'q','ᖇ':'r','ᔕ':'s','ᑎ':'n',
    'ᑭ':'p','ᑌ':'u','ᐯ':'v','ᗯ':'w','᙭':'x','ᖻ':'y','ᘔ':'z',
    'ᗴ':'e','ᗷ':'b','ᗩ':'a','ᗯ':'w','ᑎ':'n','ᗝ':'o','ᗰ':'m','ᗪ':'d','ᕼ':'h','ᖇ':'r',
    'ᗩ':'a','ᗷ':'b','ᑕ':'c','ᗪ':'d','ᕮ':'e','ᖴ':'f','ᘜ':'g','ᕼ':'h','ᓰ':'i','ᒍ':'j',
    'ᛕ':'k','ᒪ':'l','ᗰ':'m','ᑭ':'p','ᑫ':'q','ᔕ':'s','ᑌ':'u','ᐯ':'v','᙭':'x','ᘔ':'z',
    // Add more as needed for other stylings
  };
  return text.split('').map(c => charMap[c] || c).join('');
}

function normalizeForDetection(text) {
  // Normalize fancy letters, remove diacritics, non-letters, and spaces, then lowercase
  return normalizeFancyLetters(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]/gi, '')      // Remove non-alphanumeric
    .toLowerCase();
}

function detectGambling(text) {
  const gamblingKeywords = [
    'deposit', 'bonus', 'alternatif', 'slot', 'casino', 'judi', 'bet', 'freespin', 'chipgratis',
    'withdraw', 'maxwin', 'jackpot', 'spingratis', 'agen', 'promo', 'menang', 'bocoran',
    'togel', 'sportsbook', 'parlay', 'bermain', 'menjamin', 'rezeki', 'hoki', 'depo',
    'member', 'gacor', 'jepe', 'ambyargacor', 'pulauwin', 'jp', 'bandar', 'modal'
  ];

  const timestampRegex = /^\s*\d{1,2}:\d{2}\s*$/;
  if (timestampRegex.test(text.trim())) {
    return false;
  }

  // More precise Unicode detection
  const fancyUnicodeRegex = /[\u2460-\u24FF\u24B6-\u24E9\uFF10-\uFF5A\uFF21-\uFF3A\uFF41-\uFF5A\u{1D400}-\u{1D7FF}꧁꧂҉]/u;
  const combiningMarksRegex = /[\u0336-\u0338\u034F\u035C-\u0362\u0483-\u0489\u20D0-\u20FF\uFE20-\uFE2F]/;

  // Normalize for keyword detection
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();

  // 1. If contains fancy unicode or combining marks
  if (fancyUnicodeRegex.test(text) || combiningMarksRegex.test(text)) {
    return true;
  }
  // 2. If contains gambling keywords
  if (gamblingKeywords.some(keyword => normalized.includes(keyword))) {
    return true;
  }
  // 3. If contains mix of stylized unicode letters and numbers without spaces (e.g. ᗯETOᑎ88)
  // Normalize fancy letters first
  const normalizedFancy = normalizeFancyLetters(text);
  // Check for pattern: letters+numbers, no spaces
  if (
    /[a-z]{2,}\d{2,}/i.test(normalizedFancy.replace(/\s/g, '')) // e.g. weton88, slot123
    && !/\s/.test(normalizedFancy) // no spaces
  ) {
    return true;
  }
  return false;
}

function getAllComments() {
  // Adjust selector if needed for YouTube comments
  return document.querySelectorAll('#content-text');
}

function scanAndHighlight() {
  const comments = Array.from(getAllComments());
  const suspicious = [];
  const normal = [];
  comments.forEach(c => {
    const text = c.innerText;
    if (detectGambling(text)) {
      suspicious.push(text);
      c.style.backgroundColor = getComputedStyle(document.body).getPropertyValue('--censored-bg').trim() || '#ffebee';
      c.style.borderRadius = '16px';
      c.style.fontWeight = 'bold';
    } else {
      normal.push(text);
      c.style.backgroundColor = '';
      c.style.borderRadius = '';
      c.style.fontWeight = '';
    }
  });

  // Live update: send current detected comments to popup
  chrome.runtime.sendMessage({ action: "scanProgress", suspicious, normal });

  // If no new comments for 1 second, finish scan
  clearTimeout(scanTimeout);
  scanTimeout = setTimeout(() => {
    scanActive = false;
    if (observer) observer.disconnect(); // <-- Add this to stop observing after scan
    chrome.runtime.sendMessage({ action: "scanFinished", suspicious, normal }); // <-- Use "scanFinished" for consistency
  }, 1000);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "startScan") {
    scanActive = true;
    scanAndHighlight();
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => {
      if (scanActive) scanAndHighlight();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  if (request.action === "cancelScan") {
    scanActive = false;
    if (observer) observer.disconnect();
    clearTimeout(scanTimeout);

    // Uncensor all comments: remove highlight and styling
    const comments = Array.from(getAllComments());
    comments.forEach(c => {
      c.style.backgroundColor = '';
      c.style.borderRadius = '';
      c.style.fontWeight = '';
    });
  }
  if (request.action === "scanProgress" || request.action === "scanFinished") {
    results.innerHTML = '';
    request.suspicious.forEach((comment) => {
      const div = document.createElement('div');
      div.className = 'comment-bubble detected-comment';
      div.textContent = comment;
      results.appendChild(div);
    });
    if (request.action === "scanFinished") {
      scanBtn.disabled = false;
      scanBtn.textContent = 'Start Detection';
      scanBtn.classList.remove('loading');
      cancelBtn.style.display = 'none';
      status.textContent = `Done! Found ${request.suspicious.length} suspicious comments`;
    }
  }
});
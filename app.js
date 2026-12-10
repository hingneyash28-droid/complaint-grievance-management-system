const textarea = document.getElementById('newsText');
const charCount = document.getElementById('charCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const emptyState = document.getElementById('emptyState');
const resultContent = document.getElementById('resultContent');
let analyses = 0;

textarea.addEventListener('input', () => {
  charCount.textContent = `${textarea.value.length.toLocaleString()} / 12,000 characters`;
});
document.getElementById('clearBtn').addEventListener('click', () => {
  textarea.value = ''; textarea.dispatchEvent(new Event('input')); textarea.focus();
});
document.querySelectorAll('.sample-btn').forEach(btn => btn.addEventListener('click', () => {
  textarea.value = btn.dataset.sample; textarea.dispatchEvent(new Event('input'));
}));
async function runAnalysis() {
  const text = textarea.value.trim();
  if (text.length < 20) { alert('Please enter at least 20 characters to analyze.'); return; }
  analyzeBtn.disabled = true;
  analyzeBtn.querySelector('span:first-child').textContent = 'Analyzing content…';
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({text})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Analysis failed.');
    showResult(data);
    analyses += 1;
    document.getElementById('totalAnalyses').textContent = analyses;
  } catch (err) { alert(err.message); }
  finally {
    analyzeBtn.disabled = false;
    analyzeBtn.querySelector('span:first-child').textContent = 'Run content analysis';
  }
}
function showResult(data) {
  emptyState.classList.add('hidden'); resultContent.classList.remove('hidden');
  const label = document.getElementById('resultLabel');
  label.textContent = data.label;
  label.className = 'result-label ' + (data.risk_score >= 68 ? 'high' : data.risk_score < 43 ? 'low' : '');
  document.getElementById('riskScore').textContent = data.risk_score + '%';
  document.getElementById('scoreFill').style.width = data.risk_score + '%';
  document.getElementById('resultTime').textContent = data.analyzed_at;
  document.getElementById('disclaimerText').textContent = data.disclaimer;
  const list = document.getElementById('reasonList'); list.innerHTML = '';
  data.reasons.forEach(reason => { const li = document.createElement('li'); li.textContent = reason; list.appendChild(li); });
  resultContent.scrollIntoView({behavior:'smooth',block:'nearest'});
}
analyzeBtn.addEventListener('click', runAnalysis);
fetch('/api/status').then(r=>r.json()).then(s=>{
  document.getElementById('engineMode').textContent = s.model_loaded ? 'ML model active' : 'Demo mode';
}).catch(()=>{});

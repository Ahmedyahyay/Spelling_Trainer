/*
main.js
Modern frontend logic for Spelling Trainer.
Provides: article-based spelling practice with parts and real-time correction, custom text practice,
and typing speed measurement (WPM and accuracy).
*/

(function(){
    // Safe DOM getters
    const $ = id => document.getElementById(id);

    // --- sample articles ---
    const sampleArticles = [
        {
            title: 'The Little Fox',
            content: 'A little fox lived near a whispering brook. Each morning it greeted the dawn with curiosity. It leaped over mossy stones and chased shadows, learning the forest by heart.'
        },
        {
            title: 'On Speed',
            content: 'Typing speed improves with steady practice. Accuracy matters more than raw velocity at first; correct habits lead to faster and more reliable results.'
        }
    ];

    // Elements (may be absent if template not loaded yet)
    const articleList = $('articleList');
    const practiceTitle = $('practiceTitle');
    const practiceSubtitle = $('practiceSubtitle');
    const targetText = $('targetText');
    const practiceInput = $('practiceInput');
    const corrections = $('corrections');
    const prevPartBtn = $('prevPartBtn');
    const nextPartBtn = $('nextPartBtn');

    const customText = $('customText');
    const startCustomBtn = $('startCustomBtn');
    const clearCustomBtn = $('clearCustomBtn');
    const customTargetText = $('customTargetText');
    const customPracticeInput = $('customPracticeInput');
    const customCorrections = $('customCorrections');

    const passageSelect = $('passageSelect');
    const typingTarget = $('typingTarget');
    const typingInput = $('typingInput');
    const timeDisplay = $('timeDisplay');
    const wpmDisplay = $('wpmDisplay');
    const accDisplay = $('accDisplay');
    const resetTypingBtn = $('resetTypingBtn');

    // State
    let currentArticleIndex = null;
    let currentParts = [];
    let currentPartIndex = 0;

    // Typing test state
    const passages = {
        sample1: 'Once upon a time there was a short story about a young traveler who learned to move with care and curiosity.',
        sample2: 'Speed is a byproduct of precision. Work slowly and accurately, and speed will follow naturally over time.'
    };
    let typingStart = null;
    let typingTimer = null;

    // Helpers
    function normalizeWord(w) {
        return w.toLowerCase().replace(/[^a-z0-9']/g, '');
    }

    function splitIntoChunks(text, wordsPerChunk = 10) {
        const words = text.trim().split(/\s+/).filter(Boolean);
        const chunks = [];
        for (let i = 0; i < words.length; i += wordsPerChunk) {
            chunks.push(words.slice(i, i + wordsPerChunk).join(' '));
        }
        return chunks;
    }

    function escapeHtml(s){
        return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    // Render article list
    function renderArticleList(){
        if (!articleList) return;
        articleList.innerHTML = '';
        sampleArticles.forEach((a, idx) => {
            const btn = document.createElement('button');
            btn.className = 'text-left px-3 py-2 rounded-md hover:bg-slate-100 text-sm text-slate-700';
            btn.textContent = a.title;
            btn.dataset.index = idx;
            btn.addEventListener('click', () => startArticle(idx));
            articleList.appendChild(btn);
        });
    }

    function startArticle(idx){
        currentArticleIndex = idx;
        const art = sampleArticles[idx];
        if (practiceTitle) practiceTitle.textContent = art.title;
        currentParts = splitIntoChunks(art.content, 10);
        currentPartIndex = 0;
        showPart();
    }

    function renderTarget(container, text){
        if (!container) return;
        const words = (text||'').trim().split(/\s+/).filter(Boolean);
        container.innerHTML = words.map(w => `<span class="word inline-block mr-1">${escapeHtml(w)}</span>`).join(' ');
    }

    function showPart(){
        const part = currentParts[currentPartIndex] || '';
        if (practiceSubtitle) practiceSubtitle.textContent = `Part ${currentPartIndex + 1} of ${currentParts.length}`;
        renderTarget(targetText, part);
        if (practiceInput) { practiceInput.value = ''; practiceInput.focus(); }
        if (corrections) corrections.textContent = '';
    }

    function updatePracticeHighlight(inputEl, containerEl, correctionsEl){
        if (!containerEl) return;
        const typed = inputEl ? inputEl.value.trim() : '';
        const typedWords = typed.length ? typed.split(/\s+/) : [];
        const target = containerEl.textContent.trim();
        const targetWords = target.length ? target.split(/\s+/) : [];

        const spans = Array.from(containerEl.querySelectorAll('.word'));
        spans.forEach((sp, i) => {
            sp.classList.remove('correct-word','incorrect-word','current-word');
            const t = targetWords[i] || '';
            const tw = normalizeWord(t);
            const uw = typedWords[i] ? normalizeWord(typedWords[i]) : '';
            if (typedWords.length > i) {
                if (uw === tw) sp.classList.add('correct-word');
                else sp.classList.add('incorrect-word');
            }
            if (i === typedWords.length - 1) sp.classList.add('current-word');
        });

        // corrections
        const wrongs = [];
        targetWords.forEach((t, i) => {
            const tw = normalizeWord(t);
            const uw = typedWords[i] ? normalizeWord(typedWords[i]) : '';
            if (uw && uw !== tw) wrongs.push({index: i+1, expected: t, got: typedWords[i]});
        });
        if (correctionsEl) correctionsEl.innerHTML = wrongs.length ? wrongs.slice(0,5).map(w => `#${w.index}: <strong>${escapeHtml(w.expected)}</strong> (you: ${escapeHtml(w.got)})`).join('<br>') : '';
    }

    // Prev/Next handlers
    if (prevPartBtn) prevPartBtn.addEventListener('click', () => { if (currentPartIndex>0) currentPartIndex--; showPart(); });
    if (nextPartBtn) nextPartBtn.addEventListener('click', () => { if (currentPartIndex < currentParts.length-1) currentPartIndex++; showPart(); });
    if (practiceInput) practiceInput.addEventListener('input', () => updatePracticeHighlight(practiceInput, targetText, corrections));

    // --- custom text ---
    if (startCustomBtn) startCustomBtn.addEventListener('click', () => {
        const txt = customText ? customText.value.trim() : '';
        if (!txt) return alert('Please provide custom text to practice.');
        currentParts = splitIntoChunks(txt, 10);
        currentPartIndex = 0;
        renderTarget(customTargetText, currentParts[0]);
        if (customPracticeInput) { customPracticeInput.value = ''; customPracticeInput.focus(); }
    });
    if (clearCustomBtn) clearCustomBtn.addEventListener('click', () => { if (customText) customText.value=''; if (customTargetText) customTargetText.innerHTML=''; if (customPracticeInput) customPracticeInput.value=''; if (customCorrections) customCorrections.textContent=''; });
    if (customPracticeInput) customPracticeInput.addEventListener('input', () => updatePracticeHighlight(customPracticeInput, customTargetText, customCorrections));

    // --- typing speed ---
    function loadPassage(key){
        if (!typingTarget) return;
        const txt = passages[key] || '';
        typingTarget.textContent = txt;
        if (typingInput) typingInput.value = '';
        stopTypingTimer();
        typingStart = null;
        updateTypingStats(0,0,100);
    }

    function startTypingTimer(){
        if (typingTimer) return;
        typingStart = Date.now();
        typingTimer = setInterval(() => computeTypingStats(), 200);
    }
    function stopTypingTimer(){ if (typingTimer) { clearInterval(typingTimer); typingTimer = null; } }

    function computeTypingStats(){
        if (!typingInput || !typingTarget) return;
        const typed = typingInput.value;
        const target = typingTarget.textContent;
        const elapsed = typingStart ? (Date.now() - typingStart)/1000 : 0;
        let correctChars = 0;
        for (let i=0;i<typed.length;i++) if (i<target.length && typed[i]===target[i]) correctChars++;
        const typedChars = typed.length || 0;
        const accuracy = typedChars ? Math.round((correctChars/typedChars)*100) : 100;
        const minutes = Math.max(elapsed/60, 1/6000);
        const wpm = Math.round((correctChars/5)/minutes);
        updateTypingStats(elapsed.toFixed(1), wpm, accuracy);
        if (typedChars >= target.length) stopTypingTimer();
    }

    function updateTypingStats(timeS, wpm, acc){ if (timeDisplay) timeDisplay.textContent=`${timeS}s`; if (wpmDisplay) wpmDisplay.textContent = wpm; if (accDisplay) accDisplay.textContent = `${acc}%`; }

    if (typingInput) typingInput.addEventListener('input', () => { if (!typingStart && typingInput.value.length>0) startTypingTimer(); if (typingStart) computeTypingStats(); });
    if (passageSelect) passageSelect.addEventListener('change', (e) => loadPassage(e.target.value));
    if (resetTypingBtn) resetTypingBtn.addEventListener('click', () => loadPassage(passageSelect ? passageSelect.value : 'sample1'));

    // Initialize
    document.addEventListener('DOMContentLoaded', () => { renderArticleList(); if (passageSelect) loadPassage(passageSelect.value || 'sample1'); });

})();

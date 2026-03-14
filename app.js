// --- DOM Elements ---
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const uploadSection = document.getElementById('upload-section');
const previewSection = document.getElementById('preview-section');
const previewImage = document.getElementById('preview-image');
const changePhotoBtn = document.getElementById('change-photo-btn');
const ratingSlider = document.getElementById('rating-slider');
const ratingValue = document.getElementById('rating-value');
const submitRatingBtn = document.getElementById('submit-rating-btn');
const resultsSection = document.getElementById('results-section');
const resultImage = document.getElementById('result-image');
const finalScore = document.getElementById('final-score');
const scoreCircle = document.getElementById('score-circle');
const scoreMessage = document.getElementById('score-message');
const tipsList = document.getElementById('tips-list');
const saveBtn = document.getElementById('save-btn');
const newRatingBtn = document.getElementById('new-rating-btn');
const historySection = document.getElementById('history-section');
const historyEmpty = document.getElementById('history-empty');
const historyList = document.getElementById('history-list');
const progressChart = document.getElementById('progress-chart');
const chartCanvas = document.getElementById('chart-canvas');

let currentImageData = null;

// --- Rating Messages ---
const ratingMessages = {
    1: "Everyone starts somewhere. The fact that you're here means you're ready to grow!",
    2: "You've got untapped potential. Small consistent changes add up fast.",
    3: "You're building a foundation. Focus on the basics and you'll see results.",
    4: "You're on your way up. Keep pushing - momentum is building.",
    5: "Solid middle ground. You're average and that's a great starting point for greatness.",
    6: "Above average! You're doing things right. Time to fine-tune.",
    7: "Looking good! You're in the top tier. Small tweaks will make a big difference.",
    8: "Impressive! You clearly put effort into your appearance. Keep it up.",
    9: "Outstanding! You're turning heads. Maintain what you're doing.",
    10: "Maxed out! You've reached peak form. Now help others on their journey."
};

// --- Improvement Tips by Rating Range ---
const tipsByRange = {
    low: [ // 1-3
        "Start a consistent skincare routine - cleanser, moisturizer, and sunscreen daily",
        "Drink at least 8 glasses of water per day for better skin",
        "Get 7-9 hours of quality sleep every night",
        "Find a hairstyle that complements your face shape",
        "Wear clothes that fit properly - not too tight, not too loose",
        "Start a basic exercise routine - even 20 minutes of walking daily helps",
        "Stand up straight - good posture instantly improves your look",
        "Keep your nails clean and trimmed",
        "Practice smiling naturally in the mirror",
        "Invest in basic grooming: clean haircut, trimmed eyebrows"
    ],
    mid: [ // 4-6
        "Upgrade your skincare with a targeted serum (vitamin C or retinol)",
        "Experiment with a signature scent / cologne",
        "Build a capsule wardrobe with quality basics that mix and match",
        "Hit the gym consistently - aim for 3-4 sessions per week",
        "Improve your diet: more protein, vegetables, and healthy fats",
        "Get a professional haircut every 4-6 weeks",
        "Learn your best angles for photos",
        "Accessorize thoughtfully: a good watch, clean sneakers, or minimal jewelry",
        "Work on your confidence - body language matters as much as looks",
        "Whiten your teeth or improve your dental hygiene routine"
    ],
    high: [ // 7-10
        "Fine-tune your style to create a personal brand",
        "Consider consulting a dermatologist for advanced skincare",
        "Optimize your fitness routine with progressive overload",
        "Master your grooming routine - eyebrows, skin texture, hair styling",
        "Invest in quality pieces over quantity for your wardrobe",
        "Work on your inner confidence and social skills to match your look",
        "Stay consistent - maintenance is key at this level",
        "Document your journey to inspire and motivate others",
        "Explore advanced style: tailoring, color theory, seasonal wardrobes",
        "Focus on health longevity: nutrition, sleep optimization, stress management"
    ]
};

// --- File Handling ---
function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        currentImageData = e.target.result;
        previewImage.src = currentImageData;
        uploadSection.classList.add('hidden');
        previewSection.classList.remove('hidden');
        resultsSection.classList.add('hidden');
        ratingSlider.value = 5;
        ratingValue.textContent = '5';
    };
    reader.readAsDataURL(file);
}

// Drag and drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    handleFile(file);
});

dropZone.addEventListener('click', () => fileInput.click());
browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    handleFile(e.target.files[0]);
});

// --- Rating Slider ---
ratingSlider.addEventListener('input', () => {
    ratingValue.textContent = ratingSlider.value;
});

// --- Change Photo ---
changePhotoBtn.addEventListener('click', () => {
    previewSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');
    fileInput.value = '';
    currentImageData = null;
});

// --- Submit Rating ---
submitRatingBtn.addEventListener('click', () => {
    const rating = parseInt(ratingSlider.value);

    // Set result image
    resultImage.src = currentImageData;
    finalScore.textContent = rating;

    // Score circle color
    scoreCircle.className = 'score-circle';
    if (rating <= 3) scoreCircle.classList.add('low');
    else if (rating <= 6) scoreCircle.classList.add('mid');
    else scoreCircle.classList.add('high');

    // Message
    scoreMessage.textContent = ratingMessages[rating];

    // Tips
    let tips;
    if (rating <= 3) tips = tipsByRange.low;
    else if (rating <= 6) tips = tipsByRange.mid;
    else tips = tipsByRange.high;

    // Pick 4 random tips
    const selectedTips = shuffleArray([...tips]).slice(0, 4);
    tipsList.innerHTML = '';
    selectedTips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        tipsList.appendChild(li);
    });

    // Show results
    previewSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
});

// --- Save Result ---
saveBtn.addEventListener('click', () => {
    const rating = parseInt(finalScore.textContent);
    const entry = {
        image: currentImageData,
        rating: rating,
        date: new Date().toISOString(),
    };

    const history = getHistory();
    history.push(entry);
    localStorage.setItem('looxmax_history', JSON.stringify(history));

    renderHistory();
    saveBtn.textContent = 'Saved!';
    saveBtn.disabled = true;
    setTimeout(() => {
        saveBtn.textContent = 'Save Result';
        saveBtn.disabled = false;
    }, 2000);
});

// --- New Rating ---
newRatingBtn.addEventListener('click', () => {
    resultsSection.classList.add('hidden');
    uploadSection.classList.remove('hidden');
    fileInput.value = '';
    currentImageData = null;
});

// --- History ---
function getHistory() {
    try {
        return JSON.parse(localStorage.getItem('looxmax_history')) || [];
    } catch {
        return [];
    }
}

function renderHistory() {
    const history = getHistory();

    if (history.length === 0) {
        historyEmpty.classList.remove('hidden');
        historyList.classList.add('hidden');
        progressChart.classList.add('hidden');
        return;
    }

    historyEmpty.classList.add('hidden');
    historyList.classList.remove('hidden');
    historyList.innerHTML = '';

    // Show last 10 entries, newest first
    const recent = history.slice(-10).reverse();
    recent.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'history-item';

        const date = new Date(entry.date);
        const dateStr = date.toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });

        item.innerHTML = `
            <img src="${entry.image}" alt="Rating photo">
            <div>
                <div class="history-date">${dateStr}</div>
            </div>
            <div class="history-score">${entry.rating}/10</div>
        `;
        historyList.appendChild(item);
    });

    // Draw chart if 2+ entries
    if (history.length >= 2) {
        progressChart.classList.remove('hidden');
        drawChart(history);
    }
}

function drawChart(history) {
    const ctx = chartCanvas.getContext('2d');
    const rect = chartCanvas.getBoundingClientRect();
    chartCanvas.width = rect.width * 2;
    chartCanvas.height = rect.height * 2;
    ctx.scale(2, 2);

    const w = rect.width;
    const h = rect.height;
    const padding = { top: 20, right: 20, bottom: 30, left: 35 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Use last 20 entries
    const data = history.slice(-20);
    const n = data.length;

    // Grid lines
    ctx.strokeStyle = '#2a2a3e';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i += 2) {
        const y = padding.top + chartH - (i / 10) * chartH;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(w - padding.right, y);
        ctx.stroke();

        ctx.fillStyle = '#8888a0';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(i.toString(), padding.left - 8, y + 4);
    }

    // Line
    ctx.strokeStyle = '#6c5ce7';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();

    const points = data.map((entry, i) => ({
        x: padding.left + (i / (n - 1)) * chartW,
        y: padding.top + chartH - (entry.rating / 10) * chartH,
    }));

    points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    // Dots
    points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#a29bfe';
        ctx.fill();
        ctx.strokeStyle = '#6c5ce7';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Gradient fill under line
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    gradient.addColorStop(0, 'rgba(108, 92, 231, 0.3)');
    gradient.addColorStop(1, 'rgba(108, 92, 231, 0)');

    ctx.beginPath();
    points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.lineTo(points[n - 1].x, padding.top + chartH);
    ctx.lineTo(points[0].x, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
}

// --- Utility ---
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// --- Init ---
renderHistory();

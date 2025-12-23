document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const setupPanel = document.getElementById('setup-panel');
    const testPanel = document.getElementById('test-panel');
    const topicInput = document.getElementById('topic-input');
    const expectedAnswerInput = document.getElementById('expected-answer');
    const startTestBtn = document.getElementById('start-test-btn');

    const displayQuestion = document.getElementById('display-question');
    const backToSetupBtn = document.getElementById('back-to-setup');
    const userAnswerInput = document.getElementById('user-answer');
    const checkAnswerBtn = document.getElementById('check-answer-btn');
    const resultArea = document.getElementById('result-area');

    const scoreStroke = document.getElementById('score-stroke');
    const scoreText = document.getElementById('score-text');
    const verdictTitle = document.getElementById('verdict-title');
    const verdictMsg = document.getElementById('verdict-msg');

    // State
    let currentQuestion = '';
    let currentExpected = '';

    // Transitions
    startTestBtn.addEventListener('click', () => {
        const question = topicInput.value.trim();
        const expected = expectedAnswerInput.value.trim();

        if (!question || !expected) {
            alert('Please fill in both the Question and the Expected Answer.');
            return;
        }

        currentQuestion = question;
        currentExpected = expected;

        displayQuestion.textContent = currentQuestion;

        // Switch Panels
        setupPanel.classList.add('hidden');
        setTimeout(() => {
            setupPanel.classList.remove('active');
            testPanel.classList.remove('hidden');
            // Small delay to allow display change before opacity transition
            setTimeout(() => testPanel.classList.add('active'), 10);
        }, 300);
    });

    backToSetupBtn.addEventListener('click', () => {
        testPanel.classList.add('hidden');
        setupPanel.classList.remove('hidden');
        resultArea.classList.add('hidden');
        userAnswerInput.value = '';
    });

    // logic for checking match
    checkAnswerBtn.addEventListener('click', () => {
        const userAnswer = userAnswerInput.value.trim();
        if (!userAnswer) return;

        const similarity = calculateSimilarity(currentExpected, userAnswer);
        const percentage = Math.round(similarity * 100);

        showResult(percentage);
    });

    function showResult(percentage) {
        resultArea.classList.remove('hidden');

        // Update Circle
        // stroke-dasharray="current, 100"
        scoreStroke.setAttribute('stroke-dasharray', `${percentage}, 100`);
        scoreText.textContent = `${percentage}%`;

        // Update Text and Color
        let color = '#ff4d4d'; // default Red
        let title = 'Needs Improvement';
        let msg = 'Your answer seems quite different from the expected one.';

        if (percentage >= 85) {
            color = '#00ff9d'; // Green
            title = 'Excellent Match!';
            msg = 'Your answer captures the meaning perfectly.';
        } else if (percentage >= 50) {
            color = '#ffb800'; // Yellow
            title = 'Good Effort';
            msg = 'You are on the right track, but missing some key details.';
        }

        scoreStroke.style.stroke = color;
        verdictTitle.textContent = title;
        verdictTitle.style.color = color;
        verdictMsg.textContent = msg;
    }

    // --- Helper Algorithms ---

    function calculateSimilarity(s1, s2) {
        const str1 = normalize(s1);
        const str2 = normalize(s2);

        if (str1 === str2) return 1.0;
        if (str1.length < 2 || str2.length < 2) return 0;

        // Dice Coefficient / Sørensen–Dice index for bigram similarity
        const bigrams1 = getBigrams(str1);
        const bigrams2 = getBigrams(str2);

        let intersection = 0;
        for (let i = 0; i < bigrams1.length; i++) {
            for (let j = 0; j < bigrams2.length; j++) {
                if (bigrams1[i] === bigrams2[j]) {
                    intersection++;
                    bigrams2.splice(j, 1); // remove match to avoid double counting
                    break;
                }
            }
        }

        return (2.0 * intersection) / (bigrams1.length + bigrams2.length + intersection /* Adjustment for small strings */);
        // Note: Simple bigram is good, let's also incorporate a keyword check for better "meaning" match?
        // For this simple version, let's stick to Bigrams but refined.

        // Better Approach: Levenshtein for smaller strings, Bigrams for longer sentences?
        // Let's use a robust implementation of Sørensen–Dice

        return diceCoefficient(str1, str2);
    }

    function normalize(text) {
        return text.toLowerCase().replace(/[^\w\s]/gi, '').replace(/\s+/g, ' ').trim();
    }

    function getBigrams(string) {
        const bigrams = [];
        for (let i = 0; i < string.length - 1; i++) {
            bigrams.push(string.substring(i, i + 2));
        }
        return bigrams;
    }

    function diceCoefficient(string1, string2) {
        if (string1.length === 0 && string2.length === 0) return 1;
        if (string1.length === 0 || string2.length === 0) return 0;

        const bigrams1 = getBigrams(string1);
        const bigrams2 = getBigrams(string2);

        const combinedSize = bigrams1.length + bigrams2.length;
        let matches = 0;

        // crude loop
        for (let i = 0; i < bigrams1.length; i++) {
            const pair = bigrams1[i];
            const index = bigrams2.indexOf(pair);
            if (index > -1) {
                matches++;
                bigrams2.splice(index, 1);
            }
        }

        return (2 * matches) / combinedSize;
    }

    // --- Action Bar Logic ---
    const revealedAnswerBox = document.getElementById('revealed-answer-box');
    const correctAnswerText = document.getElementById('correct-answer-text');

    document.getElementById('try-again-btn').addEventListener('click', () => {
        // Reset user input and result view
        userAnswerInput.value = '';
        resultArea.classList.add('hidden');
        revealedAnswerBox.classList.add('hidden');
        userAnswerInput.focus();
    });

    document.getElementById('show-answer-btn').addEventListener('click', () => {
        // Toggle answer visibility
        if (revealedAnswerBox.classList.contains('hidden')) {
            correctAnswerText.textContent = currentExpected;
            revealedAnswerBox.classList.remove('hidden');
        } else {
            revealedAnswerBox.classList.add('hidden');
        }
    });

    document.getElementById('new-question-btn').addEventListener('click', () => {
        // Full reset
        userAnswerInput.value = '';
        topicInput.value = '';
        expectedAnswerInput.value = '';
        resultArea.classList.add('hidden');
        revealedAnswerBox.classList.add('hidden');

        testPanel.classList.add('hidden');
        setupPanel.classList.remove('hidden');
        setTimeout(() => setupPanel.classList.add('active'), 10);
    });
});

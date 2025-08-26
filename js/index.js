const gameContainer = document.getElementById('game-container');
const timeDisplay = document.getElementById('time-display');
const movesDisplay = document.getElementById('moves-display');
const scoreDisplay = document.getElementById('score-display');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const endGameOverlay = document.querySelector('.end-game-overlay');
const endGameMessage = document.getElementById('end-game-message');
const finalTime = document.getElementById('final-time');
const finalMoves = document.getElementById('final-moves');
const finalScore = document.getElementById('final-score');
const starRating = document.querySelector('.star-rating');
const playAgainBtn = document.getElementById('play-again-btn');

const totalPairs = 6;
const minMoves = totalPairs;
let cards = [];
let flippedCards = [];
let lockBoard = false;
let matches = 0;
let moves = 0;
let score = 0;
let timeLeft = 300;
let timerId = null;
let gameStarted = false;

const cardColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', '#D4A5A5'];
let cardValues = [...cardColors, ...cardColors];

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function createCard(color) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.innerHTML = `
                <div class="front"></div>
                <div class="back" style="background-color: ${color};"></div>
            `;
    card.addEventListener('click', flipCard);
    return card;
}

function initGame() {
    gameContainer.innerHTML = '';
    cards = [];
    matches = 0;
    moves = 0;
    score = 0;
    timeLeft = 300;
    flippedCards = [];
    lockBoard = false;
    gameStarted = false;
    cardValues = shuffle([...cardColors, ...cardColors]);

    for (let i = 0; i < cardValues.length; i++) {
        const card = createCard(cardValues[i]);
        card.dataset.color = cardValues[i];
        gameContainer.appendChild(card);
        cards.push(card);
    }
    updateDisplays();
    endGameOverlay.style.display = 'none';
    cards.forEach(card => card.removeEventListener('click', flipCard));
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function updateDisplays() {
    timeDisplay.textContent = formatTime(timeLeft);
    movesDisplay.textContent = moves;
    scoreDisplay.textContent = score;
}

function startTimer() {
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplays();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            endGame(false);
        }
    }, 1000);
}

function flipCard() {
    if (!gameStarted || lockBoard || this.classList.contains('flip') || this.classList.contains('matched')) return;
    this.classList.add('flip');
    flippedCards.push(this);
    if (flippedCards.length === 2) {
        moves++;
        updateDisplays();
        checkForMatch();
    }
}

function checkForMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    if (card1.dataset.color === card2.dataset.color) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matches++;
        score += 1;
        updateDisplays();
        flippedCards = [];
        lockBoard = false;
        if (matches === totalPairs) {
            clearInterval(timerId);
            endGame(true);
        }
    } else {
        setTimeout(() => {
            card1.classList.remove('flip');
            card2.classList.remove('flip');
            flippedCards = [];
            lockBoard = false;
        }, 1000);
    }
}

function endGame(won) {
    gameStarted = false;
    endGameOverlay.style.display = 'flex';
    if (won) {
        endGameMessage.textContent = 'You Won!';
        const extraMoves = moves - minMoves;
        const starsLost = Math.floor(extraMoves / 2);
        const stars = Math.max(0, 5 - starsLost);
        starRating.innerHTML = '★'.repeat(stars) + '☆'.repeat(5 - stars);
    } else {
        endGameMessage.textContent = "Time's Up! You Lost!";
        starRating.innerHTML = '☆☆☆☆☆';
    }
    finalTime.textContent = formatTime(won ? timeLeft : 0);
    finalMoves.textContent = moves;
    finalScore.textContent = score;
    cards.forEach(card => card.removeEventListener('click', flipCard));
}

startBtn.addEventListener('click', () => {
    initGame();
    gameStarted = true;
    startTimer();
    startBtn.style.display = 'none';
    restartBtn.style.display = 'block';
    cards.forEach(card => card.addEventListener('click', flipCard));
});

restartBtn.addEventListener('click', () => {
    clearInterval(timerId);
    initGame();
    gameStarted = true;
    startTimer();
    cards.forEach(card => card.addEventListener('click', flipCard));
});

playAgainBtn.addEventListener('click', () => {
    clearInterval(timerId);
    initGame();
    gameStarted = true;
    startTimer();
    startBtn.style.display = 'none';
    cards.forEach(card => card.addEventListener('click', flipCard));
});

initGame();
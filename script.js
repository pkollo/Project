const balanceEl = document.getElementById("balance");
const multiplierEl = document.getElementById("multiplier");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const betInput = document.getElementById("bet");
const startBtn = document.getElementById("startBtn");
const cashoutBtn = document.getElementById("cashoutBtn");

let balance = 1000;
let currentBet = 0;
let currentMultiplier = 1;
let crashPoint = 1;
let inRound = false;
let hasCashedOut = false;
let roundTimer = null;

function updateBalance() {
  balanceEl.textContent = `$${balance.toFixed(2)}`;
}

function resetRoundUi() {
  multiplierEl.textContent = "1.00x";
  multiplierEl.classList.remove("crashed");
  statusEl.textContent = "Waiting for next round...";
}

function generateCrashPoint() {
  // Biased random: most rounds crash between 1.1x and 4.0x, some higher.
  const base = 1 + Math.random() * 3;
  const rareBoost = Math.random() < 0.1 ? Math.random() * 8 : 0;
  return Math.max(1.05, base + rareBoost);
}

function endRound() {
  clearInterval(roundTimer);
  inRound = false;
  startBtn.disabled = false;
  cashoutBtn.disabled = true;
  betInput.disabled = false;
}

function crashRound() {
  multiplierEl.classList.add("crashed");
  statusEl.textContent = `Crashed at ${crashPoint.toFixed(2)}x`;

  if (!hasCashedOut) {
    resultEl.textContent = `You lost $${currentBet.toFixed(2)}.`;
  }

  endRound();
}

function runRound() {
  roundTimer = setInterval(() => {
    currentMultiplier += 0.03 + currentMultiplier * 0.012;
    multiplierEl.textContent = `${currentMultiplier.toFixed(2)}x`;

    if (currentMultiplier >= crashPoint) {
      crashRound();
    }
  }, 100);
}

function placeBet() {
  if (inRound) return;

  const bet = Number(betInput.value);
  if (!Number.isFinite(bet) || bet <= 0) {
    resultEl.textContent = "Enter a valid bet amount.";
    return;
  }

  if (bet > balance) {
    resultEl.textContent = "Not enough balance for that bet.";
    return;
  }

  currentBet = bet;
  balance -= currentBet;
  updateBalance();

  currentMultiplier = 1;
  crashPoint = generateCrashPoint();
  inRound = true;
  hasCashedOut = false;

  startBtn.disabled = true;
  cashoutBtn.disabled = false;
  betInput.disabled = true;

  multiplierEl.classList.remove("crashed");
  statusEl.textContent = "Round live! Cash out before crash.";
  resultEl.textContent = `Bet placed: $${currentBet.toFixed(2)}.`;

  runRound();
}

function cashOut() {
  if (!inRound || hasCashedOut) return;

  hasCashedOut = true;
  const winnings = currentBet * currentMultiplier;
  balance += winnings;
  updateBalance();

  resultEl.textContent = `Cashed out at ${currentMultiplier.toFixed(2)}x and won $${winnings.toFixed(2)}!`;
  statusEl.textContent = "You cashed out safely.";

  endRound();
}

startBtn.addEventListener("click", placeBet);
cashoutBtn.addEventListener("click", cashOut);

updateBalance();
resetRoundUi();

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const modeSel = document.getElementById("mode");
const diffSel = document.getElementById("difficulty");
const roundText = document.getElementById("roundText");
const turnText = document.getElementById("turnText");
const xWinsEl = document.getElementById("xWins");
const oWinsEl = document.getElementById("oWins");
const drawsEl = document.getElementById("draws");

const modal = document.getElementById("finalModal");
const finalMessage = document.getElementById("finalMessage");
const modalActions = document.getElementById("modalActions");

let board = Array(9).fill(null);
let current = 'X';
let vsComputer = false;
let difficulty = 'easy';
let round = 0, xWins = 0, oWins = 0, draws = 0;
const totalRounds = 5;

modeSel.addEventListener("change", () => {
  diffSel.style.display = modeSel.value === "computer" ? "inline-block" : "none";
  difficulty = modeSel.value === "computer" ? diffSel.value || "easy" : null;
});
diffSel.addEventListener("change", () => {
  if (modeSel.value === "computer") difficulty = diffSel.value;
});

function startNewMatch(){
  board = Array(9).fill(null);
  boardEl.innerHTML = "";
  for(let i=0;i<9;i++){
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.addEventListener("click", () => makeMove(i));
    boardEl.appendChild(cell);
  }
  current = "X";
  vsComputer = (modeSel.value === "computer");
  difficulty = vsComputer ? (diffSel.value || "easy") : null;
  roundText.textContent = `Round: ${round+1} / ${totalRounds}`;
  turnText.textContent = `Turn: ${current}`;
  statusEl.textContent = "Game on!";
  modal.classList.remove('show');
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden','true');
  modalActions.innerHTML = "";
}

function makeMove(i){
  if (board[i] || checkWinner(board)) return;
  board[i] = current;
  render();
  let winner = checkWinner(board);
  if (winner || board.every(v => v !== null)) { endRound(winner); return; }
  current = current === "X" ? "O" : "X";
  turnText.textContent = `Turn: ${current}`;
  if (vsComputer && current === "O") {
    setTimeout(computerMove, 400);
  }
}

function computerMove(){
  if (checkWinner(board) || board.every(v => v !== null)) return;
  const avail = board.map((v,i) => v === null ? i : null).filter(v => v !== null);
  let move = null;
  if (difficulty === "easy") {
    move = avail[Math.floor(Math.random()*avail.length)];
  } else {
    const res = minimax(board.slice(), "O");
    move = (res && typeof res.index === "number") ? res.index : null;
  }
  if (move === null || board[move] !== null) {
    move = avail[Math.floor(Math.random()*avail.length)];
  }
  makeMove(move);
}

function minimax(newBoard, player){
  const avail = newBoard.map((v,i) => v === null ? i : null).filter(v => v !== null);
  const winner = checkWinner(newBoard);
  if (winner === "X") return {score:-10};
  if (winner === "O") return {score:10};
  if (avail.length === 0) return {score:0};

  const moves = [];
  for (let i of avail) {
    const move = { index: i };
    newBoard[i] = player;
    const result = minimax(newBoard, player === "O" ? "X" : "O");
    move.score = result.score;
    newBoard[i] = null;
    moves.push(move);
  }
  let best;
  if (player === "O") {
    let bestScore = -Infinity;
    for (const m of moves) if (m.score > bestScore) { bestScore = m.score; best = m; }
  } else {
    let bestScore = Infinity;
    for (const m of moves) if (m.score < bestScore) { bestScore = m.score; best = m; }
  }
  return best;
}

function checkWinner(b){
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (let [a,b1,c] of wins) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  return null;
}

function render(){
  [...boardEl.children].forEach((c,i) => {
    c.dataset.val = board[i] || "";
    c.classList.remove("X","O");
    if (board[i]) c.classList.add(board[i]);
  });
}

function endRound(winner){
  if (winner === "X") { xWins++; statusEl.textContent = "X wins!"; }
  else if (winner === "O") { oWins++; statusEl.textContent = "O wins!"; }
  else { draws++; statusEl.textContent = "It's a draw!"; }

  xWinsEl.textContent = xWins;
  oWinsEl.textContent = oWins;
  drawsEl.textContent = draws;
  round++;

  if (round < totalRounds){
    setTimeout(startNewMatch, 1200);
  } else {
    let finalMsg;
    if (xWins > oWins) finalMsg = "🏆 X wins the match!";
    else if (oWins > xWins) finalMsg = "🏆 O wins the match!";
    else finalMsg = "🤝 The match is a draw!";
    finalMessage.textContent = finalMsg;

    modalActions.innerHTML = '';
    const btn = document.createElement('button');
    btn.textContent = 'Play Again';
    btn.addEventListener('click', () => {
      closeModalAndReset();
    });
    modalActions.appendChild(btn);

    modal.style.display = 'flex';
    modal.classList.add('show');
    modal.setAttribute('aria-hidden','false');
  }
}

function closeModalAndReset(){
  modal.style.display = 'none';
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
  round = 0; xWins = 0; oWins = 0; draws = 0;
  xWinsEl.textContent = 0; oWinsEl.textContent = 0; drawsEl.textContent = 0;
  startNewMatch();
}

document.getElementById("newMatch").addEventListener("click", () => {
  round = 0; xWins = 0; oWins = 0; draws = 0;
  xWinsEl.textContent = 0; oWinsEl.textContent = 0; drawsEl.textContent = 0;
  modal.style.display = 'none';
  modal.classList.remove('show');
  startNewMatch();
});

startNewMatch();

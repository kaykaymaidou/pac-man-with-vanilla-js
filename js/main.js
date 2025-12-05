import TileMap from "./TileMap.js";
import Pacman from "./Pacman.js";
import GhostFactory from "./GhostFactory.js";
import MapGenerator from "./MapGenerator.js";

const tileSize = 32;
const velocity = 2;
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("scoreValue");

// Game State
let currentLevel = 1;
const maxLevels = 10;
let score = 0;
let gameOver = false;
let gameWin = false;
let tileMap;
let pacman;
let ghosts = [];
let gameLoopId;

function initLevel(level) {
  tileMap = new TileMap(tileSize);

  // Roguelike: Generate random map
  // Increase complexity with level? 
  // For now, keep size constant but maybe density changes
  const mapGen = new MapGenerator(15 + Math.floor(level / 2), 15 + Math.floor(level / 2));
  const mapData = mapGen.generate();
  tileMap.setMap(mapData);
  tileMap.setCanvasSize(canvas);

  // Spawn Pacman
  const pacmanSpawn = tileMap.getPacman(velocity);
  pacman = new Pacman(pacmanSpawn.x, pacmanSpawn.y, tileSize, velocity, tileMap);
  tileMap.pacmanRef = pacman; // Link for Ghosts

  // Spawn Ghosts
  const ghostFactory = new GhostFactory(tileMap, tileSize, velocity);
  const ghostSpawns = tileMap.getGhosts(velocity);

  // Ensure we have ghosts even if map gen didn't place markers (fallback)
  // MapGenerator places '6' so we should be good.
  ghosts = ghostFactory.createGhosts(ghostSpawns);

  // If somehow no ghosts, add one at top left safe spot
  if (ghosts.length === 0) {
    ghosts = ghostFactory.createGhosts([{
      x: tileSize,
      y: tileSize
    }]);
  }
}

function startGame() {
  initLevel(currentLevel);
  if (gameLoopId) clearInterval(gameLoopId);
  gameLoopId = setInterval(gameLoop, 1000 / 75);
}

function gameLoop() {
  // Clear screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  tileMap.draw(ctx);
  drawUI(ctx);

  pacman.draw(ctx);
  ghosts.forEach(ghost => ghost.draw(ctx));

  checkGameStatus();

  if (tileMap.eatDot(pacman.x, pacman.y)) {
    score += 10;
    scoreEl.innerText = score;
  }
}

function checkGameStatus() {
  if (gameOver || gameWin) return;

  // Check Lose
  if (ghosts.some(ghost => ghost.collideWith(pacman))) {
    gameOver = true;
    drawGameOver();
    clearInterval(gameLoopId);
    return;
  }

  // Check Win (Level Complete)
  if (tileMap.allDotsEaten()) {
    if (currentLevel < maxLevels) {
      currentLevel++;
      // Short pause or immediate next level
      initLevel(currentLevel);
    } else {
      gameWin = true;
      drawGameWin();
      clearInterval(gameLoopId);
    }
  }
}

function drawUI(ctx) {
  ctx.fillStyle = "white";
  ctx.font = "16px Verdana";
  ctx.fillText(`Level: ${currentLevel} / ${maxLevels}`, 10, 20);
}

function drawGameOver() {
  ctx.fillStyle = "red";
  ctx.font = "50px Verdana";
  ctx.fillText("Game Over!", canvas.width / 2 - 150, canvas.height / 2);
  ctx.font = "20px Verdana";
  ctx.fillText("Refresh to restart", canvas.width / 2 - 100, canvas.height / 2 + 40);
}

function drawGameWin() {
  ctx.fillStyle = "green";
  ctx.font = "50px Verdana";
  ctx.fillText("You Win!", canvas.width / 2 - 120, canvas.height / 2);
  ctx.fillStyle = "white";
  ctx.font = "20px Verdana";
  ctx.fillText(`Final Score: ${score}`, canvas.width / 2 - 100, canvas.height / 2 + 40);
}

// Start
startGame();

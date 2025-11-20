const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 500;

// Player setup
const player = {
  x: 100,
  y: 400,
  width: 50,
  height: 50,
  color: 'red',
  speed: 5
};

// Enemy setup
const enemies = [];
function createEnemy() {
  const size = 40;
  const y = Math.random() * (canvas.height - size);
  enemies.push({
    x: canvas.width,
    y: y,
    width: size,
    height: size,
    color: 'black',
    speed: 3 + Math.random() * 2
  });
}

// Bullet setup
const bullets = [];
function shootBullet() {
  bullets.push({
    x: player.x + player.width,
    y: player.y + player.height / 2 - 5,
    width: 10,
    height: 10,
    color: 'yellow',
    speed: 7
  });
}

// Background setup
let bgX = 0;
const bgSpeed = 1;

// Key controls
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (e.key === ' ') {
    shootBullet();
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.key] = false;
});

function updatePlayer() {
  if (keys['ArrowRight']) player.x += player.speed;
  if (keys['ArrowLeft']) player.x -= player.speed;
  if (keys['ArrowUp']) player.y -= player.speed;
  if (keys['ArrowDown']) player.y += player.speed;

  // Stay inside canvas
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width)
    player.x = canvas.width - player.width;
  if (player.y < 0) player.y = 0;
  if (player.y + player.height > canvas.height)
    player.y = canvas.height - player.height;
}

function drawPlayer() {
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);
}

function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    enemies[i].x -= enemies[i].speed;
    if (enemies[i].x + enemies[i].width < 0) {
      enemies.splice(i, 1);
    }
  }
}

function drawEnemies() {
  enemies.forEach((enemy) => {
    ctx.fillStyle = enemy.color;
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
  });
}

function updateBullets() {
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].x += bullets[i].speed;
    if (bullets[i].x > canvas.width) {
      bullets.splice(i, 1);
    }
  }
}

function drawBullets() {
  bullets.forEach((bullet) => {
    ctx.fillStyle = bullet.color;
    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
  });
}

function checkCollision(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

let gameOver = false;
let spawnTimer = 0;
let score = 0;

// Restart button setup
const restartButton = document.createElement('button');
restartButton.textContent = 'Restart Game';
restartButton.style.position = 'absolute';
restartButton.style.top = '20px';
restartButton.style.right = '20px';
restartButton.style.padding = '10px 20px';
restartButton.style.fontSize = '16px';
restartButton.style.display = 'none';
document.body.appendChild(restartButton);

restartButton.addEventListener('click', restartGame);

function restartGame() {
  gameOver = false;
  score = 0;
  enemies.length = 0;
  bullets.length = 0;
  player.x = 100;
  player.y = 400;
  restartButton.style.display = 'none';
  animate();
}

// Background movement
function drawBackground() {
  ctx.fillStyle = '#6EC6FF'; // sky blue
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#3B873E'; // ground green
  ctx.fillRect(0, canvas.height - 60, canvas.width, 60);
}

function animate() {
  if (gameOver) {
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.fillText('Game Over!', 300, 220);
    ctx.font = '25px Arial';
    ctx.fillText(`Score: ${score}`, 350, 270);
    restartButton.style.display = 'block';
    return;
  }

  drawBackground();

  updatePlayer();
  drawPlayer();

  spawnTimer++;
  if (spawnTimer % 100 === 0) createEnemy();

  updateEnemies();
  drawEnemies();

  updateBullets();
  drawBullets();

  // Bullet-enemy collision
  for (let i = enemies.length - 1; i >= 0; i--) {
    for (let j = bullets.length - 1; j >= 0; j--) {
      if (checkCollision(bullets[j], enemies[i])) {
        enemies.splice(i, 1);
        bullets.splice(j, 1);
        score += 10;
        break;
      }
    }
  }

  // Player-enemy collision
  enemies.forEach((enemy) => {
    if (checkCollision(player, enemy)) {
      gameOver = true;
    }
  });

  // Score display
  ctx.fillStyle = 'white';
  ctx.font = '20px Arial';
  ctx.fillText(`Score: ${score}`, 10, 30);

  requestAnimationFrame(animate);
}

animate();

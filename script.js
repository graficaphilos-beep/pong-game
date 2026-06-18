// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 8;
const PADDLE_SPEED = 6;
const COMPUTER_SPEED = 5;
const BALL_SPEED = 5;

// Paddle objects
const player = {
    x: 10,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    score: 0
};

const computer = {
    x: canvas.width - PADDLE_WIDTH - 10,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    score: 0
};

// Ball object
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: BALL_SIZE,
    dx: BALL_SPEED,
    dy: BALL_SPEED,
    speed: BALL_SPEED
};

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse control for player paddle
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;

    // Move paddle toward mouse, but keep it within bounds
    const paddleCenter = player.y + player.height / 2;
    const distance = mouseY - paddleCenter;

    if (Math.abs(distance) > 5) {
        if (distance > 0) {
            player.y += PADDLE_SPEED;
        } else {
            player.y -= PADDLE_SPEED;
        }
    }
});

// Update player paddle position (arrow keys)
function updatePlayer() {
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= PADDLE_SPEED;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += PADDLE_SPEED;
    }

    // Clamp player paddle within bounds
    player.y = Math.max(0, Math.min(player.y, canvas.height - player.height));
}

// Update computer paddle position (AI)
function updateComputer() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y;

    // Simple AI: follow the ball
    if (computerCenter < ballCenter - 35) {
        computer.y += COMPUTER_SPEED;
    } else if (computerCenter > ballCenter + 35) {
        computer.y -= COMPUTER_SPEED;
    }

    // Clamp computer paddle within bounds
    computer.y = Math.max(0, Math.min(computer.y, canvas.height - computer.height));
}

// Update ball position
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top and bottom walls
    if (ball.y - ball.size < 0 || ball.y + ball.size > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = Math.max(ball.size, Math.min(ball.y, canvas.height - ball.size));
    }

    // Ball collision with paddles
    if (isColliding(ball, player)) {
        ball.dx = Math.abs(ball.dx); // Ensure ball goes right
        ball.x = player.x + player.width + ball.size;
        
        // Add angle based on where ball hits paddle
        const collidePoint = ball.y - (player.y + player.height / 2);
        ball.dy = collidePoint * 0.1;
        
        // Increase ball speed slightly
        ball.speed = Math.min(ball.speed + 0.5, 10);
        ball.dx = ball.speed;
    }

    if (isColliding(ball, computer)) {
        ball.dx = -Math.abs(ball.dx); // Ensure ball goes left
        ball.x = computer.x - ball.size;
        
        // Add angle based on where ball hits paddle
        const collidePoint = ball.y - (computer.y + computer.height / 2);
        ball.dy = collidePoint * 0.1;
        
        // Increase ball speed slightly
        ball.speed = Math.min(ball.speed + 0.5, 10);
        ball.dx = -ball.speed;
    }

    // Scoring
    if (ball.x - ball.size < 0) {
        computer.score++;
        resetBall();
    }
    if (ball.x + ball.size > canvas.width) {
        player.score++;
        resetBall();
    }
}

// Collision detection
function isColliding(ball, paddle) {
    return (
        ball.x - ball.size < paddle.x + paddle.width &&
        ball.x + ball.size > paddle.x &&
        ball.y - ball.size < paddle.y + paddle.height &&
        ball.y + ball.size > paddle.y
    );
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = BALL_SPEED;
    
    // Random direction
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED;
    ball.dy = (Math.random() - 0.5) * BALL_SPEED;
}

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#00ff88';
    ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
    ctx.shadowBlur = 10;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.shadowColor = 'transparent';
}

function drawBall() {
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = 'rgba(255, 255, 0, 0.5)';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function updateScore() {
    document.getElementById('playerScore').textContent = player.score;
    document.getElementById('computerScore').textContent = computer.score;
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = 'rgba(10, 14, 39, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update game state
    updatePlayer();
    updateComputer();
    updateBall();
    updateScore();

    // Draw game elements
    drawCenterLine();
    drawPaddle(player);
    drawPaddle(computer);
    drawBall();

    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let frames = 0;
let score = 0;
let bestScore = localStorage.getItem("flappy_best_score") || 0; 
let currentState = "START";

const bird = {
    x: 60, 
    y: window.innerHeight / 2, 
    radius: 15,
    velocity: 0,
    gravity: 0.4,   
    jump: -9,       

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#f1c40f";
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();

        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 5, 3, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 5, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "black";
        ctx.fill();
        ctx.closePath();
    },

    update() {
        this.velocity += this.gravity;
        this.y += this.velocity;

        if (this.y + this.radius >= canvas.height - 30) {
            this.y = canvas.height - 30 - this.radius;
            triggerGameOver();
        }

        if (this.y - this.radius <= 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    },

    flap() {
        this.velocity = this.jump;
    },

    reset() {
        this.x = canvas.width < 768 ? 60 : Math.min(canvas.width / 3, 300);
        this.y = canvas.height / 2;
        this.velocity = 0;
    }
};

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    bird.x = canvas.width < 768 ? 60 : Math.min(canvas.width / 3, 300);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); 

const scoreDisplay = document.getElementById("score-display");
const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("game-over-screen");
const finalScoreEl = document.getElementById("final-score");
const bestScoreEl = document.getElementById("best-score");

const pipes = {
    items: [],
    width: 60,
    gap: 160, 
    dx: 4,

    draw() {
        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];
            ctx.fillStyle = "#2ecc71";
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#000";

            ctx.fillRect(p.x, 0, this.width, p.top);
            ctx.strokeRect(p.x, 0, this.width, p.top);

            ctx.fillRect(p.x, p.bottom, this.width, canvas.height - p.bottom - 30);
            ctx.strokeRect(p.x, p.bottom, this.width, canvas.height - p.bottom - 30);
        }
    },

    update() {
        let spawnInterval = canvas.width < 768 ? 110 : 85;

        if (frames % spawnInterval === 0) {
            let minPipeHeight = 50;
            let maxPipeHeight = canvas.height - this.gap - minPipeHeight - 30; 
            let topHeight = Math.floor(Math.random() * (maxPipeHeight - minPipeHeight + 1) + minPipeHeight);
            
            this.items.push({
                x: canvas.width,
                top: topHeight,
                bottom: topHeight + this.gap,
                passed: false
            });
        }

        for (let i = 0; i < this.items.length; i++) {
            let p = this.items[i];

            p.x -= this.dx;

            let birdLeft = bird.x - bird.radius + 2;
            let birdRight = bird.x + bird.radius - 2;
            let birdTop = bird.y - bird.radius + 2;
            let birdBottom = bird.y + bird.radius - 2;

            if (birdRight > p.x && birdLeft < p.x + this.width) {
                if (birdTop < p.top || birdBottom > p.bottom) {
                    triggerGameOver();
                }
            }

            if (p.x + this.width < bird.x && !p.passed) {
                score++;
                scoreDisplay.innerText = score;
                p.passed = true;
            }

            if (p.x + this.width < 0) {
                this.items.shift();
                i--;
            }
        }
    },

    reset() {
        this.items = [];
    }
};

function drawEnvironment() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "#ded895";
    ctx.fillRect(0, canvas.height - 30, canvas.width, 30);

    ctx.fillStyle = "#73bf2e";
    ctx.fillRect(0, canvas.height - 35, canvas.width, 5);
}

function gameLoop() {
    drawEnvironment();

    if (currentState === "START") {
        bird.draw();
    } else if (currentState === "PLAYING") {
        pipes.update();
        pipes.draw();
        bird.update();
        bird.draw();
        frames++;
    } else if (currentState === "GAMEOVER") {
        pipes.draw();
        bird.draw();
    }

    requestAnimationFrame(gameLoop);
}

function triggerGameOver() {
    currentState = "GAMEOVER";

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("flappy_best_score", bestScore);
    }

    finalScoreEl.innerText = score;
    bestScoreEl.innerText = bestScore;
    scoreDisplay.classList.add("hidden");
    gameOverScreen.classList.remove("hidden");
}

function resetGame() {
    bird.reset();
    pipes.reset();
    score = 0;
    frames = 0;
    
    scoreDisplay.innerText = score;
    scoreDisplay.classList.remove("hidden");
    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    
    currentState = "PLAYING";
}

function handleInput(e) {
    if (e.type === "keydown" && e.code !== "Space") return;
    if (e.type === "keydown") e.preventDefault(); 

    if (currentState === "START" || currentState === "GAMEOVER") {
        resetGame();
    } else if (currentState === "PLAYING") {
        bird.flap();
    }
}

window.addEventListener("keydown", handleInput);
window.addEventListener("touchstart", handleInput, { passive: false }); 

requestAnimationFrame(gameLoop);
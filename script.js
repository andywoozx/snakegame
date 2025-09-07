document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const speedRange = document.getElementById('speedRange');
    const speedValue = document.getElementById('speedValue');

    // 游戏配置
    const gridSize = 20; // 网格大小
    const tileCount = canvas.width / gridSize; // 网格数量
    
    // 速度配置
    const speedSettings = {
        1: { value: 4, text: '慢速' },
        2: { value: 7, text: '中等' },
        3: { value: 10, text: '快速' }
    };
    let speedLevel = parseInt(speedRange.value);
    let speed = speedSettings[speedLevel].value; // 游戏速度

    // 游戏状态
    let gameRunning = false;
    let gamePaused = false;
    let gameOver = false;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    highScoreElement.textContent = highScore;

    // 蛇的初始位置和速度
    let snake = [
        { x: 10, y: 10 } // 蛇头
    ];
    let velocityX = 0;
    let velocityY = 0;
    let nextVelocityX = 0;
    let nextVelocityY = 0;

    // 食物位置
    let foodX = 5;
    let foodY = 5;

    // 游戏循环
    let gameInterval;

    // 随机生成食物位置
    function placeFood() {
        // 生成随机位置
        foodX = Math.floor(Math.random() * tileCount);
        foodY = Math.floor(Math.random() * tileCount);

        // 确保食物不会出现在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === foodX && snake[i].y === foodY) {
                placeFood(); // 如果食物出现在蛇身上，重新生成
                return;
            }
        }
    }

    // 游戏主循环
    function gameLoop() {
        if (gamePaused || gameOver) return;

        updateSnake();
        checkCollision();
        if (gameOver) return;
        drawGame();
    }

    // 更新蛇的位置
    function updateSnake() {
        // 更新蛇的方向
        velocityX = nextVelocityX;
        velocityY = nextVelocityY;

        // 移动蛇
        const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
        snake.unshift(head); // 在蛇头添加新的位置

        // 检查是否吃到食物
        if (head.x === foodX && head.y === foodY) {
            score++;
            scoreElement.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            placeFood(); // 重新生成食物
            // 增加游戏难度 - 根据当前速度设置增加难度上限
            if (score % 5 === 0) {
                const maxSpeed = speedSettings[speedLevel].value + 3; // 每个难度级别最多增加3
                if (speed < maxSpeed) {
                    speed++;
                    clearInterval(gameInterval);
                    gameInterval = setInterval(gameLoop, 1000 / speed);
                }
            }
        } else {
            snake.pop(); // 如果没有吃到食物，移除蛇尾
        }
    }

    // 检查碰撞
    function checkCollision() {
        const head = snake[0];

        // 检查是否撞墙
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            endGame();
            return;
        }

        // 检查是否撞到自己
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                endGame();
                return;
            }
        }
    }

    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.fillStyle = '#e8f5e9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制食物
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(
            foodX * gridSize + gridSize / 2,
            foodY * gridSize + gridSize / 2,
            gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // 绘制蛇
        snake.forEach((segment, index) => {
            // 蛇头用不同颜色
            if (index === 0) {
                ctx.fillStyle = '#388E3C';
            } else {
                ctx.fillStyle = '#4CAF50';
            }
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1);
        });

        // 游戏结束显示
        if (gameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = '30px Arial';
            ctx.fillStyle = 'white';
            ctx.textAlign = 'center';
            ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2);
            ctx.font = '20px Arial';
            ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 40);
        }
    }

    // 开始游戏
    function startGame() {
        if (gameRunning && !gamePaused) return;

        if (gameOver || !gameRunning) {
            // 重置游戏状态
            resetGame();
        }

        gameRunning = true;
        gamePaused = false;
        gameOver = false;

        // 更新按钮状态
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        restartBtn.disabled = false;

        // 开始游戏循环
        gameInterval = setInterval(gameLoop, 1000 / speed);
    }

    // 暂停游戏
    function pauseGame() {
        if (!gameRunning || gameOver) return;

        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? '继续' : '暂停';

        if (!gamePaused) {
            // 继续游戏
            gameInterval = setInterval(gameLoop, 1000 / speed);
        } else {
            // 暂停游戏
            clearInterval(gameInterval);
        }
    }

    // 重新开始游戏
    function resetGame() {
        // 清除之前的游戏循环
        clearInterval(gameInterval);

        // 重置游戏状态
        snake = [{ x: 10, y: 10 }];
        velocityX = 0;
        velocityY = 0;
        nextVelocityX = 0;
        nextVelocityY = 0;
        score = 0;
        speedLevel = parseInt(speedRange.value);
        speed = speedSettings[speedLevel].value;
        gameRunning = false;
        gamePaused = false;
        gameOver = false;

        // 更新分数显示
        scoreElement.textContent = score;

        // 重新生成食物
        placeFood();

        // 更新按钮状态
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        pauseBtn.textContent = '暂停';
        restartBtn.disabled = true;

        // 绘制初始游戏状态
        drawGame();
    }

    // 游戏结束
    function endGame() {
        gameOver = true;
        gameRunning = false;
        clearInterval(gameInterval);

        // 更新按钮状态
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        restartBtn.disabled = false;

        // 绘制游戏结束画面
        drawGame();
    }

    // 键盘控制
    document.addEventListener('keydown', (e) => {
        // 如果游戏未开始，按任意方向键开始游戏
        if (!gameRunning && !gameOver && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            startGame();
        }

        // 防止蛇反向移动（不能直接掉头）
        switch (e.key) {
            case 'ArrowUp':
                if (velocityY !== 1) { // 不能向下移动时向上掉头
                    nextVelocityX = 0;
                    nextVelocityY = -1;
                }
                break;
            case 'ArrowDown':
                if (velocityY !== -1) { // 不能向上移动时向下掉头
                    nextVelocityX = 0;
                    nextVelocityY = 1;
                }
                break;
            case 'ArrowLeft':
                if (velocityX !== 1) { // 不能向右移动时向左掉头
                    nextVelocityX = -1;
                    nextVelocityY = 0;
                }
                break;
            case 'ArrowRight':
                if (velocityX !== -1) { // 不能向左移动时向右掉头
                    nextVelocityX = 1;
                    nextVelocityY = 0;
                }
                break;
            case ' ': // 空格键暂停/继续
                if (gameRunning && !gameOver) {
                    pauseGame();
                }
                break;
        }
    });

    // 按钮事件监听
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', pauseGame);
    restartBtn.addEventListener('click', resetGame);
    
    // 速度调节事件监听
    speedRange.addEventListener('input', function() {
        speedLevel = parseInt(this.value);
        speedValue.textContent = speedSettings[speedLevel].text;
        
        // 如果游戏正在运行，更新游戏速度
        if (gameRunning && !gamePaused) {
            speed = speedSettings[speedLevel].value;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, 1000 / speed);
        } else {
            // 仅更新速度值，不重启游戏循环
            speed = speedSettings[speedLevel].value;
        }
    });
    
    // 初始化速度显示
    speedValue.textContent = speedSettings[speedLevel].text;

    // 初始化游戏
    resetGame();
    placeFood();
    drawGame();

    // 移动端触摸控制
    let touchStartX = 0;
    let touchStartY = 0;

    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, false);

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault(); // 防止滚动
    }, false);

    canvas.addEventListener('touchend', (e) => {
        if (!gameRunning && !gameOver) {
            startGame();
            return;
        }

        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;

        // 判断滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && velocityX !== -1) { // 向右滑动
                nextVelocityX = 1;
                nextVelocityY = 0;
            } else if (dx < 0 && velocityX !== 1) { // 向左滑动
                nextVelocityX = -1;
                nextVelocityY = 0;
            }
        } else {
            // 垂直滑动
            if (dy > 0 && velocityY !== -1) { // 向下滑动
                nextVelocityX = 0;
                nextVelocityY = 1;
            } else if (dy < 0 && velocityY !== 1) { // 向上滑动
                nextVelocityX = 0;
                nextVelocityY = -1;
            }
        }

        e.preventDefault();
    }, false);
});
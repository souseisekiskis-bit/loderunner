import { GameState } from './GameState.js';
import { AssetManager } from './AssetManager.js';
import { LevelManager } from './LevelManager.js';
import { InputHandler } from './InputHandler.js';

export class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.state = new GameState();
        this.assets = new AssetManager();
        this.levels = new LevelManager();
        this.input = new InputHandler(this);

        this.currentLevel = null;
        this.isRunning = false;
        this.lastTime = 0;
    }

    async init() {
        console.log('Initializing game...');
        await this.assets.loadAll();
        this.levels.init();

        this.loadLevel(0);
        this.updateHUD();

        console.log('Game initialized successfully');
    }

    loadLevel(levelIndex) {
        this.currentLevel = this.levels.loadLevel(levelIndex);
        this.state.setTotalGold(this.currentLevel.gold.length);
    }

    start() {
        console.log('Starting game...');
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    restart() {
        console.log('Restarting game...');
        this.state.reset();
        this.loadLevel(0);
        this.updateHUD();
        this.start();
    }

    updateHUD() {
        document.getElementById('level').textContent = this.state.level;
        document.getElementById('gold').textContent = this.state.goldCollected;
        document.getElementById('total-gold').textContent = this.state.totalGold;
        document.getElementById('lives').textContent = this.state.lives;
    }

    update(deltaTime) {
        if (!this.isRunning) return;

        this.input.update();

        if (this.currentLevel) {
            this.currentLevel.update(deltaTime);

            const goldCollected = this.currentLevel.checkGoldCollisions();
            if (goldCollected) {
                this.state.collectGold();
                this.updateHUD();
                if (this.state.isLevelComplete()) {
                    this.completeLevel();
                }
            }

            if (this.currentLevel.checkEnemyCollisions()) {
                if (this.state.loseLife()) {
                    this.currentLevel.respawnAll();
                } else {
                    this.gameOver();
                }
                this.updateHUD();
            }
        }
    }

    completeLevel() {
        console.log('Level completed!');
        this.restart();
    }

    gameOver() {
        console.log('Game over!');
        this.isRunning = false;
        alert(`Игра окончена! Собрано золота: ${this.state.goldCollected}`);
        this.restart();
    }

    render() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.currentLevel) {
            this.currentLevel.render(this.ctx, this.assets);
        }
    }

    gameLoop = (currentTime = 0) => {
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        if (this.isRunning) {
            requestAnimationFrame(this.gameLoop);
        }
    }
}
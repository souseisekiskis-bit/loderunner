import { Game } from './Game.js';

class LodeRunner {
    constructor() {
        this.game = new Game();
        this.init();
    }

    async init() {
        this.bindEvents();
        this.showMainMenu();
    }

    bindEvents() {
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGame();
        });
    }

    async startGame() {
        this.hideMainMenu();
        try {
            await this.game.init();
            this.game.start();
        } catch (error) {
            console.error('Failed to start game:', error);
            this.showMainMenu();
        }
    }

    showMainMenu() {
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('game-container').classList.add('hidden');
    }

    hideMainMenu() {
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('game-container').classList.remove('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LodeRunner();
});
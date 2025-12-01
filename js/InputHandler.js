import { CONFIG } from './config.js';

export class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.bindEvents();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;

            // Предотвращаем прокрутку страницы
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
                e.preventDefault();
            }

            if (e.key === ' ' && this.game.currentLevel) {
                if (this.game.currentLevel.player.isOnHorizontalRope) {
                    this.game.currentLevel.player.isOnHorizontalRope = false;
                    this.game.currentLevel.player.currentRope = null;
                    this.game.currentLevel.player.velocityY = -4;
                } else {
                    this.game.currentLevel.createHole(
                        this.game.currentLevel.player.x,
                        this.game.currentLevel.player.y + this.game.currentLevel.player.height
                    );
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;

            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });
    }

    update() {
        if (!this.game.currentLevel) return;

        const player = this.game.currentLevel.player;

        // Движение влево/вправо
        if (this.keys['ArrowLeft']) {
            player.velocityX = -CONFIG.PLAYER_SPEED;
            player.facingRight = false;
        } else if (this.keys['ArrowRight']) {
            player.velocityX = CONFIG.PLAYER_SPEED;
            player.facingRight = true;
        } else {
            player.velocityX = 0;
        }

        // Управление лестницами - ВАЖНОЕ ИСПРАВЛЕНИЕ!
        // Устанавливаем флаг wantsToClimb если нажаты стрелки вверх/вниз
        if (this.keys['ArrowUp'] || this.keys['ArrowDown']) {
            player.wantsToClimb = true;

            // Если уже на лестнице - двигаемся по ней
            if (player.isClimbing) {
                if (this.keys['ArrowUp']) {
                    player.y -= CONFIG.PLAYER_SPEED;
                }
                if (this.keys['ArrowDown']) {
                    player.y += CONFIG.PLAYER_SPEED;
                }
            }
        } else {
            // Если отпустили стрелки вверх/вниз - сбрасываем флаг
            player.wantsToClimb = false;
        }

        // Прыжок с лестницы
        if (player.isClimbing && this.keys[' ']) {
            player.isClimbing = false;
            player.velocityX = player.facingRight ? 3 : -3;
            player.velocityY = -2;
        }

        // Движение по горизонтальной веревке
        if (player.isOnHorizontalRope) {
            if (this.keys['ArrowLeft']) {
                player.velocityX = -CONFIG.PLAYER_SPEED;
            }
            if (this.keys['ArrowRight']) {
                player.velocityX = CONFIG.PLAYER_SPEED;
            }

            if (this.keys['ArrowDown']) {
                player.isOnHorizontalRope = false;
                player.currentRope = null;
                player.velocityY = 2;
            }
        }
    }
}
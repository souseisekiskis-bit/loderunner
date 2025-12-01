import { CONFIG } from '../config.js';

export class Player {
    constructor(x, y, spawnPlatform) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.TILE_SIZE - 10;
        this.height = CONFIG.TILE_SIZE - 5;
        this.velocityX = 0;
        this.velocityY = 0;
        this.spawnPlatform = spawnPlatform;
        this.isClimbing = false;
        this.isOnHorizontalRope = false;
        this.facingRight = true;
        this.currentRope = null;
        this.ropeProgress = 0;
        this.canClimb = false;
        this.nearLadder = null;
        this.platforms = [];
        this.wantsToClimb = false;
        this.climbCooldown = 0;
    }

    update(platforms, ladders, ropes, holes) {
        const oldX = this.x;
        const oldY = this.y;

        this.platforms = platforms;

        if (this.climbCooldown > 0) {
            this.climbCooldown--;
        }

        // ВАЖНО: Проверяем лестницы до применения гравитации
        this.checkNearLadder(ladders);
        this.decideClimbing();

        // Гравитация - только если не на лестнице и не на веревке
        if (!this.isClimbing && !this.isOnHorizontalRope) {
            this.velocityY += CONFIG.GRAVITY;
        }

        // Обновление позиции
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Проверка столкновений
        this.checkPlatformCollision(platforms, holes, oldX, oldY);

        // Проверка лестниц после столкновений с платформами
        this.checkRopeCollision(ropes);

        if (this.isOnHorizontalRope) {
            this.updateHorizontalRopeMovement();
        }

        this.autoLadderExit();
    }

    checkNearLadder(ladders) {
        this.nearLadder = null;
        this.canClimb = false;

        for (const ladder of ladders) {
            // Проверяем, находится ли игрок в зоне лестницы по X
            const ladderLeft = ladder.x;
            const ladderRight = ladder.x + 20; // Ширина лестницы
            const playerLeft = this.x;
            const playerRight = this.x + this.width;

            // Проверка пересечения по X
            const xOverlap = playerRight > ladderLeft && playerLeft < ladderRight;

            if (xOverlap) {
                // Проверяем пересечение по Y
                const playerBottom = this.y + this.height;
                const playerTop = this.y;
                const ladderBottom = ladder.y + ladder.height;
                const ladderTop = ladder.y;

                // Условие для возможности лезть по лестнице:
                // Игрок должен быть рядом с лестницей по вертикали
                const verticalOverlap = (
                    (playerBottom >= ladderTop && playerTop <= ladderBottom) ||
                    Math.abs(playerBottom - ladderTop) < 20 || // Близко сверху
                    Math.abs(playerTop - ladderBottom) < 20    // Близко снизу
                );

                if (verticalOverlap) {
                    this.nearLadder = ladder;
                    this.canClimb = true;
                    break;
                }
            }
        }
    }

    decideClimbing() {
        // Если игрок хочет лезть (нажаты стрелки вверх/вниз) и может лезть
        if (this.wantsToClimb && this.canClimb && this.nearLadder && this.climbCooldown === 0) {
            // Центрируем игрока на лестнице
            const ladderCenterX = this.nearLadder.x + 10;
            this.x = ladderCenterX - this.width/2;
            this.isClimbing = true;
            this.velocityY = 0;
            this.climbCooldown = 5; // Небольшая задержка
        }
        // Если игрок перестал хотеть лезть и находится на лестнице
        else if (!this.wantsToClimb && this.isClimbing) {
            this.isClimbing = false;
            this.climbCooldown = 5;
        }

        // Сбрасываем флаг каждый кадр
        this.wantsToClimb = false;
    }

    checkPlatformExit() {
        if (!this.isClimbing || !this.nearLadder) return;

        const ladderTop = this.nearLadder.y;
        const ladderBottom = this.nearLadder.y + this.nearLadder.height;
        const playerBottom = this.y + this.height;
        const playerTop = this.y;

        // Автоматически слезаем с лестницы если вышли за её пределы
        if (playerBottom < ladderTop - 10 || playerTop > ladderBottom + 10) {
            this.isClimbing = false;
        }
    }

    autoLadderExit() {
        if (!this.isClimbing || !this.nearLadder) return;

        // Проверяем, отошли ли мы от лестницы по X
        const ladderCenterX = this.nearLadder.x + 10;
        const playerCenterX = this.x + this.width/2;
        const distanceX = Math.abs(playerCenterX - ladderCenterX);

        if (distanceX > 15) {
            this.isClimbing = false;
        }
    }

    checkRopeCollision(ropes) {
        if (this.isClimbing) {
            this.isOnHorizontalRope = false;
            this.currentRope = null;
            return;
        }

        this.isOnHorizontalRope = false;

        for (const rope of ropes) {
            if (rope.type === 'horizontal') {
                // Проверяем, находится ли игрок рядом с веревкой
                const ropeTop = rope.y;
                const ropeBottom = rope.y + 10;
                const playerBottom = this.y + this.height;
                const playerTop = this.y;

                if (playerBottom > ropeTop - 5 && playerTop < ropeBottom + 5 &&
                    this.x + this.width > rope.x && this.x < rope.x + rope.length) {

                    this.isOnHorizontalRope = true;
                    this.currentRope = rope;
                    this.y = rope.y - this.height / 2;
                    this.velocityY = 0;
                    this.ropeProgress = (this.x - rope.x) / rope.length;
                    break;
                }
            }
        }

        if (!this.isOnHorizontalRope) {
            this.currentRope = null;
            this.ropeProgress = 0;
        }
    }

    updateHorizontalRopeMovement() {
        if (!this.currentRope || this.currentRope.type !== 'horizontal') return;

        if (this.velocityX > 0) {
            this.ropeProgress += 0.03;
        } else if (this.velocityX < 0) {
            this.ropeProgress -= 0.03;
        }

        this.ropeProgress = Math.max(0, Math.min(1, this.ropeProgress));
        this.x = this.currentRope.x + (this.currentRope.length * this.ropeProgress);
    }

    checkPlatformCollision(platforms, holes, oldX, oldY) {
        for (const platform of platforms) {
            // Проверяем, есть ли отверстие в платформе
            let hasHole = false;
            for (const hole of holes) {
                if (hole.x >= platform.x && hole.x < platform.x + platform.width &&
                    oldY + this.height <= platform.y &&
                    this.x + this.width > hole.x &&
                    this.x < hole.x + CONFIG.TILE_SIZE) {
                    hasHole = true;
                    break;
                }
            }
            if (hasHole) continue;

            // Столкновение снизу (встаем на платформу)
            if (this.velocityY >= 0 &&
                oldY + this.height <= platform.y &&
                this.y + this.height >= platform.y &&
                this.x + this.width > platform.x + 5 &&
                this.x < platform.x + platform.width - 5) {

                this.y = platform.y - this.height;
                this.velocityY = 0;
                this.isOnHorizontalRope = false;
                this.currentRope = null;
            }

            // Столкновение сверху (ударяемся головой)
            if (this.velocityY < 0 &&
                oldY >= platform.y + platform.height &&
                this.y <= platform.y + platform.height &&
                this.x + this.width > platform.x &&
                this.x < platform.x + platform.width) {

                this.y = platform.y + platform.height;
                this.velocityY = 0;
            }

            // Столкновение сбоку (только если не на лестнице)
            if (!this.isClimbing) {
                if (this.velocityX > 0 &&
                    oldX + this.width <= platform.x &&
                    this.x + this.width >= platform.x &&
                    this.y + this.height > platform.y + 5 &&
                    this.y < platform.y + platform.height - 5) {

                    this.x = platform.x - this.width;
                    this.velocityX = 0;
                }

                if (this.velocityX < 0 &&
                    oldX >= platform.x + platform.width &&
                    this.x <= platform.x + platform.width &&
                    this.y + this.height > platform.y + 5 &&
                    this.y < platform.y + platform.height - 5) {

                    this.x = platform.x + platform.width;
                    this.velocityX = 0;
                }
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#00aaff';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        // Глаза
        ctx.fillStyle = '#ffffff';
        const eyeOffset = this.facingRight ? 5 : -5;
        ctx.fillRect(this.x + this.width/2 - 3 + eyeOffset, this.y + 8, 6, 6);
        ctx.fillRect(this.x + this.width/2 - 3 + eyeOffset, this.y + 18, 6, 6);

        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + this.width/2 - 1 + eyeOffset, this.y + 10, 2, 2);
        ctx.fillRect(this.x + this.width/2 - 1 + eyeOffset, this.y + 20, 2, 2);

        // Отладка: показываем статус лестницы
        if (this.nearLadder) {
            if (this.isClimbing) {
                ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
                ctx.fillRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
                // Рисуем стрелку вверх/вниз
                ctx.fillStyle = '#00ff00';
                ctx.font = '12px Arial';
                ctx.fillText('↑↓', this.x + this.width/2 - 5, this.y - 5);
            } else {
                ctx.fillStyle = 'rgba(255, 165, 0, 0.3)';
                ctx.fillRect(this.x - 2, this.y - 2, this.width + 4, this.height + 4);
                // Подсказка
                ctx.fillStyle = '#ffa500';
                ctx.font = '12px Arial';
                ctx.fillText('↑↓', this.x + this.width/2 - 5, this.y - 5);
            }
        }

        // Отладка: показываем статус веревки
        if (this.isOnHorizontalRope) {
            ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            ctx.fillRect(this.x - 2, this.y - 2, this.width + 4, 4);
        }
    }

    respawn(platforms) {
        if (this.spawnPlatform !== undefined && platforms[this.spawnPlatform]) {
            const platform = platforms[this.spawnPlatform];
            this.x = platform.x + 20;
            this.y = platform.y - this.height;
        }

        this.velocityX = 0;
        this.velocityY = 0;
        this.isOnHorizontalRope = false;
        this.currentRope = null;
        this.ropeProgress = 0;
        this.isClimbing = false;
        this.canClimb = false;
        this.nearLadder = null;
        this.wantsToClimb = false;
        this.climbCooldown = 0;
    }
}
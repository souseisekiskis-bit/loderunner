import { CONFIG } from '../config.js';

export class Enemy {
    constructor(x, y, spawnPlatform) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.TILE_SIZE - 10;
        this.height = CONFIG.TILE_SIZE - 5;
        this.velocityX = CONFIG.ENEMY_SPEED * (Math.random() > 0.5 ? 1 : -1);
        this.velocityY = 0;
        this.spawnPlatform = spawnPlatform;
        this.aiTimer = 0;
    }

    update(platforms, holes, ropes, player) {
        this.velocityY += CONFIG.GRAVITY;

        const oldX = this.x;
        const oldY = this.y;

        this.x += this.velocityX;
        this.y += this.velocityY;

        this.checkPlatformCollision(platforms, holes, oldX, oldY);

        this.aiTimer++;
        if (this.aiTimer > 60 && player) {
            const dx = player.x - this.x;
            if (Math.abs(dx) > 50) {
                this.velocityX = dx > 0 ? CONFIG.ENEMY_SPEED : -CONFIG.ENEMY_SPEED;
            }
            this.aiTimer = 0;
        }

        if (this.x <= 0 || this.x + this.width >= CONFIG.CANVAS_WIDTH) {
            this.velocityX *= -1;
        }
    }

    checkPlatformCollision(platforms, holes, oldX, oldY) {
        for (const platform of platforms) {
            let hasHole = false;
            for (const hole of holes) {
                if (hole.x >= platform.x && hole.x < platform.x + platform.width &&
                    this.y + this.height <= platform.y &&
                    this.x + this.width > hole.x &&
                    this.x < hole.x + CONFIG.TILE_SIZE) {
                    hasHole = true;
                    break;
                }
            }
            if (hasHole) continue;

            if (this.velocityY >= 0 &&
                oldY + this.height <= platform.y &&
                this.y + this.height >= platform.y &&
                this.x + this.width > platform.x + 5 &&
                this.x < platform.x + platform.width - 5) {

                this.y = platform.y - this.height;
                this.velocityY = 0;
            }
        }
    }

    draw(ctx) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = '#ffffff';
        const eyeOffset = this.velocityX >= 0 ? 5 : -5;
        ctx.fillRect(this.x + this.width/2 - 3 + eyeOffset, this.y + 8, 6, 6);
        ctx.fillRect(this.x + this.width/2 - 3 + eyeOffset, this.y + 18, 6, 6);

        ctx.fillStyle = '#000000';
        ctx.fillRect(this.x + this.width/2 - 1 + eyeOffset, this.y + 10, 2, 2);
        ctx.fillRect(this.x + this.width/2 - 1 + eyeOffset, this.y + 20, 2, 2);
    }

    respawn(platforms) {
        if (this.spawnPlatform !== undefined && platforms[this.spawnPlatform]) {
            const platform = platforms[this.spawnPlatform];
            this.x = platform.x + 20;
            this.y = platform.y - this.height;
        } else {
            this.x = 100 + Math.random() * 600;
            this.y = 100;
        }
        this.velocityX = CONFIG.ENEMY_SPEED * (Math.random() > 0.5 ? 1 : -1);
        this.velocityY = 0;
        this.aiTimer = 0;
    }
}
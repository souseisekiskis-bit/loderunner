import { Player } from './entities/Player.js';
import { Enemy } from './entities/Enemy.js';
import { Gold } from './entities/Gold.js';
import { Hole } from './entities/Hole.js';

export class Level {
    constructor(levelData) {
        this.platforms = levelData.platforms || [];
        this.ladders = levelData.ladders || [];
        this.ropes = levelData.ropes || [];
        this.gold = levelData.gold.map(g => new Gold(g.x, g.y)) || [];

        this.enemies = [];
        if (levelData.enemies && levelData.enemies.length > 0) {
            levelData.enemies.forEach(enemyData => {
                this.enemies.push(new Enemy(enemyData.x, enemyData.y, enemyData.spawnPlatform));
            });
        }

        this.player = new Player(
            levelData.playerStart.x,
            levelData.playerStart.y,
            levelData.playerStart.spawnPlatform
        );
        this.holes = [];
    }

    update(deltaTime) {
        this.player.update(this.platforms, this.ladders, this.ropes, this.holes);

        this.enemies.forEach(enemy => {
            enemy.update(this.platforms, this.holes, this.ropes, this.player);
        });

        this.holes = this.holes.filter(hole => hole.update());
    }

    checkGoldCollisions() {
        let collected = false;
        this.gold.forEach(gold => {
            if (gold.checkCollision(this.player)) {
                collected = true;
            }
        });
        return collected;
    }

    checkEnemyCollisions() {
        for (const enemy of this.enemies) {
            if (this.player.x < enemy.x + enemy.width &&
                this.player.x + this.player.width > enemy.x &&
                this.player.y < enemy.y + enemy.height &&
                this.player.y + this.player.height > enemy.y) {
                return true;
            }
        }
        return false;
    }

    createHole(x, y) {
        const hole = new Hole(
            Math.floor(x / 40) * 40,
            Math.floor(y / 40) * 40
        );
        this.holes.push(hole);
    }

    respawnAll() {
        this.player.respawn(this.platforms);
        this.enemies.forEach(enemy => enemy.respawn(this.platforms));
    }

    render(ctx, assets) {
        // Платформы
        this.platforms.forEach((platform, index) => {
            const img = assets.get('platform');
            if (img) {
                ctx.drawImage(img, platform.x, platform.y, platform.width, platform.height);
            } else {
                ctx.fillStyle = '#663300';
                ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

                ctx.fillStyle = '#884513';
                for (let x = platform.x; x < platform.x + platform.width; x += 8) {
                    for (let y = platform.y; y < platform.y + platform.height; y += 8) {
                        if ((x + y) % 16 < 8) {
                            ctx.fillRect(x, y, 4, 4);
                        }
                    }
                }
            }
        });

        // Лестницы - рисуем их с отладочной информацией
        this.ladders.forEach((ladder, index) => {
            const img = assets.get('ladder');
            if (img) {
                ctx.globalAlpha = 0.6;
                ctx.drawImage(img, ladder.x, ladder.y, 20, ladder.height);
                ctx.globalAlpha = 1.0;
            } else {
                // Зеленая лестница для лучшей видимости
                ctx.fillStyle = 'rgba(0, 200, 0, 0.6)';
                ctx.fillRect(ladder.x, ladder.y, 20, ladder.height);

                // Перекладины
                ctx.fillStyle = 'rgba(0, 150, 0, 0.8)';
                for (let y = ladder.y; y < ladder.y + ladder.height; y += 15) {
                    ctx.fillRect(ladder.x, y, 20, 5);
                }
            }

            // Отладочная рамка
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 3]);
            ctx.strokeRect(ladder.x - 5, ladder.y - 5, 30, ladder.height + 10);
            ctx.setLineDash([]);

            // Номер лестницы для отладки
            ctx.fillStyle = '#ffffff';
            ctx.font = '14px Arial';
            ctx.fillText(`L${index}`, ladder.x, ladder.y - 10);
        });

        // Веревки
        this.ropes.forEach(rope => {
            const img = assets.get('rope');
            if (img) {
                for (let x = rope.x; x < rope.x + rope.length; x += 40) {
                    const width = Math.min(40, rope.x + rope.length - x);
                    ctx.drawImage(img, x, rope.y, width, 10);
                }
            } else {
                ctx.fillStyle = '#884513';
                ctx.fillRect(rope.x, rope.y, rope.length, 6);
            }
        });

        // Золото
        this.gold.forEach(gold => {
            gold.draw(ctx, assets);
        });

        // Отверстия
        this.holes.forEach(hole => {
            hole.draw(ctx, assets);
        });

        // Враги
        this.enemies.forEach(enemy => {
            const img = assets.get('enemy');
            if (img) {
                ctx.drawImage(img, enemy.x, enemy.y, enemy.width, enemy.height);
            } else {
                enemy.draw(ctx);
            }
        });

        // Игрок
        const playerImg = assets.get('player');
        if (playerImg) {
            ctx.drawImage(playerImg, this.player.x, this.player.y, this.player.width, this.player.height);
        } else {
            this.player.draw(ctx);
        }

        // Отладочная информация о состоянии игрока
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';

        const statusLines = [
            `Положение: (${Math.round(this.player.x)}, ${Math.round(this.player.y)})`,
            `Скорость: (${this.player.velocityX.toFixed(1)}, ${this.player.velocityY.toFixed(1)})`,
            `Лестница рядом: ${this.player.nearLadder ? 'Да' : 'Нет'}`,
            `На лестнице: ${this.player.isClimbing ? 'Да' : 'Нет'}`,
            `Может лезть: ${this.player.canClimb ? 'Да' : 'Нет'}`
        ];

        statusLines.forEach((line, i) => {
            ctx.fillText(line, 10, 30 + i * 20);
        });
    }
}
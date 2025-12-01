import { CONFIG } from '../config.js';

export class Gold {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.collected = false;
        this.animationFrame = 0;
        this.animationTimer = 0;
    }

    draw(ctx, assetLoader) {
        if (this.collected) return;

        if (assetLoader.isLoaded()) {
            const img = assetLoader.get('gold');
            if (img) {
                this.animationTimer++;
                if (this.animationTimer > 8) {
                    this.animationFrame = (this.animationFrame + 1) % 4;
                    this.animationTimer = 0;
                }

                const size = CONFIG.TILE_SIZE - 10;
                const sx = this.animationFrame * size;

                ctx.drawImage(
                    img,
                    sx, 0, size, size,
                    this.x + 5, this.y + 5, size, size
                );
                return;
            }
        }

        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(this.x + 5, this.y + 5, CONFIG.TILE_SIZE - 10, CONFIG.TILE_SIZE - 10);

        ctx.fillStyle = '#fff';
        ctx.fillRect(this.x + 10, this.y + 10, 5, 5);
    }

    checkCollision(player) {
        if (!this.collected &&
            player.x + player.width > this.x &&
            player.x < this.x + CONFIG.TILE_SIZE &&
            player.y + player.height > this.y &&
            player.y < this.y + CONFIG.TILE_SIZE) {

            this.collected = true;
            return true;
        }
        return false;
    }
}
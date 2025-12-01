import { CONFIG } from '../config.js';

export class Hole {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.timer = CONFIG.HOLE_DURATION;
        this.animationFrame = 0;
    }

    update() {
        this.timer--;
        this.animationFrame = Math.floor((CONFIG.HOLE_DURATION - this.timer) / 30) % 3;
        return this.timer > 0;
    }

    draw(ctx, assetLoader) {
        if (assetLoader.isLoaded()) {
            const img = assetLoader.get('hole');
            if (img) {
                const sx = this.animationFrame * CONFIG.TILE_SIZE;
                ctx.drawImage(
                    img,
                    sx, 0, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE,
                    this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE
                );
                return;
            }
        }

        ctx.fillStyle = '#000';
        ctx.fillRect(this.x, this.y, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
    }
}
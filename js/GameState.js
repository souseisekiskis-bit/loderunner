export class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.level = 1;
        this.goldCollected = 0;
        this.totalGold = 0;
        this.lives = 3;
        this.score = 0;
    }

    setTotalGold(total) {
        this.totalGold = total;
    }

    collectGold() {
        this.goldCollected++;
        this.score += 100;
        return this.goldCollected >= this.totalGold;
    }

    isLevelComplete() {
        return this.goldCollected >= this.totalGold;
    }

    loseLife() {
        this.lives--;
        return this.lives > 0;
    }

    nextLevel() {
        this.level++;
        this.goldCollected = 0;
    }
}
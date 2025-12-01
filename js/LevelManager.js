import { Level } from './Level.js';
import { LEVELS } from './config.js';

export class LevelManager {
    constructor() {
        this.levels = LEVELS;
        this.currentLevelIndex = 0;
    }

    init() {
        console.log('Level manager initialized');
    }

    loadLevel(levelIndex) {
        this.currentLevelIndex = levelIndex;
        return new Level(this.levels[levelIndex]);
    }

    hasNextLevel() {
        return this.currentLevelIndex < this.levels.length - 1;
    }
}
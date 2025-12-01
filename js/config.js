export const CONFIG = {
    TILE_SIZE: 40,
    PLAYER_SPEED: 3,
    ENEMY_SPEED: 1.5,
    GRAVITY: 0.5,
    HOLE_DURATION: 150,
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600
};

export const LEVELS = [
    {
        platforms: [
            {x: 0, y: 560, width: 800, height: 40},
            {x: 0, y: 400, width: 320, height: 20},
            {x: 480, y: 400, width: 320, height: 20},
            {x: 160, y: 280, width: 480, height: 20},
            {x: 0, y: 160, width: 320, height: 20},
            {x: 480, y: 160, width: 320, height: 20}
        ],
        ladders: [
            {x: 320, y: 400, height: 160},
            {x: 480, y: 280, height: 120},
            {x: 160, y: 160, height: 120},
            {x: 640, y: 160, height: 120}
        ],
        ropes: [
            {x: 320, y: 380, length: 160, type: 'horizontal'},
            {x: 160, y: 260, length: 320, type: 'horizontal'}
        ],
        gold: [
            {x: 80, y: 120},
            {x: 240, y: 120},
            {x: 560, y: 120},
            {x: 720, y: 120},
            {x: 160, y: 240},
            {x: 400, y: 240},
            {x: 640, y: 240},
            {x: 320, y: 360},
            {x: 560, y: 360}
        ],
        enemies: [
            {x: 400, y: 120, spawnPlatform: 4},
            {x: 600, y: 120, spawnPlatform: 5}
        ],
        playerStart: {x: 40, y: 520, spawnPlatform: 0}
    }
];
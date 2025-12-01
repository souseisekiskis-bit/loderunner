export class AssetManager {
    constructor() {
        this.assets = new Map();
        this.loaded = false;
        this.errors = new Map();
    }

    async loadAll() {
        try {
            const assetManifest = {
                sprites: {
                    player: './assets/sprites/characters/player.png',
                    enemy: './assets/sprites/characters/enemy.png',
                    platform: './assets/sprites/environment/platform.png',
                    ladder: './assets/sprites/environment/ladder.png',
                    gold: './assets/sprites/environment/gold.png',
                    hole: './assets/sprites/environment/hole.png',
                    background: './assets/sprites/ui/background.png'
                }
            };

            const loadPromises = [];

            // Загрузка спрайтов
            for (const [name, path] of Object.entries(assetManifest.sprites)) {
                loadPromises.push(this.loadImage(name, path));
            }

            await Promise.all(loadPromises);
            console.log('All assets loaded successfully:', this.assets);
            this.loaded = true;
        } catch (error) {
            console.error('Error loading assets:', error);
            this.loaded = true; // Все равно продолжаем без текстур
        }
    }

    loadImage(name, src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                console.log(`Loaded: ${name} from ${src}`);
                this.assets.set(name, img);
                resolve(img);
            };
            img.onerror = (err) => {
                console.warn(`Failed to load: ${name} from ${src}`);
                this.errors.set(name, src);
                // Создаем placeholder вместо ошибки
                this.createPlaceholder(name);
                resolve(null);
            };
            img.src = src;
        });
    }

    createPlaceholder(name) {
        // Создаем цветной placeholder
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        let color = '#666666';
        let width = 40, height = 40;

        switch(name) {
            case 'player':
                color = '#00aaff';
                width = 30; height = 35;
                break;
            case 'enemy':
                color = '#ff0000';
                width = 30; height = 35;
                break;
            case 'platform':
                color = '#663300';
                width = 40; height = 20;
                break;
            case 'ladder':
                color = '#999999';
                width = 20; height = 40;
                break;
            case 'gold':
                color = '#ffcc00';
                width = 30; height = 30;
                break;
            case 'hole':
                color = '#000000';
                width = 40; height = 40;
                break;
            case 'background':
                color = '#000000';
                width = 800; height = 600;
                break;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);

        // Добавляем текст для отладки
        if (name !== 'background') {
            ctx.fillStyle = '#ffffff';
            ctx.font = '8px Arial';
            ctx.fillText(name, 2, height - 2);
        }

        const img = new Image();
        img.src = canvas.toDataURL();
        this.assets.set(name, img);

        console.log(`Created placeholder for: ${name}`);
    }

    get(name) {
        return this.assets.get(name);
    }

    isLoaded() {
        return this.loaded;
    }

    hasError(name) {
        return this.errors.has(name);
    }
}
export class AssetManager {
    constructor() {
        this.assets = new Map();
        this.loaded = false;
        this.assetPromises = [];
    }

    async loadAll() {
        console.log('Loading assets...');

        // Массив для загрузки пользовательских текстур
        const customAssets = [
            { name: 'player', url: 'assets/player.png' },
            { name: 'enemy', url: 'assets/enemy.png' },
            { name: 'platform', url: 'assets/platform.png' },
            { name: 'ladder', url: 'assets/ladder.png' },
            { name: 'rope', url: 'assets/rope.png' },
            { name: 'gold', url: 'assets/gold.png' },
            { name: 'hole', url: 'assets/hole.png' }
        ];

        // Пытаемся загрузить пользовательские текстуры
        for (const asset of customAssets) {
            this.assetPromises.push(this.loadImage(asset.name, asset.url));
        }

        // Ждем загрузки всех изображений
        await Promise.all(this.assetPromises.map(p => p.catch(e => {
            console.warn(`Could not load ${e.name}: ${e.message}`);
            return null;
        })));

        // Создаем placeholder для отсутствующих текстур
        this.createPlaceholders();

        this.loaded = true;
        console.log('Assets loaded');
        return;
    }

    async loadImage(name, url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                console.log(`Loaded: ${name}`);
                this.assets.set(name, img);
                resolve(img);
            };
            img.onerror = () => {
                console.log(`Failed to load: ${name}`);
                reject(new Error(`Failed to load ${name} from ${url}`));
            };
            img.src = url;
        });
    }

    createPlaceholders() {
        const placeholders = ['player', 'enemy', 'platform', 'ladder', 'rope', 'gold', 'hole'];

        placeholders.forEach(name => {
            if (!this.assets.has(name)) {
                this.createPlaceholder(name);
            }
        });
    }

    createPlaceholder(name) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        let color = '#666666';
        let width = 40, height = 40;

        switch(name) {
            case 'player': color = '#00aaff'; width = 30; height = 35; break;
            case 'enemy': color = '#ff0000'; width = 30; height = 35; break;
            case 'platform': color = '#663300'; width = 40; height = 20; break;
            case 'ladder': color = '#999999'; width = 20; height = 40; break;
            case 'rope': color = '#8B4513'; width = 40; height = 10; break;
            case 'gold': color = '#ffcc00'; width = 30; height = 30; break;
            case 'hole': color = '#000000'; width = 40; height = 40; break;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);

        // Добавляем простую графику для отличия
        if (name === 'player') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(10, 8, 6, 6);
            ctx.fillRect(10, 18, 6, 6);
        } else if (name === 'enemy') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(10, 8, 6, 6);
            ctx.fillRect(10, 18, 6, 6);
        } else if (name === 'gold') {
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(10, 10, 10, 10);
        }

        const img = new Image();
        img.src = canvas.toDataURL();
        this.assets.set(name, img);
    }

    get(name) {
        if (!this.assets.has(name)) {
            this.createPlaceholder(name);
        }
        return this.assets.get(name);
    }

    isLoaded() {
        return this.loaded;
    }
}
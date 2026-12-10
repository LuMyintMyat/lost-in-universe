
import Phaser from 'phaser';
import { loadLeaderboard } from './leaderboard.js';
import { API_BASE_URL } from './api.js';

const DEFAULT_AUDIO_SETTINGS = { gameVolume: 100, musicVolume: 25 };
const clampVolume = (value, fallback) => {
    const volume = Number(value);
    return Number.isFinite(volume) ? Math.max(0, Math.min(100, volume)) : fallback;
};

try {
    const savedAudioSettings = JSON.parse(localStorage.getItem('lostInUniverseAudioSettings') || '{}');
    window.gameAudioSettings = {
        gameVolume: clampVolume(savedAudioSettings.gameVolume, DEFAULT_AUDIO_SETTINGS.gameVolume),
        musicVolume: clampVolume(savedAudioSettings.musicVolume, DEFAULT_AUDIO_SETTINGS.musicVolume)
    };
} catch {
    window.gameAudioSettings = { ...DEFAULT_AUDIO_SETTINGS };
}

class SpaceGame extends Phaser.Scene {

    constructor() {
        super('SpaceGame');
    }
     
preload() {
    this.load.on('loaderror', (file) => {
    console.log('LOAD ERROR:', file.key, file.src);
});

    // Game Assets
    this.load.image('spaceship', '/assets/spaceship.png');
    // Boss Ship
this.load.image('boss', '/assets/boss.png');
this.load.image('phase2Boss', '/assets/phase2-boss.png');
    // Brown Asteroids
this.load.image('meteorBrown_big1', '/assets/meteorBrown_big1.png');
this.load.image('meteorBrown_big2', '/assets/meteorBrown_big2.png');
this.load.image('meteorBrown_big3', '/assets/meteorBrown_big3.png');
this.load.image('meteorBrown_big4', '/assets/meteorBrown_big4.png');

this.load.image('meteorBrown_med1', '/assets/meteorBrown_med1.png');
this.load.image('meteorBrown_med3', '/assets/meteorBrown_med3.png');

this.load.image('meteorBrown_small1', '/assets/meteorBrown_small1.png');
this.load.image('meteorBrown_small2', '/assets/meteorBrown_small2.png');

this.load.image('meteorBrown_tiny1', '/assets/meteorBrown_tiny1.png');
this.load.image('meteorBrown_tiny2', '/assets/meteorBrown_tiny2.png');

// Enemy Spaceships
this.load.image('enemyGreen1', '/assets/enemyGreen1.png');
this.load.image('enemyGreen2', '/assets/enemyGreen2.png');
this.load.image('enemyGreen3', '/assets/enemyGreen3.png');
this.load.image('enemyGreen4', '/assets/enemyGreen4.png');
this.load.image('enemyGreen5', '/assets/enemyGreen5.png');
// Red Enemy Spaceships
this.load.image('enemyRed1', '/assets/enemyRed1.png');
this.load.image('enemyRed2', '/assets/enemyRed2.png');
this.load.image('enemyRed3', '/assets/enemyRed3.png');
this.load.image('enemyRed4', '/assets/enemyRed4.png');
this.load.image('enemyRed5', '/assets/enemyRed5.png');
// Grey Asteroids
this.load.image('meteorGrey_big1', '/assets/meteorGrey_big1.png');
this.load.image('meteorGrey_big2', '/assets/meteorGrey_big2.png');
this.load.image('meteorGrey_big3', '/assets/meteorGrey_big3.png');
this.load.image('meteorGrey_big4', '/assets/meteorGrey_big4.png');

this.load.image('meteorGrey_med1', '/assets/meteorGrey_med1.png');
this.load.image('meteorGrey_med2', '/assets/meteorGrey_med2.png');

this.load.image('meteorGrey_small1', '/assets/meteorGrey_small1.png');
this.load.image('meteorGrey_small2', '/assets/meteorGrey_small2.png');

this.load.image('meteorGrey_tiny1', '/assets/meteorGrey_tiny1.png');
this.load.image('meteorGrey_tiny2', '/assets/meteorGrey_tiny2.png');
    this.load.image('engineFlame', '/assets/engine-flame.png');
    ;
// Explosion frames
for (let i = 0; i <= 19; i++) {
    const number = String(i).padStart(2, '0');

    this.load.image(
        `fire${number}`,
        `/assets/fire${number}.png`
    )
}
console.log('PRELOAD STARTED');

this.load.on('loadstart', () => {
    console.log('ASSET LOADING STARTED');
});

this.load.on('filecomplete', (key, type) => {
    console.log('FILE LOADED:', key, type);
});

this.load.on('loaderror', (file) => {
    console.log('FILE LOAD ERROR:', file.key, file.src);
});

this.load.audio('laserSound', '/assets/laser.mp3');
this.load.audio('enemyLaserSound', '/assets/enemy-laser.mp3');
// Background Music
this.load.audio('backgroundMusic', '/assets/background-music.mp3');
// Boss Warning Alarm
this.load.audio('bossAlarm', '/assets/boss-alarm.wav');
this.load.on('filecomplete', (key, type) => {
    if (key === 'laserSound') {
        console.log('LASER AUDIO FILE LOADED:', key, type);
    }
});

this.load.on('complete', () => {
    console.log(
        'AUDIO CACHE CHECK:',
        this.cache.audio.exists('laserSound')
    );
});
}

    
create() {


    console.log('Audio Context:', this.sound.context?.state);
console.log('Sound Manager:', this.sound.constructor.name);
console.log('Audio Cache:', this.cache.audio.exists('laserSound'));

    console.log('Laser Sound Loaded:', this.cache.audio.exists('laserSound'));
    // Game variables
    this.isGameOver = false;
    this.isPausedByButton = false;
    this.pauseOverlay = null;
    const pauseButton = document.getElementById('pauseGameButton');
    const resumeButton = document.getElementById('resumeGameButton');
    const pauseMenuOverlay = document.getElementById('pauseMenuOverlay');
    const gameScreen = document.getElementById('gameScreen');
    const introScreen = document.getElementById('introScreen');
    const pauseSettingsButton = document.getElementById('pauseSettingsButton');
    const resumePausedGameButton = document.getElementById('resumePausedGameButton');
    const exitToMenuButton = document.getElementById('exitToMenuButton');
    if (pauseButton && resumeButton) {
        pauseButton.hidden = true;
        resumeButton.hidden = true;

        const pauseGame = () => {
            if (!this.isGameStarted || this.isGameOver || this.isPausedByButton) return;

            this.isPausedByButton = true;
            pauseButton.hidden = true;
            resumeButton.hidden = true;
            pauseMenuOverlay.hidden = false;
            this.pausedMusic = Boolean(this.backgroundMusic?.isPlaying);
            if (this.pausedMusic) this.backgroundMusic.pause();
            this.scene.pause();
        };

        const resumeGame = () => {
            if (!this.isPausedByButton) return;

            this.isPausedByButton = false;
            pauseMenuOverlay.hidden = true;
            resumeButton.hidden = true;
            pauseButton.hidden = false;
            this.scene.resume();
            if (this.pausedMusic) this.backgroundMusic.resume();
            this.pausedMusic = false;
        };

        pauseButton.onclick = pauseGame;
        resumeButton.onclick = resumeGame;
        resumePausedGameButton.onclick = resumeGame;
        pauseSettingsButton.onclick = () => openSettings(true);

        exitToMenuButton.onclick = () => {
            if (!this.isPausedByButton) return;

            this.isPausedByButton = false;
            this.pausedMusic = false;
            pauseMenuOverlay.hidden = true;
            document.getElementById('settingsOverlay').hidden = true;
            closeSettingsToPauseMenu = false;
            pauseButton.hidden = true;
            resumeButton.hidden = true;
            gameScreen.hidden = true;
            introScreen.hidden = false;
            this.sound.stopAll();
            this.scene.restart();
        };

        const handleEnterPause = (event) => {
            if (event.code !== 'Enter' || event.repeat || !this.isGameStarted || this.isGameOver) return;
            if (!document.getElementById('settingsOverlay').hidden) return;

            event.preventDefault();
            if (this.isPausedByButton) {
                resumeGame();
            } else {
                pauseGame();
            }
        };

        window.addEventListener('keydown', handleEnterPause);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', handleEnterPause);
        });
    }
    // Game Start State
this.isGameStarted = false;
    // Background Music
this.backgroundMusic = this.sound.add('backgroundMusic', {
    loop: true,
    volume: window.gameAudioSettings.musicVolume / 100
});

this.musicStarted = false;
// Main Menu
this.mainMenu = this.add.container(0, 0);
this.mainMenu.setDepth(200);

// Dark Background
const menuBackground = this.add.rectangle(
    400, 300, 800, 600, 0x020817, 0.95
);

// Game Title
const gameTitle = this.add.text(
    400, 190,
    'LOST IN UNIVERSE',
    {
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#00ffff',
        stroke: '#003344',
        strokeThickness: 6
    }
).setOrigin(0.5);

// Subtitle
const menuSubtitle = this.add.text(
    400, 250,
    'SURVIVE THE UNIVERSE',
    {
        fontSize: '18px',
        color: '#ffffff',
        letterSpacing: 4
    }
).setOrigin(0.5);

// PLAY NOW Button Background
const playButton = this.add.rectangle(
    400, 370, 220, 65, 0x003f55
);

playButton.setStrokeStyle(2, 0x00ffff);
playButton.setInteractive({ useHandCursor: true });

// PLAY NOW Text
const playText = this.add.text(
    400, 370,
    'PLAY NOW',
    {
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#00ffff'
    }
).setOrigin(0.5);

playText.setInteractive({ useHandCursor: true });

// Add everything to Menu
this.mainMenu.add([
    menuBackground,
    gameTitle,
    menuSubtitle,
    playButton,
    playText
]);
// PLAY NOW Button Action
playButton.on('pointerdown', () => this.startGame());

// Start music after first user interaction
const startBackgroundMusic = () => {

    if (this.musicStarted || this.isGameOver) return;

    this.musicStarted = true;

    this.sound.context.resume().then(() => {
        if (!this.isGameOver) {
            this.backgroundMusic.play();
        }
    });

};

this.input.once('pointerdown', startBackgroundMusic);
this.input.keyboard.once('keydown', startBackgroundMusic);
    this.asteroids = [];
    this.speed = 300;
    this.lasers = [];
    this.engineParticles = [];
    this.survivalTime = 0;
    this.score = 0;
    this.runTokenPromise = Promise.resolve(null);
    // Boss Variables
    this.boss = null;
    this.bossHP = 30;
    this.bossMaxHP = 30;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.isPhase2Boss = false;
    this.bossWarningStarted = false
    // PHASE 2 VARIABLES
    this.phase2Started = false;
    this.phase2WaveCount = 0;
    this.nextPhase2WaveTime = 0;
this.phase2BossWarningStarted = false;
this.phase2BossSpawned = false;
// Boss Attack Variables
this.bossBullets = [];
this.bossLastBulletAttack = 0;
this.healthPickup = null;

// Player Lives
this.playerLives = 5;
this.isInvulnerable = false;


    // Enemy Spaceship Variables
    this.enemies = [];
    this.enemyBullets = [];
   this.nextEnemySpawnTime = 20;
   
    // =================================
    // LIVE GALAXY BACKGROUND
    // =================================

    // Deep Space Base
    this.add.rectangle(
        400, 300, 800, 600, 0x020617
    ).setDepth(-20);

    // Glowing Nebula Layers
    const nebulaSettings = [
        { x: 150, y: 180, color: 0x6633ff },
        { x: 650, y: 300, color: 0x0066ff },
        { x: 400, y: 100, color: 0xff2299 },
        { x: 350, y: 480, color: 0x9933ff }
    ];

    nebulaSettings.forEach((n, index) => {

        const glow = this.add.circle(
            n.x,
            n.y,
            110,
            n.color,
            0.10
        );

        glow.setDepth(-19);

        this.tweens.add({
            targets: glow,
            alpha: { from: 0.04, to: 0.16 },
            scale: { from: 0.8, to: 1.5 },
            duration: 3500 + index * 700,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Outer Glow
        const outerGlow = this.add.circle(
            n.x,
            n.y,
            160,
            n.color,
            0.04
        );

        outerGlow.setDepth(-20);

        this.tweens.add({
            targets: outerGlow,
            alpha: { from: 0.02, to: 0.09 },
            scale: { from: 0.9, to: 1.4 },
            duration: 5000 + index * 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    });

    // Twinkling Stars
    this.backgroundStars = [];

    for (let i = 0; i < 120; i++) {

        const star = this.add.circle(
            Phaser.Math.Between(0, 800),
            Phaser.Math.Between(0, 600),
            Phaser.Math.Between(1, 2),
            0xffffff
        );

        star.setDepth(-10);

        this.backgroundStars.push(star);

        this.tweens.add({
            targets: star,
            alpha: {
                from: 0.15,
                to: 1
            },
            duration: Phaser.Math.Between(800, 2500),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
            delay: Phaser.Math.Between(0, 2000)
        });
    }


    // =================================
    // COLORFUL COSMIC GLOW
    // =================================

    const cosmicColors = [
        0xff00cc, // Pink
        0x6600ff, // Purple
        0x0088ff, // Blue
        0x00ffff, // Cyan
        0xff6600, // Orange
        0x00ff99  // Green
    ];

    this.cosmicGlows = [];

    cosmicColors.forEach((color, index) => {

        const glow = this.add.circle(
            70 + index * 125,
            Phaser.Math.Between(100, 500),
            75,
            color,
            0.12
        );

        glow.setDepth(-18);

        this.cosmicGlows.push(glow);

        this.tweens.add({
            targets: glow,
            alpha: {
                from: 0.04,
                to: 0.22
            },
            scale: {
                from: 0.7,
                to: 1.6
            },
            x: glow.x + 35,
            y: glow.y - 25,
            duration: 5000 + index * 600,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    });


    // =================================
    // MOVING SPACE DUST
    // =================================

    this.spaceDust = [];

    for (let i = 0; i < 65; i++) {

        const dust = this.add.circle(
            Phaser.Math.Between(0, 800),
            Phaser.Math.Between(0, 600),
            Phaser.Math.Between(1, 3),
            Phaser.Utils.Array.GetRandom([
                0xffffff,
                0x00ffff,
                0xff66ff,
                0x9966ff,
                0x66ccff
            ]),
            Phaser.Math.FloatBetween(0.3, 0.9)
        );

        dust.setDepth(-8);

        dust.speed = Phaser.Math.Between(15, 65);

        this.spaceDust.push(dust);
    }

    // =================================
    // SHOOTING STARS
    // =================================

    this.time.addEvent({
        delay: 1800,
        loop: true,

        callback: () => {

            const shootingStar = this.add.line(
                Phaser.Math.Between(100, 750),
                Phaser.Math.Between(0, 350),
                0, 0,
                -70, 0,
                0x99ddff,
                0.9
            );

            shootingStar.setLineWidth(2);
            shootingStar.setRotation(
                Phaser.Math.DegToRad(35)
            );

            shootingStar.setDepth(-7);

            this.tweens.add({
                targets: shootingStar,
                x: shootingStar.x + 220,
                y: shootingStar.y + 150,
                alpha: 0,
                duration: 1000,
                ease: 'Sine.easeIn',
                onComplete: () => {
                    shootingStar.destroy();
                }
            });

        }
    });
// PARALLAX GALAXY CLOUDS
this.parallaxClouds = [];

const cloudSettings = [
    { x: 100, y: 150, color: 0x6600ff, size: 190, speed: 18000 },
    { x: 650, y: 250, color: 0x0066ff, size: 220, speed: 24000 },
    { x: 350, y: 480, color: 0xff00cc, size: 170, speed: 30000 },
    { x: 750, y: 520, color: 0x00ccff, size: 200, speed: 22000 }
];

cloudSettings.forEach((cloud, index) => {
    const layer = this.add.circle(
        cloud.x,
        cloud.y,
        cloud.size,
        cloud.color,
        0.07
    );

    layer.setDepth(-17);

    this.parallaxClouds.push(layer);

    this.tweens.add({
        targets: layer,
        x: cloud.x + (index % 2 === 0 ? 100 : -100),
        y: cloud.y + (index % 2 === 0 ? -60 : 60),
        alpha: { from: 0.03, to: 0.12 },
        scale: { from: 0.8, to: 1.3 },
        duration: cloud.speed,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
    });
});


    // Spaceship
    this.ship = this.add.image(400, 500, 'spaceship');
    this.ship.setDisplaySize(65, 65);
    this.ship.setDepth(5);

    // Engine Flame
this.engineFlame = this.add.image(
    this.ship.x,
    this.ship.y + 35,
    'engineFlame'
);

this.engineFlame.setDisplaySize(18, 35);
this.engineFlame.setDepth(4);


    // Keyboard Controls
    this.cursors = this.input.keyboard.createCursorKeys();
    // Spacebar Shooting Control
this.fireKey = this.input.keyboard.addKey(
    Phaser.Input.Keyboard.KeyCodes.SPACE
);
    // Score HUD
    this.scoreText = this.add.text(
        20, 20,
        'SCORE: 0',
        {
            fontSize: '22px',
            color: '#00ffff',
            fontStyle: 'bold'
        }
    ).setDepth(6);

    // Timer HUD
    this.timerText = this.add.text(
        650, 20,
        'TIME: 0s',
        {
            fontSize: '22px',
            color: '#ffffff',
            fontStyle: 'bold'
        }
    ).setDepth(6);
    // Player Health HUD: five heart icons
    this.heartIcons = Array.from({ length: this.playerLives }, (_, index) =>
        this.add.graphics()
            .setPosition(20 + index * 34, 80)
            .setDepth(100)
    );
    this.heartIcons.forEach((heart) => this.drawPixelHeart(heart, true));

    // Asteroid spawning
    this.asteroidTimer = this.time.addEvent({
        delay: 900,
        callback: this.spawnAsteroid,
        callbackScope: this,
        loop: true
        
    });
    // Create Explosion Animation
const explosionFrames = [];

for (let i = 0; i <= 19; i++) {
    const number = String(i).padStart(2, '0');

    explosionFrames.push({
        key: `fire${number}`
    });
}

this.anims.create({
    key: 'asteroidExplosion',
    frames: explosionFrames,
    frameRate: 24,
    repeat: 0
});

if (window.startGameRequested) {
    window.startGameRequested = false;
    this.startGame();
}
}

startGame() {

    if (this.isGameStarted || this.isGameOver) return;

    // Keep the submitted name on the scene for the entire run.
    this.playerName = window.currentPlayerName || this.playerName || '';
    this.isGameStarted = true;
    this.runTokenError = null;
    this.runTokenPromise = fetch(`${API_BASE_URL}/runs`, { method: 'POST' })
        .then(async (response) => {
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(result.message || `Backend run verification failed (HTTP ${response.status}). Deploy the backend with POST /runs enabled.`);
            }
            if (!result.run_token) throw new Error('Backend did not return a game run token. Check the backend deployment.');
            return result.run_token;
        })
        .catch((error) => {
            console.error('Create Game Run Error:', error);
            this.runTokenError = error.message;
            return null;
        });

    const pauseButton = document.getElementById('pauseGameButton');
    if (pauseButton) pauseButton.hidden = false;

    if (this.mainMenu) {
        this.mainMenu.destroy();
        this.mainMenu = null;
    }

    if (!this.musicStarted) {
        this.musicStarted = true;
        this.sound.context.resume().then(() => {
            if (!this.isGameOver) this.backgroundMusic.play();
        });
    }
}

spawnAsteroid() {
    if (this.isGameOver) return;

    // No Asteroids after Boss Defeat
    if (this.phase2Started || this.bossDefeated) return;

    if (this.enemies && this.enemies.length > 0) return;
    if (this.boss && this.boss.active) return;

    const x = Phaser.Math.Between(30, 770);

    const asteroidTypes = [
    { key: 'meteorBrown_big1', size: 65, rotation: 1 },
    { key: 'meteorBrown_big2', size: 65, rotation: 0.02 },
    { key: 'meteorBrown_med1', size: 45, rotation: -0.08 },
    { key: 'meteorBrown_small1', size: 30, rotation: 0 },
    { key: 'meteorGrey_big1', size: 95, rotation: 0.05 },
    { key: 'meteorGrey_med1', size: 45, rotation: -0.05 }
];
    

    const selected = Phaser.Utils.Array.GetRandom(asteroidTypes);

    const asteroid = this.add.image(x, -50, selected.key);

    asteroid.setDisplaySize(selected.size, selected.size);
    asteroid.setDepth(4);

    asteroid.rotationSpeed = selected.rotation;

    const difficulty = Math.floor(this.survivalTime / 10);

    asteroid.fallSpeed =
        Phaser.Math.Between(150, 300) + (difficulty * 30);

    this.asteroids.push(asteroid);
}

// Spawn Enemy Spaceships

spawnEnemyWave() {

    if (this.isGameOver) return;

    // Enemy Count
    let enemyCount;

    if (this.phase2Started) {
        enemyCount = 5;
        this.phase2WaveCount++;

    } else {
        enemyCount = Phaser.Math.Between(3, 4);
    }

    // Remove All Existing Asteroids
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
        this.asteroids[i].destroy();
    }

    this.asteroids = [];

    // Green Enemy Types
    const greenEnemyTypes = [
        'enemyGreen1',
        'enemyGreen2',
        'enemyGreen3',
        'enemyGreen4',
        'enemyGreen5'
    ];

    // Red Enemy Types
    const redEnemyTypes = [
        'enemyRed1',
        'enemyRed2',
        'enemyRed3',
        'enemyRed4',
        'enemyRed5'
    ];

    const enemyTypes = this.phase2Started ? redEnemyTypes : greenEnemyTypes;

    for (let i = 0; i < enemyCount; i++) {

        const x = Phaser.Math.Between(80, 720);

        const enemyType = Phaser.Utils.Array.GetRandom(enemyTypes);

        const enemy = this.add.image(
            x,
            -50 - (i * 80),
            enemyType
        );

        enemy.setDisplaySize(65, 65);
        enemy.setDepth(5);

        // Enemy Health: 3 Hits
        enemy.health = 3;

        enemy.fireCooldown = Phaser.Math.Between(1000, 2000);
        enemy.lastFired = 0;
        enemy.speed = Phaser.Math.Between(50, 60);

        this.enemies.push(enemy);
    }
}


// Spawn Boss
// Boss Warning
startBossWarning(message = '⚠ BOSS INCOMING ⚠') {

    console.log('BOSS WARNING!');

    this.bossWarningText = this.add.text(
        400,
        300,
        message,
        {
            fontSize: '32px',
            color: '#ff0000',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 3
        }
    );

    this.bossWarningText.setOrigin(0.5);
    this.bossWarningText.setDepth(100);

    this.tweens.add({
        targets: this.bossWarningText,
        alpha: 0.2,
        duration: 250,
        yoyo: true,
        repeat: 9
    });

    this.time.addEvent({
        delay: 1000,
        repeat: 4,
        callback: () => {
            if (this.cache.audio.exists('bossAlarm')) {
                this.sound.play('bossAlarm', { volume: 0.7 * window.gameAudioSettings.gameVolume / 100 });
            }
        }
    });

    this.time.delayedCall(5000, () => {
        if (this.bossWarningText) {
            this.bossWarningText.destroy();
            this.bossWarningText = null;
        }
    });

}

// BOSS DEFEATED - START PHASE 2
handleBossDefeated() {

    if (this.bossDefeated || this.isGameOver) return;

    const wasPhase2Boss = this.isPhase2Boss;
    const bossDropPosition = this.boss && this.boss.active
        ? { x: this.boss.x, y: this.boss.y }
        : { x: 400, y: 150 };
    this.bossDefeated = true;
    this.isPhase2Boss = false;

    // Destroy Boss
    if (this.boss && this.boss.active) {
        this.createExplosion(this.boss.x, this.boss.y);
        this.boss.destroy();
        this.boss = null;
    }

    // Remove Boss HP Bar
    if (this.bossHPBarBg) {
        this.bossHPBarBg.destroy();
        this.bossHPBarBg = null;
    }

    if (this.bossHPBar) {
        this.bossHPBar.destroy();
        this.bossHPBar = null;
    }

    if (this.bossHPText) {
        this.bossHPText.destroy();
        this.bossHPText = null;
    }

    // Remove Boss Bullets
    if (this.bossBullets) {
        this.bossBullets.forEach(bullet => bullet.destroy());
        this.bossBullets = [];
    }

    // Stop Asteroid Timer
    if (this.asteroidTimer) {
        this.asteroidTimer.remove();
        this.asteroidTimer = null;
    }

    // Remove All Remaining Asteroids
    if (this.asteroids) {
        this.asteroids.forEach(asteroid => asteroid.destroy());
        this.asteroids = [];
    }

    // Hide Decorative Background Asteroids
    if (this.backgroundAsteroids) {
        this.backgroundAsteroids.forEach(asteroid => {
            asteroid.setVisible(false);
        });
    }

    // The first boss drops one collectible health heart.
    if (!wasPhase2Boss) {
        this.spawnHealthPickup(bossDropPosition.x, bossDropPosition.y);
    }

    console.log('BOSS DEFEATED!');

    if (wasPhase2Boss) {
        const phase2BossDefeatedText = this.add.text(
            400, 260, 'PHASE 2 BOSS DEFEATED!',
            {
                fontSize: '34px',
                fontStyle: 'bold',
                color: '#00ffcc',
                stroke: '#003333',
                strokeThickness: 6
            }
        ).setOrigin(0.5).setDepth(100);

        this.time.delayedCall(2000, () => phase2BossDefeatedText.destroy());
        return;
    }

    // Victory Message
    const victoryText = this.add.text(
        400, 250, 'VICTORY!',
        {
            fontSize: '64px',
            fontStyle: 'bold',
            color: '#00ffcc',
            stroke: '#003333',
            strokeThickness: 8
        }
    ).setOrigin(0.5).setDepth(100);

    const victorySubtitle = this.add.text(
        400, 315, 'BOSS DESTROYED',
        {
            fontSize: '22px',
            fontStyle: 'bold',
            color: '#ffffff'
        }
    ).setOrigin(0.5).setDepth(100);

    // Show Phase 2 after Victory
    this.time.delayedCall(2000, () => {

        victoryText.destroy();
        victorySubtitle.destroy();

        if (this.isGameOver) return;

        const phaseText = this.add.text(
            400, 250, 'PHASE 2',
            {
                fontSize: '64px',
                fontStyle: 'bold',
                color: '#ff3366',
                stroke: '#330011',
                strokeThickness: 8
            }
        ).setOrigin(0.5).setDepth(100);

        const subtitle = this.add.text(
            400, 315, 'ENEMY ASSAULT!',
            {
                fontSize: '24px',
                fontStyle: 'bold',
                color: '#ffffff'
            }
        ).setOrigin(0.5).setDepth(100);

        this.time.delayedCall(1200, () => {

            phaseText.destroy();
            subtitle.destroy();

            if (this.isGameOver) return;

            // Start Phase 2
            this.phase2Started = true;
            this.phase2WaveCount = 0;
            this.phase2StartTime = this.time.now;
            this.phase2BossWarningStarted = false;
            this.phase2BossSpawned = false;

            // Phase 2 starts with a five-ship red wave.
            this.spawnEnemyWave();
            this.nextPhase2WaveTime = this.time.now + 10000;

            console.log('PHASE 2 STARTED!');
        });
    });
}

// Spawn Boss
spawnBoss(textureKey = 'boss', scale = 0.23) {



    console.log('BOSS INCOMING!');
    // Clear Existing Enemies
this.enemies.forEach((enemy) => {
    enemy.destroy();
});

this.enemies = [];

// Clear Existing Enemy Bullets
this.enemyBullets.forEach((bullet) => {
    bullet.destroy();
});

this.enemyBullets = [];

    // Create Boss Ship
    this.boss = this.add.image(
    400,
    -150,
    textureKey
);

    this.boss.setScale(scale);
    this.boss.setDepth(5);
    

    // Boss HP
    this.bossMaxHP = 30;
    this.bossHP = this.bossMaxHP;
    // Boss HP Bar Background
this.bossHPBarBg = this.add.rectangle(
    400,
    35,
    304,
    18,
    0x333333
);

this.bossHPBarBg.setStrokeStyle(2, 0xffffff);
this.bossHPBarBg.setDepth(20);

// Boss HP Bar
this.bossHPBar = this.add.rectangle(
    400,
    35,
    300,
    14, 
    0xff0000
);

this.bossHPBar.setOrigin(0.5, 0.5);
this.bossHPBar.setDepth(21);

// Boss HP Text
this.bossHPText = this.add.text(
    400,
    55,
    `BOSS HP: ${this.bossHP} / ${this.bossMaxHP}`,
    {
        fontSize: '14px',
        color: '#ffffff',
        fontStyle: 'bold'
    }
);

this.bossHPText.setOrigin(0.5);
this.bossHPText.setDepth(21);

    // Boss Entrance Movement
this.tweens.add({
    targets: this.boss,
    y: 130,
    duration: 2000,
    ease: 'Power2',
    onComplete: () => {

        // Start Boss Horizontal Movement
        this.boss.x = this.isPhase2Boss ? 230 : 150;

        this.tweens.add({
            targets: this.boss,
            x: this.isPhase2Boss ? 570 : 650,
            duration: 6000,
            ease: 'Sine.InOut',
            yoyo: true,
            repeat: -1
        });

    }
});

}
   
// Boss Double Side Laser Attack
shootBossBullets() {

    if (!this.boss || !this.boss.active) return;

    // Left and Right Laser Positions
    const bulletPositions = [-70, -35, 0, 35, 70];

    bulletPositions.forEach((offset) => {

        const bullet = this.add.circle(
            this.boss.x + offset,
            this.boss.y + 55,
            8,
            0xff3300
        );

        bullet.setStrokeStyle(2, 0xffff00);
        bullet.setDepth(8);

        // Aim at Player
        const angle = Phaser.Math.Angle.Between(
            bullet.x,
            bullet.y,
            this.ship.x,
            this.ship.y
        );

        const speed = 300;

        bullet.speedX = Math.cos(angle) * speed;
        bullet.speedY = Math.sin(angle) * speed;

        this.bossBullets.push(bullet);
    });
}

// Phase 2 boss slime fan: five wavy globs fired together from the center.
shootPhase2SlimeVolley() {

    if (!this.boss || !this.boss.active) return;

    const originX = this.boss.x;
    const originY = this.boss.y + 65;
    const aimAngle = Phaser.Math.Angle.Between(
        originX,
        originY,
        this.ship.x,
        this.ship.y
    );
    const speed = 260;
    const spread = [-0.48, -0.24, 0, 0.24, 0.48];

    spread.forEach((angleOffset, index) => {
        const slime = this.add.container(originX, originY);
        const body = this.add.ellipse(0, 2, 28, 22, 0x45ed4f)
            .setStrokeStyle(2, 0x128a38);
        const lobe = this.add.ellipse(5, -5, 13, 16, 0x62ff6b);
        const shine = this.add.ellipse(-5, -4, 7, 4, 0xd7ffd9, 0.9);
        slime.add([body, lobe, shine]);
        slime.setDepth(8);

        const angle = aimAngle + angleOffset;
        slime.speedX = Math.cos(angle) * speed;
        slime.speedY = Math.sin(angle) * speed;
        slime.isSlime = true;
        slime.startX = originX;
        slime.startY = originY;
        slime.directionAngle = angle;
        slime.age = 0;
        slime.wobblePhase = index * (Math.PI / 2.5);
        this.bossBullets.push(slime);
    });
}

// Enemy Shooting
shootEnemyBullet(enemy) {

    if (this.isGameOver) return;

    // Enemy Laser Sound
    if (this.cache.audio.exists('enemyLaserSound')) {
        this.sound.play('enemyLaserSound', {
            volume: 1.0 * window.gameAudioSettings.gameVolume / 100
        });
    }

    const bullet = this.add.circle(
        enemy.x,
        enemy.y + 20,
        6,
        0xff3333
    );

    bullet.setDepth(6);

    const dx = this.ship.x - enemy.x;
    const dy = this.ship.y - enemy.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    bullet.speedX = (dx / distance) * 250;
    bullet.speedY = (dy / distance) * 250;

    this.enemyBullets.push(bullet);
}


shootLaser() {

    if (this.isGameOver) return;
    //this.sound.play('laserSound');
    if (this.cache.audio.exists('laserSound')) {
    this.sound.play('laserSound', { volume: 1.2 * window.gameAudioSettings.gameVolume / 100 });
}

    // Outer Glow
    const glow = this.add.rectangle(
        this.ship.x,
        this.ship.y - 35,
        16,
        30,
        0x00ffff,
        0.25
    );

    glow.setDepth(5);

    // Main Laser Beam
    const laser = this.add.rectangle(
        this.ship.x,
        this.ship.y - 35,
        5,
        28,
        0x00ffff
    );

    laser.setDepth(6);

    // Inner White Core
    const core = this.add.rectangle(
        this.ship.x,
        this.ship.y - 35,
        2,
        22,
        0xffffff
    );

    core.setDepth(7);

    laser.speed = 500;

    // Attach glow and core
    laser.glow = glow;
    laser.core = core;

    this.lasers.push(laser);
}
// Create Asteroid Explosion
createExplosion(x, y) {

    const explosion = this.add.sprite(
        x,
        y,
        'fire00'
    );

    explosion.setDisplaySize(90, 90);
    explosion.setDepth(10);

    explosion.play('asteroidExplosion');

    explosion.on('animationcomplete', () => {
        explosion.destroy();
    });
}
// Create Engine Particles
createEngineParticle() {

    if (this.isGameOver) return;

    const particle = this.add.circle(
        this.ship.x + Phaser.Math.Between(-5, 5),
        this.ship.y + 40,
        Phaser.Math.Between(1, 3),
        0x00ffff
    );

    particle.speed = Phaser.Math.Between(80, 180);
    particle.life = 1;

    particle.setDepth(3);

    this.engineParticles.push(particle);
}

update(time, delta) {

    // Moving Space Dust
    if (this.spaceDust) {

        this.spaceDust.forEach((dust) => {

            dust.y += dust.speed * (delta / 1000);

            if (dust.y > 610) {
                dust.y = -10;
                dust.x = Phaser.Math.Between(0, 800);
            }

        });

    }


    if (this.isGameOver) return;

    // Wait Until Player Clicks PLAY NOW
    if (!this.isGameStarted) return;
    
   
    // Boss Auto Bullet Attack
if (
    this.boss &&
    this.boss.active &&
    !this.bossDefeated &&
    !this.isPhase2Boss &&
    time - this.bossLastBulletAttack >= 1200
) {

    this.shootBossBullets();

    this.bossLastBulletAttack = time;
}
// Boss Auto Laser Attack
if (
    this.boss &&
    this.boss.active &&
    !this.bossDefeated &&
    !this.isPhase2Boss &&
    time - this.bossLastLaserAttack >= 2000
) {

    this.shootBossBullets();

   this.bossLastLaserAttack = time;
   
}
// Phase 2 boss fires five wavy slime shots in a fan.
if (
    this.boss &&
    this.boss.active &&
    this.isPhase2Boss &&
    !this.bossDefeated &&
    time - this.bossLastSlimeAttack >= 1800
) {
    this.shootPhase2SlimeVolley();
    this.bossLastSlimeAttack = time;
}
// Phase 2 boss warning starts 5 seconds before the boss arrives.
const phase2Elapsed = this.phase2Started
    ? time - this.phase2StartTime
    : 0;

if (
    this.phase2Started &&
    !this.phase2BossWarningStarted &&
    phase2Elapsed >= 35000
) {
    this.phase2BossWarningStarted = true;
    this.startBossWarning('⚠ PHASE 2 BOSS INCOMING ⚠');
}

if (
    this.phase2Started &&
    !this.phase2BossSpawned &&
    phase2Elapsed >= 40000
) {
    this.phase2BossSpawned = true;
    this.isPhase2Boss = true;
    this.bossDefeated = false;
    this.spawnBoss('phase2Boss', 0.58);
    this.bossLastSlimeAttack = time;
}
// Enemy Wave Timer
if (
    !this.bossSpawned &&
    !this.bossDefeated &&
    this.survivalTime >= this.nextEnemySpawnTime
) {

    this.spawnEnemyWave();

    this.nextEnemySpawnTime += 20;
}

// PHASE 2 ENEMY WAVE TIMER
if (
    this.phase2Started &&
    !this.phase2BossSpawned &&
    time >= this.nextPhase2WaveTime
) {
    this.spawnEnemyWave();

    this.nextPhase2WaveTime = time + 10000;
}
        
// Move Enemy Spaceships
for (let i = this.enemies.length - 1; i >= 0; i--) {

    const enemy = this.enemies[i];

    enemy.y += enemy.speed * (delta / 1000);

    // Enemy Auto Shooting
if (time - enemy.lastFired >= enemy.fireCooldown) {

    this.shootEnemyBullet(enemy);

    enemy.lastFired = time;
}

    // Remove enemy when it leaves the screen
    if (enemy.y > 650) {
        enemy.destroy();
        this.enemies.splice(i, 1);
    }
}
// Move Enemy Bullets
for (let i = this.enemyBullets.length - 1; i >= 0; i--) {

    const bullet = this.enemyBullets[i];

    bullet.x += bullet.speedX * (delta / 1000);
    bullet.y += bullet.speedY * (delta / 1000);

    // Remove bullets outside the screen
    if (
        bullet.x < 0 ||
        bullet.x > 800 ||
        bullet.y < 0 ||
        bullet.y > 600
    ) {
        bullet.destroy();
        this.enemyBullets.splice(i, 1);
        continue;
    }

    // Bullet hits Player
    const distance = Phaser.Math.Distance.Between(
        bullet.x,
        bullet.y,
        this.ship.x,
        this.ship.y
    );

    if (distance < 25) {

        bullet.destroy();
        this.enemyBullets.splice(i, 1);
    this.damagePlayer();
    return;
        
    }
}

// Move Boss Bullets
for (let i = this.bossBullets.length - 1; i >= 0; i--) {

    const bullet = this.bossBullets[i];

    if (bullet.isSlime) {
        bullet.age += delta / 1000;
        const wobble = Math.sin(bullet.age * 5 + bullet.wobblePhase) * 18;
        bullet.x = bullet.startX + bullet.speedX * bullet.age -
            Math.sin(bullet.directionAngle) * wobble;
        bullet.y = bullet.startY + bullet.speedY * bullet.age +
            Math.cos(bullet.directionAngle) * wobble;
    } else {
        bullet.x += bullet.speedX * (delta / 1000);
        bullet.y += bullet.speedY * (delta / 1000);
    }

    // Remove bullets outside screen
    if (
        bullet.x < 0 ||
        bullet.x > 800 ||
        bullet.y < 0 ||
        bullet.y > 600
    ) {
        bullet.destroy();
        this.bossBullets.splice(i, 1);
        continue;
    }

    // Boss Bullet hits Player
    const distance = Phaser.Math.Distance.Between(
        bullet.x,
        bullet.y,
        this.ship.x,
        this.ship.y
    );

    if (distance < 25) {

        bullet.destroy();
        this.bossBullets.splice(i, 1);

        this.damagePlayer();
        return;
    }
}

        // Calculate survival time
        this.survivalTime += delta / 1000;
        // Boss Warning Timer (55 Seconds)
if (
    !this.bossSpawned &&
    !this.bossWarningStarted &&
    this.survivalTime >= 55
) {
    this.bossWarningStarted = true;
    this.startBossWarning();
}

// Boss Spawn Timer (60 Seconds)
if (!this.bossSpawned && this.survivalTime >= 60) {

    this.bossSpawned = true;

    this.spawnBoss();
}
       

        // Calculate score
        this.score = Math.floor(this.survivalTime) * 10;

        // Update HUD
        this.scoreText.setText('SCORE: ' + this.score);

        this.timerText.setText(
            'TIME: ' + Math.floor(this.survivalTime) + 's'
        );

        // Press A to shoot
        if (Phaser.Input.Keyboard.JustDown(this.fireKey)) {
        this.shootLaser();
        }
        // Spaceship movement
        const movement = this.speed * (delta / 1000);

        if (this.cursors.left.isDown) {
            this.ship.x -= movement;
        }

        if (this.cursors.right.isDown) {
            this.ship.x += movement;
        }

        if (this.cursors.up.isDown) {
            this.ship.y -= movement;
        }

        if (this.cursors.down.isDown) {
            this.ship.y += movement;
        }

        // Keep spaceship inside game screen
        this.ship.x = Phaser.Math.Clamp(this.ship.x, 20, 780);
        this.ship.y = Phaser.Math.Clamp(this.ship.y, 20, 580);
        
        // Follow Spaceship
        this.engineFlame.setPosition(
        this.ship.x,
        this.ship.y + 35
);
this.updateHealthPickup(delta);
// Engine Boost Effect

const isMoving =
    this.cursors.left.isDown ||
    this.cursors.right.isDown ||
    this.cursors.up.isDown ||
    this.cursors.down.isDown;

const baseFlame = isMoving ? 1.5 : 1;

const flameScale =
    baseFlame + Math.sin(time * 0.02) * 0.2;

this.engineFlame.setScale(
    1,
    flameScale
);

this.engineFlame.setAlpha(
    isMoving ? 1 : 0.7 + Math.sin(time * 0.03) * 0.3
);
// Engine Particle Spawning
if (isMoving && Math.random() < 0.5) {
    this.createEngineParticle();
}
// Update Engine Particles
for (let i = this.engineParticles.length - 1; i >= 0; i--) {

    const particle = this.engineParticles[i];

    particle.y += particle.speed * (delta / 1000);

    particle.life -= delta / 500;

    particle.setAlpha(Math.max(0, particle.life));

    if (particle.life <= 0) {
        particle.destroy();
        this.engineParticles.splice(i, 1);
    }
}

        // Move Lasers
       for (let i = this.lasers.length - 1; i >= 0; i--) {

       const laser = this.lasers[i];

       // Move laser upward
        
laser.y -= laser.speed * (delta / 1000);
// Boss Collision
if (
    this.boss &&
    this.boss.active &&
    !this.bossDefeated &&
    Phaser.Geom.Intersects.RectangleToRectangle(
        laser.getBounds(),
        this.boss.getBounds()
    )
) {

    // Remove player laser
    laser.glow.destroy();
    laser.core.destroy();
    laser.destroy();

    this.lasers.splice(i, 1);

    // Reduce Boss HP
    this.bossHP--;

    console.log('Boss HP:', this.bossHP);
    // Update Boss HP Bar
if (this.bossHPBar && this.bossHPBar.active) {

    const hpPercent = this.bossHP / this.bossMaxHP;

    this.bossHPBar.setDisplaySize(
        300 * hpPercent,
        14
    );

    this.bossHPBar.setPosition(
        250 + (300 * hpPercent) / 2,
        35
    );

    this.bossHPText.setText(
        'BOSS HP: ' + this.bossHP + ' / ' + this.bossMaxHP
    );
}

   // Boss defeated
if (this.bossHP <= 0) {
    this.handleBossDefeated();
}

    continue;
}

// Boss Collision
if (
    this.boss &&
    this.boss.active &&
    !this.bossDefeated &&
    Phaser.Geom.Intersects.RectangleToRectangle(
        laser.getBounds(),
        this.boss.getBounds()
    )
) {

    // Remove player laser
    laser.glow.destroy();
    laser.core.destroy();
    laser.destroy();

    this.lasers.splice(i, 1);

    // Reduce Boss HP
    this.bossHP--;

    console.log('Boss HP:', this.bossHP);

    // Boss defeated
if (this.bossHP <= 0) {
    this.handleBossDefeated();
}

    continue;
}

// Move glow with laser
laser.glow.x = laser.x;
laser.glow.y = laser.y;

// Move white core with laser
laser.core.x = laser.x;
laser.core.y = laser.y;


        // Remove laser outside screen
       if (laser.y < -20) {
    laser.glow.destroy();
    laser.core.destroy();
    laser.destroy();

    this.lasers.splice(i, 1);
}
}
     
// Laser and Asteroid Collision
for (let i = this.lasers.length - 1; i >= 0; i--) {

    const laser = this.lasers[i];

    for (let j = this.asteroids.length - 1; j >= 0; j--) {

        const asteroid = this.asteroids[j];

        const distance = Phaser.Math.Distance.Between(
            laser.x,
            laser.y,
            asteroid.x,
            asteroid.y
        );

       if (distance < 30) {

    // Create explosion
    this.createExplosion(asteroid.x, asteroid.y);

    // Destroy laser and asteroid
   // Destroy laser glow and core
if (laser.glow) {
    laser.glow.destroy();
}

if (laser.core) {
    laser.core.destroy();
}

// Destroy laser and asteroid
laser.destroy();
asteroid.destroy();

    // Increase score
    this.score += 50;

    // Remove from arrays
    this.lasers.splice(i, 1);
    this.asteroids.splice(j, 1);

    break;
}
    }
}

// Laser and Enemy Collision
for (let i = this.lasers.length - 1; i >= 0; i--) {

    const laser = this.lasers[i];

    for (let j = this.enemies.length - 1; j >= 0; j--) {

        const enemy = this.enemies[j];

        const distance = Phaser.Math.Distance.Between(
            laser.x,
            laser.y,
            enemy.x,
            enemy.y
        );

        if (distance < 35) {

            // Destroy laser
            if (laser.glow) laser.glow.destroy();
            if (laser.core) laser.core.destroy();
            laser.destroy();

            this.lasers.splice(i, 1);

            // Reduce Enemy Health
            enemy.health--;

            // Enemy dies after 3 hits
            if (enemy.health <= 0) {

                this.createExplosion(enemy.x, enemy.y);

                enemy.destroy();

                this.enemies.splice(j, 1);

                this.score += 100;
            }

            break;
        }
    }
}


        // Move asteroids and check collision
        for (let i = this.asteroids.length - 1; i >= 0; i--) {

            const asteroid = this.asteroids[i];

            asteroid.y += asteroid.fallSpeed * (delta / 1000);
            
             asteroid.rotation += asteroid.rotationSpeed * (delta / 1000);
            const distance = Phaser.Math.Distance.Between(
                this.ship.x,
                this.ship.y,
                asteroid.x,
                asteroid.y
            );
        if (distance < 35) {
// Remove Asteroid
asteroid.destroy();
this.asteroids.splice(i, 1);

// Player Takes Damage
this.damagePlayer();

return;
}
           

            // Remove off-screen asteroids
            if (asteroid.y > 630) {

                asteroid.destroy();
                this.asteroids.splice(i, 1);

            }

        }

    }
drawPixelHeart(heart, filled) {

    const filledPattern = [
        '01100110',
        '12211221',
        '12322221',
        '12222221',
        '01222210',
        '00122100',
        '00011000'
    ];
    const outlinePattern = [
        '01100110',
        '10011001',
        '10000001',
        '10000001',
        '01000010',
        '00100100',
        '00011000'
    ];
    const pattern = filled ? filledPattern : outlinePattern;
    const pixelSize = 3;
    const colors = {
        1: filled ? 0x7f1d1d : 0x64748b,
        2: 0xef4444,
        3: 0xffa3b1
    };

    heart.clear();
    pattern.forEach((row, y) => {
        [...row].forEach((pixel, x) => {
            if (pixel === '0') return;
            heart.fillStyle(colors[pixel], 1);
            heart.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        });
    });
}

spawnHealthPickup(x, y) {

    this.clearHealthPickup();

    const glow = this.add.circle(x, y, 23, 0x22c55e, 0.22).setDepth(14);
    const icon = this.add.graphics()
        .setPosition(x - 18, y - 16)
        .setScale(1.5)
        .setDepth(15);
    this.drawPixelHeart(icon, true);

    this.tweens.add({
        targets: glow,
        alpha: { from: 0.2, to: 0.55 },
        scale: { from: 0.8, to: 1.2 },
        duration: 450,
        yoyo: true,
        repeat: -1
    });

    this.healthPickup = { x, y, speed: 100, icon, glow };
}

clearHealthPickup() {

    if (!this.healthPickup) return;

    this.tweens.killTweensOf(this.healthPickup.glow);
    this.healthPickup.icon.destroy();
    this.healthPickup.glow.destroy();
    this.healthPickup = null;
}

updateHealthPickup(delta) {

    if (!this.healthPickup) return;

    const pickup = this.healthPickup;
    pickup.y += pickup.speed * (delta / 1000);
    pickup.icon.setPosition(pickup.x - 18, pickup.y - 16);
    pickup.glow.setPosition(pickup.x, pickup.y);

    const distance = Phaser.Math.Distance.Between(
        pickup.x,
        pickup.y,
        this.ship.x,
        this.ship.y
    );

    if (distance < 38) {
        if (this.playerLives < 5) {
            this.playerLives++;
            this.drawPixelHeart(this.heartIcons[this.playerLives - 1], true);
        }

        this.clearHealthPickup();
        return;
    }

    if (pickup.y > 630) {
        this.clearHealthPickup();
    }
}

   // Player Takes Damage
damagePlayer() {

    if (this.isGameOver || this.isInvulnerable) return;

    // Reduce Lives
    this.playerLives--;

    // Turn the lost heart into an outline.
    const lostHeart = this.heartIcons[this.playerLives];
    if (lostHeart) {
        this.drawPixelHeart(lostHeart, false);
    }

    // Create Explosion
    this.createExplosion(this.ship.x, this.ship.y);

    // Hide Ship and Engine Flame
    this.ship.setVisible(false);

    if (this.engineFlame) {
        this.engineFlame.setVisible(false);
    }

    // Game Over When Lives Reach Zero
    if (this.playerLives <= 0) {
        this.gameOver();
        return;
    }

    // Temporary Invulnerability
    this.isInvulnerable = true;

    this.time.delayedCall(1500, () => {

        if (this.isGameOver) return;

        this.ship.setVisible(true);

        if (this.engineFlame) {
            this.engineFlame.setVisible(true);
        }

        this.isInvulnerable = false;
    });
}
// Game Over
gameOver() {

    if (this.isGameOver) return;

    this.isGameOver = true;
    this.clearHealthPickup();
    const pauseButton = document.getElementById('pauseGameButton');
    const resumeButton = document.getElementById('resumeGameButton');
    if (pauseButton) pauseButton.hidden = true;
    if (resumeButton) resumeButton.hidden = true;
    // Stop Background Music
if (this.backgroundMusic && this.backgroundMusic.isPlaying) {
    this.backgroundMusic.stop();
}

    // Stop asteroid timer
    if (this.asteroidTimer) {
        this.asteroidTimer.remove();
    }

    // Dark overlay
    this.add.rectangle(
        400, 300,
        800, 600,
        0x000000,
        0.80
    ).setDepth(10);

    // Game Over title
    this.add.text(
        400, 140,
        'GAME OVER',
        {
            fontSize: '48px',
            color: '#ff3333',
            fontStyle: 'bold'
        }
    ).setOrigin(0.5).setDepth(11);

    this.add.text(
        400, 184,
        'PLAYER: ' + (this.playerName || window.currentPlayerName || 'PILOT'),
        {
            fontSize: '18px',
            color: '#cbd5e1',
            fontStyle: 'bold'
        }
    ).setOrigin(0.5).setDepth(11);

    // Final score
    this.add.text(
        400, 220,
        'FINAL SCORE: ' + this.score,
        {
            fontSize: '28px',
            color: '#00ffff',
            fontStyle: 'bold'
        }
    ).setOrigin(0.5).setDepth(11);

    // Survival time
    this.add.text(
        400, 265,
        'SURVIVAL TIME: ' +
        Math.floor(this.survivalTime) + ' seconds',
        {
            fontSize: '20px',
            color: '#ffffff'
        }
    ).setOrigin(0.5).setDepth(11);

    // Save the score automatically and show the player's Top 10 placement.
    const leaderboardOverlay = document.getElementById('leaderboardOverlay');
    if (leaderboardOverlay) leaderboardOverlay.hidden = false;
    this.submitFinalScore();

    // Restart button
    const restartButton = this.add.text(
        400, 550,
        'RESTART GAME',
        {
            fontSize: '22px',
            color: '#00ffff',
            backgroundColor: '#164e63',
            padding: {
                x: 20,
                y: 12
            }
        }
    ).setOrigin(0.5).setDepth(12);

    restartButton.setInteractive({
        useHandCursor: true
    });

    restartButton.on('pointerdown', () => {
// Hide Leaderboard before restarting
const leaderboardOverlay = document.getElementById('leaderboardOverlay');
if (leaderboardOverlay) leaderboardOverlay.hidden = true;
        window.startGameRequested = true;
        this.scene.restart();

    });

}


    async submitFinalScore() {
        const placementMessage = document.getElementById('scorePlacementMessage');
        const playerName = this.playerName || window.currentPlayerName || '';
        if (!placementMessage) return;

        placementMessage.hidden = false;
        placementMessage.textContent = 'Saving your score and checking the leaderboard…';

        try {
            const runToken = await this.runTokenPromise;
            if (!playerName) throw new Error('Player name is missing. Return to the menu and enter your name again.');
            if (!runToken) throw new Error(this.runTokenError || 'Game run verification failed. Check the backend deployment.');

            const response = await fetch(`${API_BASE_URL}/scores`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    player_name: playerName,
                    score: this.score,
                    survival_time: Math.floor(this.survivalTime),
                    run_token: runToken
                })
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'Could not save your score.');
            }

            const topScores = await loadLeaderboard();
            if (!topScores) {
                placementMessage.textContent = `Score saved, ${playerName}! The leaderboard could not be loaded. Please refresh to check your place.`;
                return;
            }

            const rankIndex = topScores.findIndex((entry) => entry.run_id === result.data?.run_id);
            if (rankIndex >= 0) {
                placementMessage.textContent = `Congratulations, ${playerName}! You placed #${rankIndex + 1} on the Top 10 leaderboard!`;
            } else {
                placementMessage.textContent = `Your score was saved, ${playerName}! You didn't make the Top 10 this time. Try again for a place on the leaderboard!`;
            }
        } catch (error) {
            console.error('Submit Score Error:', error);
            placementMessage.textContent = error.message || 'Could not save your score. Please try again.';
        }
    }

}

const config = {

    type: Phaser.AUTO,

    width: 800,
    height: 600,

    parent: 'game',

    backgroundColor: '#020617',
    audio: {
        disableWebAudio: false
    },

    scene: SpaceGame

};

window.startGameRequested = false;
window.currentPlayerName = '';
const gameInstance = new Phaser.Game(config);

document.getElementById('playGameButton').addEventListener('click', () => {
    const nameEntryOverlay = document.getElementById('nameEntryOverlay');
    const playerNameInput = document.getElementById('playerNameInput');
    document.getElementById('playerNameError').textContent = '';
    nameEntryOverlay.hidden = false;
    requestAnimationFrame(() => playerNameInput.focus());
});

document.getElementById('cancelNameEntryButton').addEventListener('click', () => {
    document.getElementById('nameEntryOverlay').hidden = true;
});

document.getElementById('playerNameForm').addEventListener('submit', (event) => {
    event.preventDefault();

    const playerNameInput = document.getElementById('playerNameInput');
    const playerName = playerNameInput.value.trim();
    const errorMessage = document.getElementById('playerNameError');
    if (!playerName) {
        errorMessage.textContent = 'Please enter your name to continue.';
        playerNameInput.focus();
        return;
    }

    window.currentPlayerName = playerName;
    document.getElementById('nameEntryOverlay').hidden = true;
    document.getElementById('introScreen').hidden = true;
    document.getElementById('gameScreen').hidden = false;

    window.startGameRequested = true;
    const scene = gameInstance.scene.getScene('SpaceGame');
    if (scene && scene.mainMenu && typeof scene.startGame === 'function') {
        window.startGameRequested = false;
        scene.startGame();
    }
});

const settingsOverlay = document.getElementById('settingsOverlay');
const pauseMenuOverlay = document.getElementById('pauseMenuOverlay');
let closeSettingsToPauseMenu = false;

const openSettings = (fromPauseMenu = false) => {
    closeSettingsToPauseMenu = fromPauseMenu;
    if (fromPauseMenu) pauseMenuOverlay.hidden = true;
    settingsOverlay.hidden = false;
};

const closeSettings = () => {
    settingsOverlay.hidden = true;
    if (closeSettingsToPauseMenu) {
        pauseMenuOverlay.hidden = false;
        closeSettingsToPauseMenu = false;
    }
};

document.getElementById('openSettingsButton').addEventListener('click', () => {
    openSettings();
});

document.getElementById('closeSettingsButton').addEventListener('click', () => {
    closeSettings();
});

settingsOverlay.addEventListener('click', (event) => {
    if (event.target === settingsOverlay) {
        closeSettings();
    }
});

const gameVolumeSlider = document.getElementById('gameVolumeSlider');
const musicVolumeSlider = document.getElementById('musicVolumeSlider');
const gameVolumeValue = document.getElementById('gameVolumeValue');
const musicVolumeValue = document.getElementById('musicVolumeValue');

const bindVolumeSlider = (slider, valueLabel, settingName) => {
    const initialValue = window.gameAudioSettings[settingName];
    slider.value = String(initialValue);
    valueLabel.textContent = `${initialValue}%`;

    slider.addEventListener('input', () => {
        const value = Number(slider.value);
        window.gameAudioSettings[settingName] = value;
        valueLabel.textContent = `${value}%`;

        if (settingName === 'musicVolume') {
            const scene = gameInstance.scene.getScene('SpaceGame');
            scene?.backgroundMusic?.setVolume(value / 100);
        }

        try {
            localStorage.setItem('lostInUniverseAudioSettings', JSON.stringify(window.gameAudioSettings));
        } catch (error) {
            console.warn('Could not save audio settings:', error);
        }
    });
};

bindVolumeSlider(gameVolumeSlider, gameVolumeValue, 'gameVolume');
bindVolumeSlider(musicVolumeSlider, musicVolumeValue, 'musicVolume');

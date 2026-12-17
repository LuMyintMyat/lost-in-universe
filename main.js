
import Phaser from 'phaser';
import { loadLeaderboard } from './leaderboard.js';
import { API_BASE_URL } from './api.js';

window.currentPlayerToken = localStorage.getItem('playerToken') || '';
window.currentPlayerName = localStorage.getItem('playerName') || '';
function updateWelcomePlayerName() {
    const welcome = document.getElementById('welcomePlayerName');
    const displayName = document.getElementById('displayPlayerName');

    if (!welcome || !displayName) return;

    if (window.currentPlayerName) {
        displayName.textContent = window.currentPlayerName;
        welcome.hidden = false;
    } else {
        welcome.hidden = true;
    }
}

updateWelcomePlayerName();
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
this.load.image('thirdBoss', '/assets/ufo-final-boss.png');
this.load.image('preparationUfo', '/assets/stickers/alien_ufo.png');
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

            if (this.pausedMusic) {
                this.backgroundMusic.resume();
            }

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
    this.isPhase3Boss = false;
    this.bossWarningStarted = false
    // PHASE 2 VARIABLES
    this.phase2Started = false;
    this.phase2WaveCount = 0;
    this.nextPhase2WaveTime = 0;
this.phase2BossWarningStarted = false;
this.phase2BossSpawned = false;
this.phase3BossSpawned = false;
this.bossLastPhase3Attack = 0;
this.phase3AttackType = 0;
this.phase3SplitStarted = false;
this.phase3Bosses = [];
this.preparationPhaseActive = false;
this.nextPreparationUfoWaveTime = 0;
this.preparationUfoWaveCount = 0;
// Boss Attack Variables
this.bossBullets = [];
this.bossLastBulletAttack = 0;
this.healthPickups = [];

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
    this.touchControls = { x: 0, y: 0, fire: false };
    this.nextTouchFireTime = 0;
    document.querySelectorAll('[data-touch-control]').forEach((button) => {
        const control = button.dataset.touchControl;
        const release = () => { this.touchControls[control] = false; };
        const press = (event) => {
            event.preventDefault();
            this.touchControls[control] = true;
            button.setPointerCapture?.(event.pointerId);
        };
        button.addEventListener('pointerdown', press);
        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
        button.addEventListener('lostpointercapture', release);
        this.events.once('shutdown', () => {
            button.removeEventListener('pointerdown', press);
            button.removeEventListener('pointerup', release);
            button.removeEventListener('pointercancel', release);
            button.removeEventListener('lostpointercapture', release);
            release();
        });
    });
    const joystick = document.querySelector('.touch-joystick');
    const joystickKnob = joystick?.querySelector('.touch-joystick-knob');
    if (joystick && joystickKnob) {
        const resetJoystick = () => {
            this.touchControls.x = 0;
            this.touchControls.y = 0;
            joystickKnob.style.setProperty('--stick-x', '0px');
            joystickKnob.style.setProperty('--stick-y', '0px');
        };
        const moveJoystick = (event) => {
            const bounds = joystick.getBoundingClientRect();
            const radius = bounds.width / 2 - joystickKnob.offsetWidth / 2;
            let dx = event.clientX - (bounds.left + bounds.width / 2);
            let dy = event.clientY - (bounds.top + bounds.height / 2);
            const distance = Math.hypot(dx, dy);
            if (distance > radius) {
                dx = dx / distance * radius;
                dy = dy / distance * radius;
            }
            const x = dx / radius;
            const y = dy / radius;
            const deadzone = 0.12;
            this.touchControls.x = Math.abs(x) < deadzone ? 0 : x;
            this.touchControls.y = Math.abs(y) < deadzone ? 0 : y;
            joystickKnob.style.setProperty('--stick-x', `${dx}px`);
            joystickKnob.style.setProperty('--stick-y', `${dy}px`);
        };
        const onJoystickDown = (event) => {
            event.preventDefault();
            joystick.setPointerCapture?.(event.pointerId);
            moveJoystick(event);
        };
        const onJoystickMove = (event) => {
            if (joystick.hasPointerCapture?.(event.pointerId)) moveJoystick(event);
        };
        joystick.addEventListener('pointerdown', onJoystickDown);
        joystick.addEventListener('pointermove', onJoystickMove);
        joystick.addEventListener('pointerup', resetJoystick);
        joystick.addEventListener('pointercancel', resetJoystick);
        joystick.addEventListener('lostpointercapture', resetJoystick);
        this.events.once('shutdown', () => {
            joystick.removeEventListener('pointerdown', onJoystickDown);
            joystick.removeEventListener('pointermove', onJoystickMove);
            joystick.removeEventListener('pointerup', resetJoystick);
            joystick.removeEventListener('pointercancel', resetJoystick);
            joystick.removeEventListener('lostpointercapture', resetJoystick);
            resetJoystick();
        });
    }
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
    console.log('Player Name:', window.currentPlayerName);
    console.log('Player Token Exists:', !!window.currentPlayerToken);
    this.isGameStarted = true;
    this.runTokenError = null;

this.runTokenPromise = fetch(`${API_BASE_URL}/runs`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        player_token: window.currentPlayerToken
    })
})


        .then(async (response) => {
            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    `Backend run verification failed (HTTP ${response.status}).`
                );
            }

            if (!result.run_token) {
                throw new Error('Backend did not return a game run token.');
            }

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

startPreparationPhase() {

    this.preparationPhaseActive = true;
    this.nextPreparationUfoWaveTime = this.time.now;
    this.preparationUfoWaveCount = 0;
    this.enemies.forEach((enemy) => enemy.destroy());
    this.enemies = [];
    this.enemyBullets.forEach((bullet) => bullet.destroy());
    this.enemyBullets = [];

    this.spawnPreparationUfoWave();
}

spawnPreparationUfoWave() {

    if (!this.preparationPhaseActive || this.isGameOver) return;

    this.preparationUfoWaveCount++;
    const positions = [100, 250, 400, 550, 700];

    positions.forEach((x, index) => {
        const y = 76 + (index % 2) * 12;
        const ufo = this.add.image(x, y, 'preparationUfo');
        ufo.setDisplaySize(60, 60);
        ufo.setDepth(5);
        ufo.isPreparationUfo = true;
        ufo.homeX = x;
        ufo.homeY = y;
        ufo.patrolPhase = index * 1.1;
        ufo.health = 3;
        ufo.fireCooldown = Phaser.Math.Between(2400, 3400);
        ufo.lastFired = this.time.now - Phaser.Math.Between(0, 500);
        this.enemies.push(ufo);
    });

    this.nextPreparationUfoWaveTime = this.time.now + 250;
}

finishPreparationPhase() {

    if (!this.preparationPhaseActive) return;

    this.preparationPhaseActive = false;
    this.enemies.forEach((enemy) => enemy.destroy());
    this.enemies = [];
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const bullet = this.enemyBullets[i];
        if (!bullet.isPreparationUfoLaser) continue;
        bullet.destroy();
        this.enemyBullets.splice(i, 1);
    }

    this.phase3BossSpawned = true;
    this.isPhase3Boss = true;
    this.bossDefeated = false;
    this.spawnBoss('thirdBoss', 0.58);
    this.bossLastPhase3Attack = this.time.now;
}

shootPreparationUfoLaser(ufo) {

    if (this.isGameOver || !ufo?.active) return;

    const originX = ufo.x;
    const originY = ufo.y + 18;
    const angle = Phaser.Math.Angle.Between(
        originX,
        originY,
        this.ship.x,
        this.ship.y
    );
    const laser = this.add.container(originX, originY);
    const glow = this.add.rectangle(0, 0, 9, 30, 0x22ff66, 0.38);
    const core = this.add.rectangle(0, 0, 3, 26, 0xa8ffb8);
    laser.add([glow, core]);
    laser.setRotation(angle + Math.PI / 2);
    laser.setDepth(7);
    laser.speedX = Math.cos(angle) * 340;
    laser.speedY = Math.sin(angle) * 340;
    laser.isPreparationUfoLaser = true;
    this.enemyBullets.push(laser);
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

    if (this.isPhase3Boss && !this.phase3SplitStarted) {
        this.startPhase3SplitEncounter();
        return;
    }

    const wasPhase2Boss = this.isPhase2Boss;
    const wasPhase3Boss = this.isPhase3Boss;
    const bossDropPosition = this.boss && this.boss.active
        ? { x: this.boss.x, y: this.boss.y }
        : { x: 400, y: 150 };
    this.bossDefeated = true;
    this.isPhase2Boss = false;
    this.isPhase3Boss = false;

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

    if (wasPhase2Boss) {
        this.spawnHealthPickup(bossDropPosition.x - 34, bossDropPosition.y, 2);
        this.spawnHealthPickup(bossDropPosition.x + 34, bossDropPosition.y, 2);
    } else if (!wasPhase3Boss) {
        // The first boss keeps its original single-heart drop.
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

        this.time.delayedCall(2000, () => {
            phase2BossDefeatedText.destroy();
            if (this.isGameOver) return;
            this.startPreparationPhase();
        });
        return;
    }

    if (wasPhase3Boss) return;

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

startPhase3SplitEncounter() {
    if (this.phase3SplitStarted || !this.boss?.active) return;
    this.phase3SplitStarted = true;
    this.bossDefeated = true;
    const { x, y } = this.boss;
    this.spawnHealthPickup(x - 30, y, 2);
    this.spawnHealthPickup(x + 30, y, 2);

    // Dramatic flash, expanding shock rings, and the regular boss explosion.
    this.createExplosion(x, y);
    const flash = this.add.circle(x, y, 28, 0xfff2bd, 0.95).setDepth(11);
    this.tweens.add({ targets: flash, scale: 8, alpha: 0, duration: 650, ease: 'Cubic.Out', onComplete: () => flash.destroy() });
    [0, 1, 2].forEach((index) => {
        const ring = this.add.circle(x, y, 36, 0xffffff, 0)
            .setStrokeStyle(4 - index, [0xff8a3d, 0xffd166, 0x8be9ff][index])
            .setDepth(11);
        this.tweens.add({
            targets: ring, scale: 3.6 + index * 0.5, alpha: 0,
            duration: 700 + index * 140, delay: index * 100,
            ease: 'Cubic.Out', onComplete: () => ring.destroy()
        });
    });

    this.boss.destroy();
    this.boss = null;
    this.bossBullets.forEach((bullet) => bullet.destroy());
    this.bossBullets = [];
    [this.bossHPBarBg, this.bossHPBar, this.bossHPText].forEach((ui) => ui?.destroy());
    this.bossHPBarBg = this.bossHPBar = this.bossHPText = null;

    this.time.delayedCall(850, () => {
        if (this.isGameOver) return;
        this.spawnPhase3MiniBosses();
    });
}

spawnPhase3MiniBosses() {
    this.phase3Bosses = [
        { x: 230, minX: 150, maxX: 360, side: 'LEFT', color: 0x43e6ff },
        { x: 570, minX: 440, maxX: 650, side: 'RIGHT', color: 0xff8a3d }
    ].map((config, index) => {
        const mini = this.add.image(config.x, -130, 'thirdBoss').setScale(0.34).setDepth(5);
        Object.assign(mini, {
            ...config,
            health: 50,
            maxHealth: 50,
            phase3AttackType: 0,
            lastPhase3Attack: this.time.now + 1200 + index * 900
        });
        const barX = index === 0 ? 205 : 595;
        mini.healthBarBg = this.add.rectangle(barX, 28, 184, 16, 0x172033)
            .setStrokeStyle(2, config.color).setDepth(20);
        mini.healthBar = this.add.rectangle(barX, 28, 180, 10, config.color)
            .setDepth(21);
        mini.healthText = this.add.text(barX, 44, `${config.side} MINI BOSS 50 / 50`, {
            fontSize: '11px', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(21);

        this.tweens.add({
            targets: mini, y: 132, duration: 1200 + index * 180,
            delay: index * 120, ease: 'Back.Out',
            onComplete: () => {
                if (!mini.active) return;
                this.tweens.add({
                    targets: mini, x: config.maxX, duration: 4200,
                    yoyo: true, repeat: -1, ease: 'Sine.InOut'
                });
            }
        });
        return mini;
    });
    this.bossDefeated = false;
    this.isPhase3Boss = true;
}

damagePhase3MiniBoss(mini) {
    if (!mini?.active) return;
    mini.health--;
    const hpRatio = Math.max(0, mini.health / mini.maxHealth);
    mini.healthBar.setDisplaySize(180 * hpRatio, 10);
    mini.healthBar.setX(mini.healthBarBg.x - 90 + (180 * hpRatio) / 2);
    mini.healthText.setText(`${mini.side} MINI BOSS ${mini.health} / ${mini.maxHealth}`);
    if (mini.health > 0) return;

    this.createExplosion(mini.x, mini.y);
    [mini.healthBarBg, mini.healthBar, mini.healthText].forEach((ui) => ui.destroy());
    this.tweens.killTweensOf(mini);
    mini.destroy();
    this.phase3Bosses = this.phase3Bosses.filter((boss) => boss !== mini);
    if (this.phase3Bosses.length === 0) {
        this.bossDefeated = true;
        this.isPhase3Boss = false;
        this.bossBullets.forEach((bullet) => bullet.destroy());
        this.bossBullets = [];
        this.showVictoryScreen();
    }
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
    this.boss.phase3AttackType = 0;
    this.boss.lastPhase3Attack = this.time.now;


    // Boss HP
    this.bossMaxHP = this.isPhase3Boss ? 80 : 30;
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
    this.isPhase3Boss ? 0xff8a3d : 0xff0000
);

this.bossHPBar.setOrigin(0.5, 0.5);
this.bossHPBar.setDepth(21);

// Boss HP Text
this.bossHPText = this.add.text(
    400,
    55,
        `${this.isPhase3Boss ? 'FINAL BOSS' : 'BOSS'} HP: ${this.bossHP} / ${this.bossMaxHP}`,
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
        this.boss.x = this.isPhase2Boss ? 230 : (this.isPhase3Boss ? 170 : 150);

        this.tweens.add({
            targets: this.boss,
            x: this.isPhase2Boss ? 570 : (this.isPhase3Boss ? 630 : 650),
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

// Each Final Boss independently cycles through the same four five-shot patterns.
shootPhase3AttackVolley(boss = this.boss) {
    if (!boss || !boss.active) return;

    const type = boss.phase3AttackType || 0;
    boss.phase3AttackType = (type + 1) % 4;
    const xOffsets = [-112, -56, 0, 56, 112];

    for (let i = 0; i < 5; i++) {
        const originX = boss.x + (type === 1 ? 0 : xOffsets[i]);
        const originY = boss.y + 46;
        let bullet;

        if (type === 0) {
            bullet = this.add.image(originX, originY, i % 2 ? 'meteorGrey_tiny2' : 'meteorGrey_tiny1');
            bullet.setDisplaySize(27, 24);
            bullet.isMeteor = true;
            bullet.rotationSpeed = (i % 2 ? -1 : 1) * 2.4;
        } else if (type === 1) {
            bullet = this.add.container(originX, originY, [
                this.add.circle(0, 0, 13, 0xff4b1f).setStrokeStyle(2, 0xffd166),
                this.add.circle(-3, -4, 6, 0xffd166),
                this.add.circle(3, 4, 4, 0xff991f)
            ]);
            bullet.isFireball = true;
        } else if (type === 2) {
            bullet = this.add.container(originX, originY, [
                this.add.polygon(0, 0, [0, -16, 12, -5, 10, 10, 0, 16, -10, 10, -12, -5], 0x7deaff)
                    .setStrokeStyle(2, 0xe1fbff),
                this.add.polygon(0, 0, [0, -11, 3, 0, 0, 10, -3, 0], 0xffffff)
            ]);
            bullet.isIceBall = true;
            bullet.wobblePhase = i * 1.25;
            bullet.age = 0;
        } else {
            bullet = this.add.star(originX, originY, 4, 7, 17, 0xd8f2ff)
                .setStrokeStyle(2, 0x6388ff);
            bullet.isSpinningBlade = true;
            bullet.rotationSpeed = (i % 2 ? -1 : 1) * 8;
        }

        bullet.setDepth(8);
        const aim = Phaser.Math.Angle.Between(originX, originY, this.ship.x, this.ship.y);
        const spread = type === 1 ? [-0.72, -0.36, 0, 0.36, 0.72]
            : type === 3 ? [-0.9, -0.45, 0, 0.45, 0.9]
            : type === 2 ? [-0.52, -0.26, 0, 0.26, 0.52]
            : [-0.48, -0.24, 0, 0.24, 0.48];
        const angle = aim + spread[i];
        const speed = type === 0 ? 245 : type === 1 ? 315 : type === 2 ? 185 : 275;
        bullet.speedX = Math.cos(angle) * speed;
        bullet.speedY = Math.sin(angle) * speed;
        bullet.hitRadius = type === 2 ? 18 : type === 3 ? 17 : 14;
        this.bossBullets.push(bullet);
    }
}

showVictoryScreen() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.score = Math.floor(this.survivalTime) * 10;
    this.clearHealthPickup();
    const pauseButton = document.getElementById('pauseGameButton');
    const resumeButton = document.getElementById('resumeGameButton');
    if (pauseButton) pauseButton.hidden = true;
    if (resumeButton) resumeButton.hidden = true;
    if (this.backgroundMusic?.isPlaying) this.backgroundMusic.stop();

    this.add.rectangle(400, 300, 800, 600, 0x020617, 0.82).setDepth(10);
    const colors = [0x35e0ff, 0x8b5cf6, 0xffd166, 0x55f2a7, 0xff5f8f];
    for (let burst = 0; burst < 4; burst++) {
        this.time.delayedCall(burst * 450, () => {
            if (!this.scene.isActive()) return;
            const x = Phaser.Math.Between(90, 710);
            const y = Phaser.Math.Between(110, 440);
            for (let i = 0; i < 18; i++) {
                const particle = this.add.circle(x, y, Phaser.Math.Between(2, 5), colors[i % colors.length])
                    .setDepth(11);
                const angle = (Math.PI * 2 * i) / 18;
                const distance = Phaser.Math.Between(45, 100);
                this.tweens.add({
                    targets: particle,
                    x: x + Math.cos(angle) * distance,
                    y: y + Math.sin(angle) * distance,
                    alpha: 0,
                    scale: 0.25,
                    duration: 1050,
                    ease: 'Cubic.Out',
                    onComplete: () => particle.destroy()
                });
            }
        });
    }

    this.add.text(400, 120, 'FINISH!', {
        fontSize: '58px', color: '#42ffad', fontStyle: 'bold',
        stroke: '#063820', strokeThickness: 8
    }).setOrigin(0.5).setDepth(13);
    this.add.text(400, 190, 'CONGRATULATIONS! YOU WIN!', {
        fontSize: '26px', color: '#ffffff', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(13);
    this.add.text(400, 235, 'THE UNIVERSE IS SAFE', {
        fontSize: '19px', color: '#9cecff', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(13);
    this.add.text(400, 300, `FINAL SCORE: ${this.score}`, {
        fontSize: '28px', color: '#00ffff', fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(13);
    this.add.text(400, 345, `SURVIVAL TIME: ${Math.floor(this.survivalTime)} seconds`, {
        fontSize: '20px', color: '#ffffff'
    }).setOrigin(0.5).setDepth(13);
    const scoreSubmission = this.submitFinalScore();
    const makeButton = (label, y, background, color) => this.add.text(400, y, label, {
        fontSize: '20px', color, backgroundColor: background,
        padding: { x: 18, y: 10 }, fontStyle: 'bold',
        fixedWidth: 230, align: 'center'
    }).setOrigin(0.5).setDepth(13).setInteractive({ useHandCursor: true });

    const leaderboardButton = makeButton('LEADERBOARD', 430, '#164e63', '#9df4ff');
    leaderboardButton.on('pointerdown', async () => {
        const overlay = document.getElementById('leaderboardOverlay');
        if (overlay) overlay.hidden = false;
        await scoreSubmission;
    });

    const homeButton = makeButton('HOME', 485, '#334155', '#ffffff');
    homeButton.on('pointerdown', () => {
        ['leaderboardOverlay', 'nameEntryOverlay', 'pauseMenuOverlay', 'settingsOverlay'].forEach((id) => {
            const overlay = document.getElementById(id);
            if (overlay) overlay.hidden = true;
        });
        document.getElementById('gameScreen').hidden = true;
        document.getElementById('introScreen').hidden = false;

        window.startGameRequested = false;
        this.sound.stopAll();
        this.scene.restart();
    });

    const restartButton = makeButton('PLAY AGAIN', 540, '#42dff5', '#06202b');
    restartButton.on('pointerdown', () => {
        window.startGameRequested = true;
        this.scene.restart();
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

    if (this.preparationPhaseActive) {
        const hasLivingUfos = this.enemies.some((enemy) => enemy.isPreparationUfo && enemy.active);
        if (!hasLivingUfos && time >= this.nextPreparationUfoWaveTime) {
            if (this.preparationUfoWaveCount < 3) {
                this.spawnPreparationUfoWave();
            } else {
                this.finishPreparationPhase();
            }
        }
    }


    // Boss Auto Bullet Attack
if (
    this.boss &&
    this.boss.active &&
    !this.bossDefeated &&
    !this.isPhase2Boss &&
    !this.isPhase3Boss &&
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
    !this.isPhase3Boss &&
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
// The main Final Boss or each living split boss runs its own repeating attack cycle.
if (this.isPhase3Boss && !this.bossDefeated) {
    const attackers = this.phase3Bosses.length
        ? this.phase3Bosses
        : (this.boss?.active ? [this.boss] : []);
    attackers.forEach((attacker) => {
        if (attacker.active && attacker.y >= 50 && time - attacker.lastPhase3Attack >= 2400) {
            this.shootPhase3AttackVolley(attacker);
            attacker.lastPhase3Attack = time;
        }
    });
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

    if (enemy.isPreparationUfo && this.preparationPhaseActive) {
        enemy.x = enemy.homeX + Math.sin(time * 0.001 + enemy.patrolPhase) * 18;
        enemy.y = enemy.homeY;
    } else {
        enemy.y += enemy.speed * (delta / 1000);
    }

    // Enemy Auto Shooting
if (time - enemy.lastFired >= enemy.fireCooldown) {

    if (enemy.isPreparationUfo && this.preparationPhaseActive) {
        this.shootPreparationUfoLaser(enemy);
    } else {
        this.shootEnemyBullet(enemy);
    }

    enemy.lastFired = time;
}

    // Remove enemy when it leaves the screen
    if (!enemy.isPreparationUfo && enemy.y > 650) {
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
    } else if (bullet.isIceBall) {
        bullet.age += delta / 1000;
        bullet.x += (bullet.speedX + Math.sin(bullet.age * 4 + bullet.wobblePhase) * 75) * (delta / 1000);
        bullet.y += bullet.speedY * (delta / 1000);
        bullet.rotation = Math.sin(bullet.age * 3 + bullet.wobblePhase) * 0.22;
    } else {
        bullet.x += bullet.speedX * (delta / 1000);
        bullet.y += bullet.speedY * (delta / 1000);
        if (bullet.isMeteor || bullet.isSpinningBlade) {
            bullet.rotation += bullet.rotationSpeed * (delta / 1000);
        }
        if (bullet.isFireball) {
            const pulse = 1 + Math.sin(time / 90) * 0.08;
            bullet.setScale(pulse);
        }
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

    if (distance < (bullet.hitRadius || 25) + 10) {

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
        if (Phaser.Input.Keyboard.JustDown(this.fireKey) ||
            (this.touchControls.fire && time >= this.nextTouchFireTime)) {
        this.shootLaser();
        this.nextTouchFireTime = time + 220;
        }
        // Spaceship movement
        const movement = this.speed * (delta / 1000);

        const moveX = Number(this.cursors.right.isDown) - Number(this.cursors.left.isDown) + this.touchControls.x;
        const moveY = Number(this.cursors.down.isDown) - Number(this.cursors.up.isDown) + this.touchControls.y;
        const moveLength = Math.hypot(moveX, moveY);
        const movementScale = moveLength > 1 ? 1 / moveLength : 1;
        this.ship.x += moveX * movementScale * movement;
        this.ship.y += moveY * movementScale * movement;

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
// Player lasers can hit either split Final Boss independently.
if (this.isPhase3Boss && this.phase3Bosses.length) {
    const target = this.phase3Bosses.find((mini) => mini.active &&
        Phaser.Geom.Intersects.RectangleToRectangle(laser.getBounds(), mini.getBounds()));
    if (target) {
        laser.glow.destroy();
        laser.core.destroy();
        laser.destroy();
        this.lasers.splice(i, 1);
        this.damagePhase3MiniBoss(target);
        continue;
    }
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
        `${this.isPhase3Boss ? 'FINAL BOSS' : 'BOSS'} HP: ${this.bossHP} / ${this.bossMaxHP}`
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

spawnHealthPickup(x, y, restoreAmount = 1) {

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

    this.healthPickups.push({ x, y, speed: 100, icon, glow, restoreAmount });
}

clearHealthPickup() {

    this.healthPickups.forEach((pickup) => {
        this.tweens.killTweensOf(pickup.glow);
        pickup.icon.destroy();
        pickup.glow.destroy();
    });
    this.healthPickups = [];
}

removeHealthPickup(pickup) {

    this.tweens.killTweensOf(pickup.glow);
    pickup.icon.destroy();
    pickup.glow.destroy();
    this.healthPickups = this.healthPickups.filter((activePickup) => activePickup !== pickup);
}

updateHealthPickup(delta) {

    for (let i = this.healthPickups.length - 1; i >= 0; i--) {
        const pickup = this.healthPickups[i];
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
            const livesToRestore = Math.min(pickup.restoreAmount, 5 - this.playerLives);
            for (let restored = 0; restored < livesToRestore; restored++) {
                this.playerLives++;
                this.drawPixelHeart(this.heartIcons[this.playerLives - 1], true);
            }
            this.removeHealthPickup(pickup);
            continue;
        }

        if (pickup.y > 630) {
            this.removeHealthPickup(pickup);
        }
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


    // Final score
    this.add.text(
        400, 190,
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

    const homeButton = this.add.text(
    290, 550,
    'HOME',
    {
        fontSize: '22px',
        color: '#ffffff',
        backgroundColor: '#164e63',
        padding: {
            x: 25,
            y: 12
        }
    }
).setOrigin(0.5).setDepth(12);



    homeButton.setInteractive({ useHandCursor: true });
    homeButton.on('pointerdown', () => {
    document.getElementById('leaderboardOverlay').hidden = true;
    document.getElementById('pauseMenuOverlay').hidden = true;
    document.getElementById('settingsOverlay').hidden = true;
    document.getElementById('gameScreen').hidden = true;
    document.getElementById('introScreen').hidden = false;

    window.startGameRequested = false;

    this.sound.stopAll();
    this.scene.restart();
});

    const restartButton = this.add.text(
        508, 550,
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

    if (!placementMessage) return;

    placementMessage.hidden = false;
    placementMessage.textContent = 'Saving your score...';

    try {
        console.log('STEP 1: Submit score started');
        console.log('Run Token Promise:', this.runTokenPromise);
        const runToken = await this.runTokenPromise;
        console.log('STEP 2: Run Token:', runToken);
        if (!runToken) {
            throw new Error(
                this.runTokenError ||
                'Game run verification failed. Please try again.'
            );
        }
        console.log('STEP 3: Sending score to backend');
        console.log('Score:', this.score);
        console.log('Survival Time:', Math.floor(this.survivalTime));
        const response = await fetch(`${API_BASE_URL}/scores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                score: this.score,
                survival_time: Math.floor(this.survivalTime),
                run_token: runToken
            })
        });

       const responseText = await response.text();

let result = {};

try {
    result = JSON.parse(responseText);
} catch (parseError) {
    console.error('Backend returned non-JSON response:', responseText);
}

console.log('Registration URL:', `${API_BASE_URL}/players/register`);
console.log('Registration Status:', response.status);
console.log('Registration Response:', result);
console.log('Raw Response:', responseText);

if (!response.ok) {
    throw new Error(
        result.message ||
        `Registration failed (HTTP ${response.status})`
    );
}

        if (!response.ok) {
            throw new Error(result.message || 'Could not save your score.');
        }

        const topScores = await loadLeaderboard();

        if (!topScores) {
            placementMessage.textContent =
                'Your score was saved! The leaderboard could not be loaded. Please refresh to check your place.';
            return;
        }

        const rankIndex = topScores.findIndex(
            (entry) => entry.run_id === result.data?.run_id
        );


if (rankIndex >= 0) {
    placementMessage.textContent =
        `🎉 CONGRATULATIONS! YOU ARE #${rankIndex + 1} 🎉 Your score: ${this.score}!`;
} else {
    placementMessage.textContent =
        `You didn't make it into the Top 10. Keep trying! Your score: ${this.score}.`;
}


    } catch (error) {
        console.error('Submit Score Error:', error);
        placementMessage.textContent =
            error.message || 'Could not save your score. Please try again.';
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

const gameInstance = new Phaser.Game(config);


function launchGame() {
    document.getElementById('nameEntryOverlay').hidden = true;
    document.getElementById('introScreen').hidden = true;
    document.getElementById('gameScreen').hidden = false;

    const scene = gameInstance.scene.getScene('SpaceGame');

    if (scene && typeof scene.startGame === 'function') {
        scene.startGame();
    } else {
        console.error('Game scene is not ready yet.');
    }
}

document.getElementById('playGameButton').addEventListener('click', () => {
    // Reuse the saved player token if this browser already has one.
    if (window.currentPlayerToken && window.currentPlayerName) {
        launchGame();
        return;
    }

    const nameEntryOverlay = document.getElementById('nameEntryOverlay');
    const playerNameInput = document.getElementById('playerNameInput');
    const playerNameError = document.getElementById('playerNameError');

    playerNameError.textContent = '';
    playerNameInput.value = '';
    nameEntryOverlay.hidden = false;
    playerNameInput.focus();
});

const playerNameForm = document.getElementById('playerNameForm');
const playerNameError = document.getElementById('playerNameError');
const playerNameInput = document.getElementById('playerNameInput');
const authSubmitButton = document.getElementById('authSubmitButton');

playerNameForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const playerName = playerNameInput.value.trim();

    playerNameError.textContent = '';
    authSubmitButton.disabled = true;
    authSubmitButton.textContent = 'PLEASE WAIT...';

    try {
        const response = await fetch(`${API_BASE_URL}/players/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                player_name: playerName
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not register player name.');
        }

        // Save the player identity in this browser.
        window.currentPlayerToken = result.player_token;
        window.currentPlayerName = result.player.player_name;
        updateWelcomePlayerName();
        localStorage.setItem('playerToken', result.player_token);
        localStorage.setItem('playerName', result.player.player_name);

        launchGame();

    } catch (error) {
        console.error('Player Registration Error:', error);
        playerNameError.textContent = error.message;

    } finally {
        authSubmitButton.disabled = false;
        authSubmitButton.textContent = 'START GAME';
    }
});

document.getElementById('cancelNameEntryButton').addEventListener('click', () => {
    document.getElementById('nameEntryOverlay').hidden = true;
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

const storeOverlay = document.getElementById('storeOverlay');
document.getElementById('openStoreButton').addEventListener('click', () => {
    storeOverlay.hidden = false;
});

document.getElementById('closeStoreButton').addEventListener('click', () => {
    storeOverlay.hidden = true;
});

storeOverlay.addEventListener('click', (event) => {
    if (event.target === storeOverlay) storeOverlay.hidden = true;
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

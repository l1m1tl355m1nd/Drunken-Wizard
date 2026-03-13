const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GAME_WIDTH = 320;
const GAME_HEIGHT = 240;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Scale canvas to fit window while preserving aspect ratio
function resizeCanvas() {
    const scale = Math.min(window.innerWidth / GAME_WIDTH, window.innerHeight / GAME_HEIGHT);
    canvas.style.width = `${GAME_WIDTH * scale}px`;
    canvas.style.height = `${GAME_HEIGHT * scale}px`;
}

resizeCanvas();                                  // Resize canvas if window resized
window.addEventListener('resize', resizeCanvas); // Check if game resized

//
////// Preset data
//

const GameData = {
    ResetCycle: false,    // Pretty much just if we're resetting rn
    ResetTimer: 128,      // How lnong to reset for
    centering: 0,         // I don't remember
    level: 'Town',        // Level naming :3
    leveltimer: 120,      // How long to show level name
    leveltimer2: 0,
    leveltimerbase: 120,  // For changing levels
    levelnum: 1,          // Keep track of current level
    levelchangewait: 120, // to make sure it doesn't change every frame
    debug: false,
    walkinganim: false,
}

const objs = {
    door: {
        x: 121,
        y: 164,
        w: 21,
        h: 60  
    }
}

// Player stats
const player = {
    x: 160,           // Player Horizontal Position
    y: 240,           // Player Vertical position
    w: 22,            // Player Width
    h: 32,            // Player Height
    speed: 0.75,      // horizontal movement speed (pixels per frame)
    vy: 0,            // Current Vertical velocity.
    jumpPower: -3,    // Negative = Higher Jump Power
    grounded: true,   // Is the Player on the Ground
    IsWalking: false, // Is the player moving
    facing: 1,        // 1 = right, -1 = left
    animTime: 0,      // for walk bob animation (start at 0)
    drinking: false,  // Is the player drinking
    drinkFrame: 0,    // Which frame of the drink cycle is it
    drinkTimer: 0,    // countdown per subframe
    canmove: true,    // Whether or not the player can move
    healthValue: 10,  // The amount of HP the player has
    nauseaValue: 0,   // The level of Nausea the player has   
    goldValue: 0,     // How rich the player is
    mpValue: 0,       // How Magical the player is
    FallFrame: 0,     // Which frame of the fall cycle is it
    FallTimer: 0,     // Countdown per subframe
    falling: false,   // Is the player falling
    standing: false,  // Is the player standing
    standingTimer: 0, // Countdown per subframe
    standingFrame: 0, // Which frame of the stand cycle is it
    lives: 5          // How many times you can get blackout drunk till you die
};

player.health = player.healthValue.toString(); // Health Points string
player.nausea = player.nauseaValue.toString(); // Nausea Points string
player.gold = player.goldValue.toString();     // Gold Points string
player.mp = player.mpValue.toString();         // Magic Points string

const gravity = 0.25; // How strong gravity is
const keys = {};      // For window.addEventListener, used to help format keystrokes.

function GameReset() {
    if (player.lives > 0) {
    player.x = 160;             // Reset player x pos
    player.y = 240;             // Reset player y pos
    player.facing = 1;          // Reset where player is facing
    player.standing = true;     // Start standing animation
    GameData.ResetCycle = true; // Just gotta let everyone know what we're doing
    console.log("Game Reset")   // Debug slop
    }
    if (player.lives <= 0) {
         player.x = 160;   // Reset player x pos
        player.y = 240;    // Reset player y pos
        player.facing = 1; // Reset where player is facing
        Bottles.b1 = 0;    // 1st bottle drinks left
        Bottles.b2 = 0;    // 2nd bottle drinks left
        Bottles.b3 = 0;    // 3rd bottle drinks left
        Bottles.b4 = 0;    // 4th bottle drinks left
        Bottles.b5 = 0;    // 5th bottle drinks left
        Bottles.b6 = 0;    // 6th bottle drinks left
        Bottles.b7 = 0;    // 7th bottle drinks left
        player.lives = 5;  // Reset live count
    }
}

window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });  // Detect any keydown
window.addEventListener('keyup',   e => { keys[e.key.toLowerCase()] = false; }); // Detect any Keyup


//
////// Internal Logic
//



// Simple AABB collision (loser boyfriend logic)
function collides(a, b) {
    return a.x < b.x + b.w &&
           a.x + a.w > b.x &&
           a.y < b.y + b.h &&
           a.y + a.h > b.y;
}

let NAUSEA_FRAMES = 4096; // How long nausea lasts

function update() { // This fuckin thing
    let dx = 0;
    if (GameData.levelchangewait > 0) { // If waiting to change level
    GameData.levelchangewait--; //decrement
    } else if (keys['r']) {levelchange();}  // If pressed r, change level

    //// Input Logic
    //
function levelchange() { // This changes the level ( ˶°ㅁ°) !!
    if (GameData.levelnum == 1) {if (collides(player, objs.door) == true) {GameData.walkinganim = true; GameData.levelchangewait = 120}}                    // it's long, im not explaining it
    else if (GameData.levelnum == 2 && GameData.levelchangewait == 0) {reset(GameData.leveltimer); reset(GameData.levelchangewait); GameData.levelnum = 1;} // this is longer (sob)
}

function reset(timer) { // Just resets stuff so I don't have to write so much
    if (timer == GameData.leveltimer) {GameData.leveltimer = GameData.leveltimerbase}
    else if (timer == GameData.leveltimer2) {GameData.leveltimer2 = GameData.leveltimerbase}
    else if (timer == GameData.levelchangewait) {GameData.levelchangewait = GameData.leveltimerbase}
}

function between(x, min, max) { // From google believe it or not
  return x >= min && x <= max;
}

if (GameData.walkinganim == true) // Activating this way cuz it lets the full animation work
    { if (GameData.levelnum == 1) {walkin(120);}} // Level 1 walking anim
function walkin(xpos) { // I plan on adding a y pos for a fuller animation
    if (player.x > xpos) {player.canmove = false; dx -= player.speed;} // if to the right
    if (player.x < xpos) {player.canmove = false; dx += player.speed;} // if to the left
    if (between(player.x, xpos-1, xpos+1)) {reset(GameData.levelchangewait); reset(GameData.leveltimer); GameData.levelnum = 2; GameData.walkinganim = false; player.canmove = true;} // longest :O:
}

    // Movement Input
    if (keys['arrowleft']  || keys['a']) { if (player.canmove == true) {dx -= player.speed;}} // If pressed a, move left
    if (keys['arrowright'] || keys['d']) {if (player.canmove == true) {dx += player.speed;}}  // If pressed d, move right

    // Drinking animation speed

const DRINK_FRAMES_PER_SUBFRAME = 16; // how long a frame lasts
const STAND_FRAMES_PER_SUBGRAME = 64; // how long a different frame lasts

const BASE_NAUSEA_FRAMES = 4096; // resetting nausea 

    // Drinking Input

if (keys['e'] && !player.drinking && player.grounded && player.canmove && !GameData.ResetCycle) { // If pressed e and player isn't already drinking, and plyer is grounded and able to move.
    player.drinking = true;                                               // Activate player drinking [Ref: Section: Internal Logic, Sub-section: Drinking logic]
    player.canmove = false;                                               // Stop player from moving
    player.drinkFrame = 0;                                                // Reset Drinking Animation
    player.drinkTimer = DRINK_FRAMES_PER_SUBFRAME;                        // Reset Drinking timer
}

if (player.nauseaValue > 0) { // if nauseated
    NAUSEA_FRAMES--; // decrement
    if (NAUSEA_FRAMES == 0) {                          // if nausea length finished
        player.nauseaValue--;                          // Lower neasea
        player.nausea = player.nauseaValue.toString(); // Nausea Points string
        NAUSEA_FRAMES = BASE_NAUSEA_FRAMES;            // Reset for next cycle
    }
}

if (player.nauseaValue == 10 && !player.falling) { // If player is drunk and not already falling
    player.drinking = false;    // Can't drink while falling
    player.falling = true;      // Start falling
    player.canmove = false;     // Stop movement
    player.FallFrame = 0;       // Reset fall animation
    if (player.FallFrame < 3) { // If within fall frame range
    player.FallTimer = DRINK_FRAMES_PER_SUBFRAME; } // Reset fall timer
}

if (player.falling) { // If forgot to lock in and start falling
    player.FallTimer--; // Decrement timer
    if (player.FallTimer <= 0) { //If done counting
        player.FallFrame++;                           //Increment frame
        player.FallTimer = DRINK_FRAMES_PER_SUBFRAME; // Reset that shii
        if (player.FallFrame >= 3) { // If at end
            player.falling = false;                           // stop falling dumbass
            player.canmove = true;                            // start walking dumbass
            player.FallFrame = 0;                             // reset fall for next fall
            player.nauseaValue = 0;                           // reset nausea so we can drink more!!!
            player.nausea = player.nauseaValue.toString();    // Nausea Points string
            player.standingTimer = STAND_FRAMES_PER_SUBGRAME; // Reset standing
            GameReset();                                      // Reset game
        }
    }
}
if (player.standing) { // If we tryna stand back up
    player.canmove = false  // Can't move asshole
    player.standingTimer--; // Decrement
    if (player.standingTimer <= 0) { // If frame over
        player.standingFrame++;                           // Try standing a bit more
        player.standingTimer = STAND_FRAMES_PER_SUBGRAME; // Reset timer
    }
    if (player.standingFrame >= 2) { // If done standing
        player.standing = false;  // Well stop standing
        player.canmove = true;    // Smart moving asshole
        player.standingFrame = 0; // also reset animation
    }
}

// Drinking logic

if (player.drinking) {                                 // If player is drinking
    player.drinkTimer--;                               // Countdown (Remove 1 from timer)
    if (player.drinkTimer <= 0) {                      // If Countdown reaches zero
        player.drinkFrame++;                           // Next frame
        player.drinkTimer = DRINK_FRAMES_PER_SUBFRAME; // Reset countdown
        if (player.drinkFrame >= 3) {                  // If final frame
            player.drinking = false;                   // Stop drinking
            player.canmove = true;                     // Allow movement
            player.drinkFrame = 0;                     // Reset Drinking Animation
        }
    }
}
    // Player movement logic

    if (player.IsWalking) {player.animTime += 0.22 * player.speed;}       // Walk animation speed

    if (dx !== 0) { // If moving
        player.x += dx;                               // Move player by speed
        player.IsWalking = true;  // Activate walking animation
        player.facing = Math.sign(dx);                // Change which way player is facing
    } else {
        player.IsWalking = false; // stop walking animation if not moving
    }

    // Jump input
    const jumpInput = keys[' '] || keys['w'] || keys['arrowup']; // space, w or arrowup pressed detection
    if (jumpInput && player.grounded && !player.drinking) {      // If jumped and on the ground and not drinking
        player.vy = player.jumpPower;                            // Increase vertical velocity
        player.grounded = false;                                 // Turn off player grounded for jump/ fall animation
    }


  // Apply gravity to velocity

    player.vy += gravity;

// Apply velocity to Vertical position

    player.y += player.vy;

// Floor collision
//


    const floorY = GAME_HEIGHT - player.h; // FloorY is equal to bottom minus player height (player collision is top left corner)
    if (player.y >= floorY) {              // If player is below or on the floor
        player.y = floorY;                 // Player pushed up onto the floor
        player.vy = 0;                     // Player Velocity reset
        player.grounded = true;            // Ground the player
    } else {
        player.grounded = false;           // Make player fall if not colliding with floor
    }

    // Keep player inside screen horizontally

    player.x = Math.max(0, Math.min(GAME_WIDTH - player.w, player.x));
}

// Sprite colours
//


const palette = {
  0: 'transparent', // Empty pixel
  1: '#000000',   // Black outline
  2: '#3f81cc',   // Player bright robe
  3: '#296199',   // Player dark robe
  4: '#d4ad72',   // Player bright hat
  5: '#ab8b5c',   // Player dark hat
  6: '#855e45',   // Player skin
  7: '#799aba',   // Player eyes
  8: '#b34805',   // Player bottle drink
  9: '#5e7851',   // Player bottle fringe
  a: '#d1ac4d',   // Menu bottle tag
  b: '#b34805',   // Menu bottle drink
  c: '#b33b04',   // Menu bottle logo
  d: '#292929',   // Menu bottle text
  e: '#3a73b0',   // Menu bottle glass
  f: '#4a8a0f',   // Menu bottle fringe
  g: '#614838',   // Menu wood bright
  h: '#363636',   // Menu iron dark
  i: '#4d4d4d',   // Menu iron bright
  j: '#574032',   // Menu wood dark
  k: '#7a5e4c',   // Menu text
  l: '#577696',   // l  (59519 px)
  m: '#405c46',   // m  (17280 px)
};

const palette2 = {
0: 'transparent',
1: 'white',
k: 1,
j: 'transparent'
}

const palette3 = {
0: 'transparent',
1: 'beige',
}

const housecolors = {
  0: 'transparent',        // always '0'
  a: '#4d3f37',   // a  (3699 px)
  b: '#755038',   // b  (2253 px)
  c: '#6e562e',   // c  (1367 px)
  d: '#66502e',   // d  (841 px)
  e: '#4f3f25',   // e  (616 px)
  f: '#825439',   // f  (361 px)
  g: '#4a2d15',   // g  (359 px)
  h: '#5e391d',   // h  (301 px)
  i: '#000000',   // i  (278 px)
  j: '#663f29',   // j  (257 px)
  k: '#727b82',   // k  (245 px)
  l: '#42342c',   // l  (200 px)
  m: '#343c42',   // m  (132 px)
  n: '#6e4329',   // n  (116 px)
  o: '#6b4f3d',   // o  (112 px)
  p: '#57361b',   // p  (96 px)
  q: '#4c5359',   // q  (89 px)
  r: '#565d63',   // r  (87 px)
  s: '#4d2f18',   // s  (84 px)
  t: '#7d5841',   // t  (78 px)
  u: '#875f46',   // u  (60 px)
  v: '#7d553e',   // v  (54 px)
  w: '#734c2e',   // w  (24 px)
  x: '#80522d',   // x  (24 px)
  y: '#613e22',   // y  (9 px)
  z: '#4d3e26',   // z  (1 px)
};
//
////// Sprites
//



//// Player Idle 0, Move 0, Drink 0, Jump 0, Fall 0, Stand 3
//


const playerSpriteLeft = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144455510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "0000011111111155100000",
  "0000011111111115510000",
  "0000011117111111441000",
  "0000017117111111144110",
  "0000017117111111314441",
  "0000011111111113331110",
  "0000011111111132223100",
  "0000133111333222223100",
  "0001133333322222222100",
  "0001612222222111222100",
  "0001661333221666122100",
  "0001661222221666612100",
  "0001661322221666612100",
  "0000111322221666612100",
  "0000131322223111132100",
  "0000131322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212223322221222100",
  "0001212222322222122100",
  "0000111222332222212210",
  "0000000111111111111100",
];

//// Player Move 1
//

const playerSpriteMove = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144455510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "0000011111111155100000",
  "0000011111111115510000",
  "0000011117111111441000",
  "0000017117111111144110",
  "0000017117111111314441",
  "0000011111111113331110",
  "0000011111111132223100",
  "0000133111333222223100",
  "0001133333322222222100",
  "0001612222222111222100",
  "0001661333221666122100",
  "0001661222221666612100",
  "0001661322221666612100",
  "0000111322221666612100",
  "0000131322223111132100",
  "0000131322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212211322221222100",
  "0001212144122222122100",
  "0000111444412222212210",
  "0000000111111111111110",
];

//// Player Jump 1
//


const playerSpriteJump = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144465510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "0001111111111155100000",
  "0011611111111115510000",
  "0016611117111111441000",
  "0016617117166611144110",
  "0016617117166661314441",
  "0016611111166661331110",
  "0001111111166661323100",
  "0001233111111113323100",
  "0000131333333333222100",
  "0000131222222222232100",
  "0000131333222231332100",
  "0000131222222231332100",
  "0000131322222313332100",
  "0000131322222313332100",
  "0000131322222313332100",
  "0000131322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212223322221222100",
  "0001212222322222122100",
  "0000111222332222212210",
  "0000000111111111111100",
];

//// Player drink 1
//


const PlayerDrink1 = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144455510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "0000011111111155100000",
  "0000011111111115510000",
  "0000011117111111441000",
  "0000017117111111144110",
  "0090017117111111314441",
  "0080011111111113331110",
  "0888011111111132223100",
  "0811133111333222223100",
  "0116123333322222222100",
  "1666122222222111222100",
  "1666123333221666122100",
  "1666122222221666612100",
  "1666123322221666612100",
  "0111133322221666612100",
  "0888131322223111132100",
  "0000131322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212223322221222100",
  "0001212222322222122100",
  "0000111222332222212210",
  "0000000111111111111100",
];

//// Player Drink 2
//


const PlayerDrink2 = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144455510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "0000011111111155100000",
  "0000011111111115510000",
  "0000011117111111441000",
  "0000017117111111144110",
  "0000017117111111314441",
  "0000011111111113331110",
  "0000011911111132223100",
  "0000088811333222223100",
  "0000088833322222222100",
  "0011111122222111222100",
  "0011666113221666122100",
  "0116661122221666612100",
  "0166661122221666612100",
  "0016611322221666612100",
  "0881111322223111132100",
  "0088111322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212223322221222100",
  "0001212222322222122100",
  "0000111222332222212210",
  "0000000111111111111100",
];

//// Player drink 3
//


const PlayerDrink3 = [
  "0000000000000000111000",
  "0000000000000111441000",
  "0000000000011444510000",
  "0000000001144455510000",
  "0000000114444555100000",
  "0111111444444555100000",
  "1444444444444555100000",
  "0111111111144555100000",
  "0000011111114455100000",
  "7011011111111155100000",
  "7161111111111115510000",
  "1666111117111111441000",
  "1666617117111111144110",
  "1166617717111111314441",
  "0111617711111113331110",
  "0011117791111132223100",
  "0000113111333222223100",
  "0000013333322222222100",
  "0000012222222111222100",
  "0000013333221666122100",
  "0000012222221666612100",
  "0000013322221666612100",
  "0000013322221666612100",
  "0000131322223111132100",
  "0000131322222313332100",
  "0000131322322313321000",
  "0000121223322213321000",
  "0000121223222213221000",
  "0001221223322221221000",
  "0001212223322221222100",
  "0001212222322222122100",
  "0000111222332222212210",
  "0000000111111111111100",
];

//// Player fall 1
//


const PlayerFall1 = [
  "00000000000010000000000",
  "00000000001141000000000",
  "00000000011441000000000",
  "00000000014410000000000",
  "00000000114110000000000",
  "00000001144100000000000",
  "00000001445100000000000",
  "00000001455110000000000",
  "00000001455511000000000",
  "00000001445551100000000",
  "00000114444555111111110",
  "00000144444444444444111",
  "00000144444444441111100",
  "00001144111111111110000",
  "00011441111111111110000",
  "00114411111111111111000",
  "01144411111111111111000",
  "11444111711117111111100",
  "14441111711117111111100",
  "01111111111111111121000",
  "00000001111122222221000",
  "00001112222222222221000",
  "00001612222221112221000",
  "00016612222216661221000",
  "00001613222166661222100",
  "00000113132166661222100",
  "00000013132211113322100",
  "00000013133222213332210",
  "00000013313222213332210",
  "00000012313322221332210",
  "00000001313322221332221",
  "00000000113322222132221",
  "00000000133322222212221",
  "00000000013222222222110",
  "00000000001222222211000",
  "00000000000111111100000",
  "00000000000000000000000",
];

//// Player fall 2
//


const PlayerFall2 = [
  "00000000100000000000000000",
  "00000011000000000000000000",
  "00000141000000000000000000",
  "00001441000000000000000000",
  "00014410000000000000000000",
  "00014410000000000000000000",
  "00011410000000000000000000",
  "00001451110000000000000000",
  "00001455551111100000000000",
  "00001445555444411000000000",
  "00001444444444444110000000",
  "00011444411111111000000000",
  "00114444111111110000000000",
  "00144441111111110000000000",
  "01444111111111110000000000",
  "01441111111111121000000000",
  "14441111117111122100000000",
  "11111171111711222210000000",
  "00001117111112222221000000",
  "00000111111112222222100000",
  "00000111111222111122210000",
  "00000011112221666122221000",
  "00000011222216666612222100",
  "00000122222221666612222210",
  "00001122222222111112222221",
  "00016611222122222221222221",
  "00016666122212222222111210",
  "00001661112221222222222100",
  "00000110001122122222221000",
  "00000000000012211222110000",
  "00000000000001122111000000",
  "00000000000000011100000000",
];
//// Player fall 3
//


const PlayerFall3 = [
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00000000000000000000000000000",
  "00110000000000000000000000000",
  "01441000000000000000000000000",
  "01410000000000000000000000000",
  "11410000000100000000000000000",
  "14410000001100000011100000000",
  "14411000115510000122211111000",
  "01445110155511111113322222110",
  "01444551154511216661332222121",
  "00144555154511166661333223121",
  "00144444444112166661133333121",
  "00014444444112166661311311221",
  "00014444444132211113222122221",
  "00014444441132222222222222231",
  "00014444441133222222233233331",
  "00001444441113232222223333221",
  "00001444411113232222222222221",
  "00001444411113232333332222221",
  "00001444111133211111111112210",
  "00001444111133166613332221110",
  "00001144411111666611111111110",
  "00000011111111111100000000000",
];

//// Player Stand 1
//

const PlayerStand1 = [
  "000000000000000000000000000",
  "000000000000000000000000000",
  "000000000000000000000000000",
  "000000000000000000000000000",
  "000000000000000011100000000",
  "000000000000011144100000000",
  "000000000001144451000000000",
  "000000000114445551000000000",
  "000000011444455510000000000",
  "011111144444455510000000000",
  "144444444444455510000000000",
  "011111111114455510000000000",
  "000001111111445510000000000",
  "000001111111115510000000000",
  "000001111111111551000000000",
  "000001111111111144100000000",
  "000001111711111114411000000",
  "000001711711111131444100000",
  "000001111111111333111000000",
  "000001111111113222310000000",
  "000000111133322222311000000",
  "000000133332222222211000000",
  "000000132222211122221000000",
  "000001333222166612221000000",
  "000001333222166661221000000",
  "000001313222166661321100000",
  "000011313222166661321100000",
  "000016133122311113332100000",
  "000016613132333333132100000",
  "000016611322333322133210000",
  "001116611222233222213311100",
  "013331111122233222221333310",
  "011111111111111111111111111",
];

//// Player Stand 2
//


const PlayerStand2 = [
  "000000000000000000000000000000",
  "000000000000000000000000000000",
  "000000000000000001110000000000",
  "000000000000001114410000000000",
  "000000000000114445100000000000",
  "000000000011444555100000000000",
  "000000001144445551000000000000",
  "001111114444445551000000000000",
  "014444444444445551000000000000",
  "001111111111445551000000000000",
  "000000111111144551000000000000",
  "000000111111111551000000000000",
  "000000111111111155100000000000",
  "000000111111111114410000000000",
  "000000171171111111441100000000",
  "000000171171111113144410000000",
  "000000111111111133311100000000",
  "000000111111111322231000000000",
  "000000011113332222231100000000",
  "000000001333322222222100000000",
  "000000001333222222222100000000",
  "000000013333222222222100000000",
  "000000013222221112222100000000",
  "000001133322216661222100000000",
  "000001613322216666122100000000",
  "000001661322216666132110000000",
  "000001661322216666132110000000",
  "000001661212231111333210000000",
  "000000111212233333313210000000",
  "000001333122233332213321000000",
  "000013333122223222221331100000",
  "000011111112223322222133310000",
  "000000000001111111111111110000",
];


//// Menu bottle 1
//


const Bottle1 = [
  "000000fff000000",
  "000000fff000000",
  "000000eee000000",
  "000000eee000000",
  "000000fff000000",
  "000000fff000000",
  "00000eefee00000",
  "00000eeeee00000",
  "0000eeeeeee0000",
  "0bbbbbbbbbbbbb0",
  "bbbbbbbbbbbbbbb",
  "baaaaaaaaaaaaab",
  "badadadadadadab",
  "baadadadadadaab",
  "baaaaaaaaaaaaab",
  "baaccaaaaaaaaab",
  "baacaccaaccaaab",
  "baaaacaccccacab",
  "baaaaaaaccacaab",
  "baaaaacccccaaab",
  "baaaaacacccaaab",
  "baaccaacccaaaab",
  "bacacacccccaaab",
  "baaaacaaccaaaab",
  "baaaaaacacaaaab",
  "baaaaaacaacaaab",
  "baaaaaaacaaaaab",
  "baaaaaaaaaaaaab",
  "baaadadadadaaab",
  "baadadadadadaab",
  "baaaaaaaaaaaaab",
  "baadadadadadaab",
  "bbaaaaaaaaaaabb",
  "bbbbbbbbbbbbbbb",
  "0bbbbbbbbbbbbb0",
];


//// Menu bottle 2
//


const bottle2 = [
  "000000fff000000",
  "000000fff000000",
  "000000eee000000",
  "000000eee000000",
  "000000fff000000",
  "000000fff000000",
  "00000eefee00000",
  "00000eeeee00000",
  "0000eeeeeee0000",
  "0eeeeeeeeeeeee0",
  "eeeeeeeeeeeeeee",
  "eaaaaaaaaaaaaae",
  "eadadadadadadae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "eaaccaaaaaaaaae",
  "eaacaccaaccaaae",
  "baaaacaccccacab",
  "baaaaaaaccacaab",
  "baaaaacccccaaab",
  "baaaaacacccaaab",
  "baaccaacccaaaab",
  "bacacacccccaaab",
  "baaaacaaccaaaab",
  "baaaaaacacaaaab",
  "baaaaaacaacaaab",
  "baaaaaaacaaaaab",
  "baaaaaaaaaaaaab",
  "baaadadadadaaab",
  "baadadadadadaab",
  "baaaaaaaaaaaaab",
  "baadadadadadaab",
  "bbaaaaaaaaaaabb",
  "bbbbbbbbbbbbbbb",
  "0bbbbbbbbbbbbb0",
];

//// Menu bottle 3
//


const bottle3 = [
  "000000fff000000",
  "000000fff000000",
  "000000eee000000",
  "000000eee000000",
  "000000fff000000",
  "000000fff000000",
  "00000eefee00000",
  "00000eeeee00000",
  "0000eeeeeee0000",
  "0eeeeeeeeeeeee0",
  "eeeeeeeeeeeeeee",
  "eaaaaaaaaaaaaae",
  "eadadadadadadae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "eaaccaaaaaaaaae",
  "eaacaccaaccaaae",
  "eaaaacaccccacae",
  "eaaaaaaaccacaae",
  "eaaaaacccccaaae",
  "eaaaaacacccaaae",
  "eaaccaacccaaaae",
  "eacacacccccaaae",
  "eaaaacaaccaaaae",
  "baaaaaacacaaaab",
  "baaaaaacaacaaab",
  "baaaaaaacaaaaab",
  "baaaaaaaaaaaaab",
  "baaadadadadaaab",
  "baadadadadadaab",
  "baaaaaaaaaaaaab",
  "baadadadadadaab",
  "bbaaaaaaaaaaabb",
  "bbbbbbbbbbbbbbb",
  "0bbbbbbbbbbbbb0",
];

//// Menu bottle 4
//


const bottle4 = [
  "000000fff000000",
  "000000fff000000",
  "000000eee000000",
  "000000eee000000",
  "000000fff000000",
  "000000fff000000",
  "00000eefee00000",
  "00000eeeee00000",
  "0000eeeeeee0000",
  "0eeeeeeeeeeeee0",
  "eeeeeeeeeeeeeee",
  "eaaaaaaaaaaaaae",
  "eadadadadadadae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "eaaccaaaaaaaaae",
  "eaacaccaaccaaae",
  "eaaaacaccccacae",
  "eaaaaaaaccacaae",
  "eaaaaacccccaaae",
  "eaaaaacacccaaae",
  "eaaccaacccaaaae",
  "eacacacccccaaae",
  "eaaaacaaccaaaae",
  "eaaaaaacacaaaae",
  "eaaaaaacaacaaae",
  "eaaaaaaacaaaaae",
  "eaaaaaaaaaaaaae",
  "eaaadadadadaaae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "baadadadadadaab",
  "bbaaaaaaaaaaabb",
  "bbbbbbbbbbbbbbb",
  "0bbbbbbbbbbbbb0",
];

//// Menu bottle 5
//


const bottle5 = [
  "000000fff000000",
  "000000fff000000",
  "000000eee000000",
  "000000eee000000",
  "000000fff000000",
  "000000fff000000",
  "00000eefee00000",
  "00000eeeee00000",
  "0000eeeeeee0000",
  "0eeeeeeeeeeeee0",
  "eeeeeeeeeeeeeee",
  "eaaaaaaaaaaaaae",
  "eadadadadadadae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "eaaccaaaaaaaaae",
  "eaacaccaaccaaae",
  "eaaaacaccccacae",
  "eaaaaaaaccacaae",
  "eaaaaacccccaaae",
  "eaaaaacacccaaae",
  "eaaccaacccaaaae",
  "eacacacccccaaae",
  "eaaaacaaccaaaae",
  "eaaaaaacacaaaae",
  "eaaaaaacaacaaae",
  "eaaaaaaacaaaaae",
  "eaaaaaaaaaaaaae",
  "eaaadadadadaaae",
  "eaadadadadadaae",
  "eaaaaaaaaaaaaae",
  "eaadadadadadaae",
  "eeaaaaaaaaaaaee",
  "eeeeeeeeeeeeeee",
  "0eeeeeeeeeeeee0",
];

// Menu
//


const Menu = [
  "gggggggggghhhhiiiiiiiiiiiiiiiiihhhgggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjggghhhiiiiiiiiiiiiiiiiihhhhgggggggggg",
  "gggggggghhhiiiiiiiiihhhhhhhhiiiiihhgggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjggghhiiiiihhhhhhhhiiiiiiiiihhhgggggggg",
  "gggggghhhiiiiiihhhhhhgggggghhhiiiihgggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggghiiiihhhgggggghhhhhhiiiiiihhhgggggg",
  "ggggghhiiiiihhhhggggggggggggghhhiihhgggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhiihhhggggggggggggghhhhiiiiihhggggg",
  "gggghhiiiihhhgggggggggggggggggghiiihgggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjgggggggggggggggggjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjgjjjjjjjjjjjjjjjjggjjjjjjgjjjggggggggggggggggggggggggggggghiiihgggggggggggggggggghhhiiiihhgggg",
  "ggghhiiihhhgggggggggggggggggggghhiihhggjkkjjkkjkkkkkjkkjkkjkkkkkjkkkkkjkkkkkjjjjgggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkkkkjkkkkkjkkjggjkkkkjjjkjgggggggggggggggggggggggggggghhiihhgggggggggggggggggggghhhiiihhggg",
  "gghhiiihhggggggggggggggggggggggghiiihggjkkkjkkjkkjkkjkkjkkjkkjkkjkkjkkjkkjkkjjkjgggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjkkjkkjkkjkkjggjkkjkkjjjjgggggggggggggggggggggggggggghiiihggggggggggggggggggggggghhiiihhgg",
  "ghhiiihhgggggggggggggggggggggggghhiihggjkkkkkkjkkjkkjkkjkkjkkjjjjkkjjjjkkjkkjjjjgggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjjjjkkjkkjkkjggjkkjkkjggggggggggggggggggggggggggggggghiihhgggggggggggggggggggggggghhiiihhg",
  "ghiiihhgggggggggggggggghhhhhhgggghiihggjkkjkkkjkkkkkjkkjkkjjkkkjjkkkkjjkkkkkjggggggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjkkjkkjkkjkkjggjkkjkkjggggggggggggggggggggggggggggggghiihgggghhhhhhgggggggggggggggghhiiihg",
  "hhiihhggggggggggggggghhhiiiihhggghiihggjkkjjkkjkkjkkjkkjkkjjjjkkjkkjjjjkkjkkjggggggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjkkjkkjkkjkkjggjkkjkkjggggggggggggggggggggggggggggggghiihggghhiiiihhhggggggggggggggghhiihh",
  "hiiihgggggggggggggggghiiiiiiihgghhiihggjkkjjkkjkkjkkjkkjkkjjjjkkjkkjjjjkkjkkjggggggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjkkjkkjkkjkkjggjkkjkkjjjjgggggggggggggggggggggggggggghiihhgghiiiiiiihgggggggggggggggghiiih",
  "iiihhggggggggggggggghhiiiiiiihgghiiihggjkkjjkkjkkjkkjkkjkkjkkjkkjkkjkkjkkjkkjjjjgggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkjkkjkkjkkjkkjjjjkkjkkjjkjgggggggggggggggggggggggggggghiiihgghiiiiiiihhggggggggggggggghhiii",
  "iihhgggggggggggggggghiiihhiihhghhiihhggjkkjjkkjkkjkkjkkkkkjkkkkkjkkkkkjkkjkkjjkjgggggggggggggggjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggjkkkkkjkkkkkjkkkkkjkkkkjjjjjgggggggggggggggggggggggggggghhiihhghhiihhiiihgggggggggggggggghhii",
  "iihggggggggggggggggghiihhhhhhgghiiihgggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjggggggggggggggjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjgjjjjjjjjjjjjjjjjjjjjjjjjggggggggggggggggggggggggggggggggghiiihgghhhhhhiihggggggggggggggggghii",
  "iihggggggggggggggggghiihhgggghhhiihhgggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhiihhhgggghhiihggggggggggggggggghii",
  "ihhgggggggghhhhhhggghiiihhhhhhiiiihgggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggghiiiihhhhhhiiihggghhhhhhgggggggghhi",
  "ihggggggghhhiiiihhhghhiiiihhiiiiihhgggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggghhiiiiihhiiiihhghhhiiiihhhggggggghi",
  "ihggggggghiiiiiiiihgghiiiiiiiiihhhggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjgghhhiiiiiiiiihgghiiiiiiiihggggggghi",
  "ihgggggghhiiihhiiihgghhhhiiiihhhggjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjgghhhiiiihhhhgghiiihhiiihhgggggghi",
  "ihgggggghiiihhhhiihhgggghhhhhhjjjjjjjj0h000h0000000000000000000000000000000000000000h000h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h000h0000000000000000000000000000000000000000h000h0jjjjjjjjjjhhhhhhgggghhiihhhhiiihgggggghi",
  "ihgggggghiiihhghiiihjjjjjjjjjjjjjjjj000h000h0000000000000000000000000000000000000000h000h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h000h0000000000000000000000000000000000000000h000h000jjjjjjjjjjjjjjjjjjhiiihghhiiihgggggghi",
  "ihgggggghiiiihghhiihjjjjj00000000000000h0h0h0000000000000000000000000000000000000000h0h0h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h0h0h0000000000000000000000000000000000000000h0h0h0000000000000000jjjjjhiihhghiiiihgggggghi",
  "ihhggggghiiiihghhiihj0000000000000000000hhh000000000000000000000000000000000000000000hhh0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000hhh000000000000000000000000000000000000000000hhh000000000000000000000jhiihhghiiiihggggghhi",
  "iihggggghhiihhjhiiih000000000000000000000h00000000000000000000000000000000000000000000h000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h00000000000000000000000000000000000000000000h00000000000000000000000hiiihjhhiihhggggghii",
  "iihhggggghhhhjhhiihh00000000000000000000hhh000000000000000000000000000000000000000000hhh0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000hhh000000000000000000000000000000000000000000hhh0000000000000000000000hhiihhjhhhhggggghhii",
  "iiihgggggggjjjhiiih00000000000000000000h0h0h0000000000000000000000000000000000000000h0h0h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h0h0h0000000000000000000000000000000000000000h0h0h0000000000000000000000hiiihjjjggggggghiii",
  "hiihhhggggjjhhhiihh00000000000000000000h000h0000000000000000000000000000000000000000h000h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h000h0000000000000000000000000000000000000000h000h0000000000000000000000hhiihhhjjgggghhhiih",
  "hiiiihhhgjhhhiiiih000000000000000000000h000h0000000000000000000000000000000000000000h000h00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000h000h0000000000000000000000000000000000000000h000h00000000000000000000000hiiiihhhjghhhiiiih",
  "hhiiiiihhhhiiiiihh000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj00000000000000000000hhiiiiihhhhiiiiihh",
  "ghhhiiiiiiiiiihhh00000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000hhhiiiiiiiiiihhhg",
  "ggghhhiiiiiihhh000000000000000000jjjjjggggggggggggggggggggggggggggggggggggggggggggggggggggjjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjggggggggggggggggggggggggggggggggggggggggggggggggggggjjjjj00000000000000000000hhhiiiiiihhhggg",
  "ggggghhhhhhhh0000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000hhhhhhhhggggg",
  "gggggjjj00000000000000000000000jjjjggjjjjjjjjjjjjjgggggggggggggggggggggggggggggggggggggggggggjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggjjjjggjjjjjjjjjgggggggggggggggggggggggggggggggggggggggggjjjj0000000000000000000000000jjjggggg",
  "ggggjjj000000000000000000000000jjjgggjkkjkkjkkkkkjjjjgggggggggggggggggggggggggggggggggggggggggjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjgggjkkjjjkkjkkkkkjjjjgggggggggggggggggggggggggggggggggggggggjjj00000000000000000000000000jjjgggg",
  "ggggjj0000000000000000000000000jjggggjkkjkkjkkgkkjjkjggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkkjkkkjkkjkkjjkjggggggggggggggggggggggggggggggggggggggggjj000000000000000000000000000jjgggg",
  "gggjjj0000000000000000000000000jjggggjkkjkkjkkgkkjjjjggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkkkkkkjkkjkkjjjjggggggggggggggggggggggggggggggggggggggggjj000000000000000000000000000jjjggg",
  "gggjj00000000000000000000000000jjggggjkkkkkjkkkkjjgggggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkjkjkkjkkkkjjgggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000jjggg",
  "ggjjj00000000000000000000000000jjggggjkkjkkjkkjjjggggggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkjjjkkjkkjjjggggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000jjjgg",
  "ggjj000000000000000000000000000jjggggjkkjkkjkkjggggggggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkjgjkkjkkjggggggggggggggggggggggggggggggggggggggggggggggjj00000000000000000000000000000jjgg",
  "gjjj000000000000000000000000000jjggggjkkjkkjkkjgggjjjggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkjgjkkjkkjgggjjjggggggggggggggggggggggggggggggggggggggggjj00000000000000000000000000000jjjg",
  "gjj0000000000000000000000000000jjggggjkkjkkjkkjgggjkjggggggggggggggggggggggggggggggggggggggggggjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjggggjkkjgjkkjkkjgggjkjggggggggggggggggggggggggggggggggggggggggjj000000000000000000000000000000jjg",
  "gjj0000000000000000000000000000jjjgggjjjjjjjjjjgggjjjgggggggggggggggggggggggggggggggggggggggggjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjgggjjjjgjjjjjjjgggjjjgggggggggggggggggggggggggggggggggggggggjjj000000000000000000000000000000jjg",
  "gjj0000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000000000000jjg",
  "jjj00000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjggggggggggggggggggggggggggggggggggggggggggggggggggggggggjjjj0000000000000000000000000000000jjj",
  "jj0000000000000000000000000000000jjjjjggggggggggggggggggggggggggggggggggggggggggggggggggggjjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjggggggggggggggggggggggggggggggggggggggggggggggggggggjjjjj000000000000000000000000000000000jj",
  "jj00000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj0000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
  "jj0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000jj",
];

//// Menu text
//


const font = {
    '0': ["0jjjjj0",
          "jjkkkjj",
          "jkkjkkj","jkkjkkj","jkkjkkj","jkkjkkj","jkkjkkj","jkkjkkj","jjkkkjj","0jjjjj0",],
    '1': ["0jjjj0","jjkkj0","jkkkj0","jjkkj0","0jkkj0","0jkkj0","0jkkj0","jjkkjj","jkkkkj","jjjjjj", ],
    '2': ["0jjjjj0","jjkkkjj","jkkjkkj","jjjjkkj","0jjkkjj","jjkkjj0","jkkjjjj","jkkjkkj","jjkkkjj","0jjjjj0",],
    '3': ["0jjjjj0","jjkkkjj","jkkjkkj","jjjjkkj","00jkkjj","00jjkkj","jjjjkkj","jkkjkkj","jjkkkjj","0jjjjj0",],
    '4': ["0jjjjj0","jjkjkjj","jkkjkkj","jkkjkkj","jkkkkkj","jjjjkkj","000jkkj","000jkkj","000jkjj","000jjj0",],
    '5': ["jjjjjjj","jkkkkkj","jkkjkkj","jkkjjjj","jkkkkjj","jjjjkkj","jjjjkkj","jkkjkkj","jkkkkjj","jjjjjj0",],
    '6': ["0jjjjj0","jjkkkjj","jkkjkkj","jkkjjjj","jkkkkjj","jkkjkkj","jkkjkkj","jkkjkkj","jjkkkjj","0jjjjj0",],
    '7': ["jjjjjjj","jkkkkkj","jkkjkkj","jjjjkkj","00jkkkj","0jjkkjj","0jkkkj0","0jkkjj0","0jjkj00","00jjj00",],
    '8': ["0jjjjj0","jjkkkjj","jkkjkkj","jkkjkkj","jjkkkjj","jkkjkkj","jkkjkkj","jkkjkkj","jjkkkjj","0jjjjj0",],
    '9': ["0jjjjj0","jjkkkjj","jkkjkkj","jkkjkkj","jjkkkkj","0jjjkkj","jjjjkkj","jkkjkkj","jjkkkjj","0jjjjj0",],
    'a': ["111110","110110","110110","111110","110110","110110","110110","110110"],
    'b': ["111110","110110","110110","111100","110110","110110","110110","111100"],
    'c': ["111110","110110","110000","110000","110000","110000","110110","111110"],
    'd': ["111100","110110","110110","110110","110110","110110","110110","111100"],
    'e': ["111110","110110","110000","111100","110000","110000","110110","111110"],
    'f': ["111110","110110","110000","111100","110000","110000","110000","110000"],
    'g': ["111110","110110","110000","110110","110110","110110","110110","111110"],
    'h': ["110110","110110","110110","111110","110110","110110","110110","110110"],
    'i': ["11110","01100","01100","01100","01100","01100","01100","11110"],
    'j': ["111110","000110","000110","000110","000110","000110","110110","111110"],
    'k': ["110110","110110","110110","111100","110110","110110","110110","110110"],
    'l': ["110000","110000","110000","110000","110000","110000","110000","111110"],
    'm': ["11000110","11101110","11111110","11010110","11000110","11000110","11000110","11000110"],
    'n': ["1100110","1110110","1111110","1101110","1100110","1100110","1100110","1100110"],
    'o': ["111110","110110","110110","110110","110110","110110","110110","111110"],
    'p': ["111110","110110","110110","111100","110000","110000","110000","110000"],
    'q': ["111110","110110","110110","110110","110110","110110","110111","111110"],
    'r': ["111110","110110","110110","111100","110110","110110","110110","110110"],
    's': ["111110","110110","110000","011100","000110","000110","110110","111110"],
    't': ["01111","00110","00110","00110","00110","00110","00110","00110"],
    'u': ["110110","110110","110110","110110","110110","110110","110110","111110"],
    'v': ["110110","110110","110110","110110","110110","110110","011110","001110"],
    'w': ["1100011","1100011","1100011","1100011","1101011","1101011","0111110","0010100"],
    'x': ["110110","110110","110110","111110","011100","110110","110110","110110"],
    'y': ["110110","110110","110110","011110","001100","001100","001100","001100"],
    'z': ["11111","11011","00011","01110","11000","11000","11011","11111"],
    'space': ["00000"],
    '.': ["00","0","0","0","0","0","11","11"]
};

const House1 = [
  "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  "eecccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccee",
  "0eedddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddee0",
  "00eccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccce00",
  "00eedddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddee00",
  "000eccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccce000",
  "000eccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccce000",
  "000eddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddde000",
  "000ecdceeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdcebabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabecdce000",
  "000ecdcebabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdcebbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbauuuuabbbbaooooabbbbabbbbannnnabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbecdce000",
  "000ecdcebbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbauuuuabbbbaooooabbbbabbbbannnnabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdcebabbbbabbbbaffffabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbawwwwabbbbattttabbbbabbbbabbbbaooooabbbbabbbbavvvvabbbbabbbbabecdce000",
  "000ecdcebabbbbabbbbaffffabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbawwwwabbbbattttabbbbabbbbabbbbaooooabbbbabbbbavvvvabbbbabbbbabecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdcebbbbauuuuabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaooooabbbbabbbbabbbbabbbbannnnabbbbabbbbaffffabbbbannnnabbbbauuuuabbbecdce000",
  "000ecdcebbbbauuuuabbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbabbbbabbbbaooooabbbbabbbbabbbbabbbbannnnabbbbabbbbaffffabbbbannnnabbbbauuuuabbbecdce000",
  "000ecdceaaaaaaaaaaaaaacccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdceaaaaccccccccccccccccccccccccccccccccccccccccccccccccccccccccaabbbbabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabecdce000",
  "000ecdceyyyaaddddddddddddddddddddddddddddddddddddddddddddddddddddddaaabbbbabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabecdce000",
  "000ecdceyyyyaccccccccccccccccccccccccccccccccccccccccccccccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdceaaaaaadiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiidaabbbbauuuuabbbbattttabbbbabbbbaooooavvvvabbbbabbbbabbbbabbbbabbbbabbbbabbbecdce000",
  "000ecdcebabbbaaippppjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjiaaabbbbauuuuabbbbattttabbbbabbbbaooooavvvvabbbbabbbbabbbbabbbbabbbbabbbbabbbecdce000",
  "000ecdcebabbbbaippppjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaecdce000",
  "000ecdceaaaaaaaippppffffffffffffffffffffffffffffffffffffffffjjjjiabbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbauuuuabbbbabbbbabbbbaooooabecdce000",
  "000ecdcebbbbabaipppfffffffffgggggfgggggfgggggfggffggfffffffffjjjiabbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaooabecdce000",
  "000ecdcebbbbabaippffffffffffggfggfggfggfggfggfgggfggffffffffffjjiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccccccccccccccccccccaaaaaecdce000",
  "000ecdceaaaaaaaippffffffffffggfggfggfggfggffffggggggffffffffffjjiababbbbabbbbaffffabbbbavvvvabbbbabbbbabbacddddddddddddddddddddddddddddcaabbbecdce000",
  "000ecdcebavvvvaippffffffffffggfggfggggffggggffggfgggffffffffffjjiababbbbabbbbaffffabbbbavvvvabbbbabbbbabbacdccccccccccccccccccccccccccdcaaaaaecdce000",
  "000ecdcebavvvvaippffffffffffggfggfggffffggffffggffggffffffffffjjiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiiiiiiiiiiiiiiiiiiiiiiicdcabbabecdce000",
  "000ecdceaaaaaaaippffffffffffggfggfggffffggffffggffggffffffffffjjiabbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdceaaaaaaaippffffffffffggfggfggffffggfggfggffggffffffffffjjiabbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebbbbayaipppfffffffffgggggfggffffgggggfggffggfffffffffnjjiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdcigaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdcebbbbayaippppffffffffffffffffffffffffffffffffffffffffnnjjiababbbbabbbbabbbbabbbbaxxxxaooooabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceaaaaaaaippppjnnhnhhnhhnhhnhhnnhhnhhnhhnhhnnnnnnnnnnnnjjjiababbbbabbbbabbbbabbbbaxxxxaooooabbbbabbacdcigaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebabbbbaippppjjnhnhhnhhnhhnhhnnhhnhhnhhnhhnnnnnnhhhnnjjjjiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebabbbbaippppjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjhhhhjjjjiabbbattttabbbbabbbbabbbbannnnabbbbattttaacdcigaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdceaaaaaaaippppjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjhhhhhhjjjiabbbattttabbbbabbbbabbbbannnnabbbbattttaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdceuuuuabaippppjjjjjsssssssssssssssssssssssssssssssssssssssiaaaaaazaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceuuuuabaippppjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiabannnnabbbbabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceaaaaaaaippppjjjjjjssssssssssssssssssssssssssssssssssssssiabannnnabbbbabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebaxxxxaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaooabecdce000",
  "000ecdcebaxxxxaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiabbbabbbbabbbbabbbbaooooabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaooabecdce000",
  "000ecdceaaaaaaaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiabbbabbbbabbbbabbbbaooooabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdceaaaaaaaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaatttecdce000",
  "000ecdcevvvvabaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiababbbbaooooabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaatttecdce000",
  "000ecdcevvvvabaippppjjjjjjjshhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhiababbbbaooooabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdceaaaaaaaippppggggggggggggggggggggggggggggggggggggggggggggiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebabbbbaipppgggggggggggggggggggggggggggggggggggggggggggggiabbbaooooabbbbabbbbattttabbbbawwwwabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebabbbbaippggggggggggggggggggggggggggggggggggggggggggggggiabbbaooooabbbbabbbbattttabbbbawwwwabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdceaaaaaaaipgggggggggggggggggggggggggggggggggggggggggggggggiaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaqqaaicdcaavvvecdce000",
  "000ecdcexxxxaaaiggggggggggggggggggggggggggggggggggggggggggggggggiaaabbbbavvvvabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaakkkkkkqaicdcaavvvecdce000",
  "000ecdcexxxxaaccccccccccccccccccccccccccccccccccccccccccccccccccccaabbbbavvvvabbbbabbbbabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaakkkkkkqaicdcaaaaaecdce000",
  "000ecdceaaaaaaaddddddddddddddddddddddddddddddddddddddddddddddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaqqaaicdcaaaaaecdce000",
  "000ecdcebabbbbaccccccccccccccccccccccccccccccccccccccccccccccccccabbbabbbbaffffabbbbabbbbabbbbabbbbannnnaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebabbbbaaddddddddddddddddddddddddddddddddddddddddddddddddaabbbabbbbaffffabbbbabbbbabbbbabbbbannnnaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbabbbbattttabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaoooecdce000",
  "000ecdcebbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbabbbbattttabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaoooecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebannnnaooooabbbbabbbbabbbbabbbbaooooabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebannnnaooooabbbbabbbbabbbbabbbbaooooabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebbbbabbbbabbbbaooooabbbbabbbbabbbbabbbbannnnaooooabbbbabbbbabbbbabbbbabbbbabbbbabbbbannnnabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdcebbbbabbbbabbbbaooooabbbbabbbbabbbbabbbbannnnaooooabbbbabbbbabbbbabbbbabbbbabbbbabbbbannnnabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdcigaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcebabbbbabbbbabbbbabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbawwwwabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdciiaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdcebabbbbabbbbabbbbabbbbabbbbattttabbbbabbbbabbbbabbbbabbbbawwwwabbbbabbbbabbbbabbbbabbbbabbbbabbbbaacdcigaaaaaaaaaaaaaaaaaaaaaicdcabbabecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdceuuuuabbbbabbbbabbbbabbbbabbbbabbbbauuuuabbbbabbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbabbbbabbbbabbacdcigaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceuuuuabbbbabbbbabbbbabbbbabbbbabbbbauuuuabbbbabbbbabbbbabbbbabbbbabbbbabbbbaffffabbbbabbbbabbbbabbacdciiaaaaaaaaaaaaaaaaaaaaaicdcaabbbecdce000",
  "000ecdceaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacdciiaaaaaaaaaaaaaaaaaaaaaicdcaaaaaecdce000",
  "000ecdcellllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllccciiiiiiiiiiiiiiiiiiiiiiiiccclllllecdce000",
  "00eecdceelllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllmmkkrkkkkkkkkkkkkkkkkkkkkkkkkqkkmmlleecdcee00",
  "00eccdcce00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmkkrkkkkkkkkkkkkkkkkkkkkkkkkqkkmm00eccdcce00",
  "00ecdcdce00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmrkkrkkkkkkkkkkkkkkkkkkkkkkqkkqmm00ecdcdce00",
  "00eccccce00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmrkkrkkkkkkkkkkkkkkkkkkkkkkqkkqmm00eccccce00",
  "00eecccee00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmrkkrrrrkkkkkkkkkkkkkkkkkqqqkkqmm00eecccee00",
  "000eeeee000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmrkkkrrrrrrkkkkkkkkkkkqqqqqkkkqmm000eeeee000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmrrkkrrrrrrrrrrkkkqqqqqqqqqkkqqmm00000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrkkkkkrrrrrrrrrqqqqqqqqkkkkqmmm00000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrrkkkkkkkrrrrrqqqqqqkkkkkkqqmmm00000000000",
  "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrkkkkkkkkkkkrqqkkkkkkkkkkqmmm000000000000",
  "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrrrrkkkkkkkkkkkkkkkkkkkqqqmmm000000000000",
  "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrrrrrrkkkkkkkkkkkkkqqqqqmmm0000000000000",
  "0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmrrrrrrrrrrkkkkkqqqqqqqqqmmm0000000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmmmrrrrrrrrrrqqqqqqqqqmmmm00000000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmmmmmmrrrrrrqqqqqqqmmmmmmm00000000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmmmmmmmrrqqqmmmmmmmmm0000000000000000",
  "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmmmmmmmmmmmmmmm0000000000000000000",
  "000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000mmmmmmmmm00000000000000000000000",
];

const background = [ // Currently used in the bar and outside
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "llllllllllllllllllllllllllllllll",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
  "mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm",
];


// Sprite flip logic

function flipSprite(spriteData) {
    return spriteData.map(row => row.split('').reverse().join('')); //yeah idk this peak google work
}

const PIXEL_SIZE = 1;   // Changes size of pixels

function hitboxcreation(width, height) { // Creates a hitbox for debugging
    const pattern = [];

    // First row: full width
    pattern.push("1".repeat(width));

    // Remaining rows: just "1"
    for (let i = 1; i < height; i++) {
        pattern.push("1".repeat(width))
    }

    return pattern;
}
function hitbox(spriteData, screenX, screenY, CurrentPalette) { // Just sprite render but different
    // Height = number of rows
    const spriteHeight = spriteData.length;
    // Width = length of the top row
    const spriteWidth = spriteData[0].length;

// Inside the nested for-loops:
for (let y = 0; y < spriteHeight; y++) { // Go through full height
    const row = spriteData[y];           // read single row
    
    for (let x = 0; x < row.length; x++) { // go through full width
        
        const color = CurrentPalette;  // Color of hitbox
            ctx.fillStyle = color;              // Fill color is color
            ctx.fillRect(                       // Fill a pixel
                screenX + x * PIXEL_SIZE,       // Position x
                screenY + y * PIXEL_SIZE,       // Position y
                PIXEL_SIZE - 0.333,                     // Width / transparency
                PIXEL_SIZE - 0.333                      // Height / transparency
            );
    }   
    }
}
function drawPixelSprite(spriteData, screenX, screenY, CurrentPalette) { // Draw function: Sprite, horizontal pos, vertical pos

    // Height = number of rows

    const spriteHeight = spriteData.length;

    // Width = length of the top row

    const spriteWidth = spriteData[0].length;

// Inside the nested for-loops:
for (let y = 0; y < spriteHeight; y++) { // Go through full height
    const row = spriteData[y];           // read single row
    
    for (let x = 0; x < row.length; x++) { // go through full width
        const char = row[x];               // Read individual character
        
        const color = CurrentPalette[char];  // Color of Pixel equals color(pixel)
        
        if (color !== 'transparent') { // If there's a color and it's not transparent
            ctx.fillStyle = color;              // Fill color is color
            ctx.fillRect(                       // Fill a pixel
                screenX + x * PIXEL_SIZE,       // Position x
                screenY + y * PIXEL_SIZE,       // Position y
                PIXEL_SIZE,                     // Width
                PIXEL_SIZE                      // Height
            );
        }
    }   
    }
}

// only used for background to speed up performance
function drawPixelSprite2(spriteData, screenX, screenY, CurrentPalette) { // Draw function: Sprite, horizontal pos, vertical pos

    // Height = number of rows

    const spriteHeight = spriteData.length;

    // Width = length of the top row

    const spriteWidth = spriteData[0].length;

// Inside the nested for-loops:
for (let y = 0; y < spriteHeight; y++) { // Go through full height
    const row = spriteData[y];           // read single row
    
    for (let x = 0; x < row.length; x++) { // go through full width
        const char = row[x];               // Read individual character
        
        const color = CurrentPalette[char];  // Color of Pixel equals color(pixel)
        
        if (color !== 'transparent') { // If there's a color and it's not transparent
            ctx.fillStyle = color;              // Fill color is color
            ctx.fillRect(                       // Fill a pixel
                screenX + x * PIXEL_SIZE*10,       // Position x
                screenY + y * PIXEL_SIZE*10,       // Position y
                PIXEL_SIZE*10,                     // Width
                PIXEL_SIZE*10                      // Height
            );
        }
    }   
    }
}


let currentSprite;           // Player Sprite
let Bottle1Sprite = Bottle1; // 1st bottle sprite
let Bottle2Sprite = Bottle1; // 2nd bottle sprite
let Bottle3Sprite = Bottle1; // 3rd bottle sprite
let Bottle4Sprite = Bottle1; // 4th bottle sprite
let Bottle5Sprite = Bottle1; // 5th bottle sprite
let Bottle6Sprite = Bottle1; // 6th bottle sprite
let Bottle7Sprite = Bottle1; // 7th bottle sprite

const Bottles = {
    b1: 0, // 1st bottle drinks left
    b2: 0, // 2nd bottle drinks left
    b3: 0, // 3rd bottle drinks left
    b4: 0, // 4th bottle drinks left
    b5: 0, // 5th bottle drinks left
    b6: 0, // 6th bottle drinks left
    b7: 0  // 7th bottle drinks left
}

// Draw: Rendering
function draw() {

    const px = Math.floor(player.x); // Only here cause of py for bobbing
    
    let bob = 0; // Changes Y level of Player [ref: ]

    // Bottle logic (Must be in draw to be read)
    function bottleEffect() {
        player.speed += 0.25;                          // Speed up player
        player.nauseaValue += 1;                       // Increase nausea
        player.nausea = player.nauseaValue.toString(); // Update drawn nausea level
        
    }

// Animations logic
//

let DrankInAnim = false; // If player drank in animation variable
if (player.drinking) {
    // Player drinking animation cycle

    const drinkSprites = [PlayerDrink1, PlayerDrink2, PlayerDrink3]; // Drinking frames
    currentSprite = drinkSprites[player.drinkFrame];                 // Change the frame
        if (currentSprite == PlayerDrink1) {DrankInAnim = false;}    // If on first frame, change varable to false
        if (currentSprite == PlayerDrink3 && player.drinkTimer == 1) // If on last frame
        {
            const BottleSprites = [Bottle1, bottle2, bottle3, bottle4, bottle5]; // Bottle frames
            if (!DrankInAnim) {                                                  // If already drank during animation
                DrankInAnim = true;                                              // Turn on drank during animation

                // Bottle 1

             if (Bottles.b1 < 4 ) {                // If bottle isn't empty
        Bottles.b1 += 1;                           // Lower bottle sips
        Bottle1Sprite = BottleSprites[Bottles.b1]; // Change bottle sprite
        bottleEffect();                            // Add the effect of the bottle
             }
             // bottle 2

        else if (Bottles.b1 == 4 && Bottles.b2 < 4 ) { // If last bottle is empty and current isn't
        Bottles.b2 += 1;
        Bottle2Sprite = BottleSprites[Bottles.b2];
        bottleEffect();
             }
             // bottle 3

        else if (Bottles.b2 == 4 && Bottles.b3 < 4) {
        Bottles.b3 += 1;
        Bottle3Sprite = BottleSprites[Bottles.b3];
        bottleEffect();
             }
             // bottle 4

        else if (Bottles.b3 == 4 && Bottles.b4 < 4) {
        Bottles.b4 += 1;
        Bottle4Sprite = BottleSprites[Bottles.b4];
        bottleEffect();
             }
             // bottle 5

        else if (Bottles.b4 == 4 && Bottles.b5 < 4) {
        Bottles.b5 += 1;
        Bottle5Sprite = BottleSprites[Bottles.b5];
        bottleEffect();
             }
             // bottle 6

        else if (Bottles.b5 == 4 && Bottles.b6 < 4) {
        Bottles.b6 += 1;
        Bottle6Sprite = BottleSprites[Bottles.b6];
        bottleEffect();
             }
             // bottle 3

        else if (Bottles.b6 == 4 && Bottles.b7 < 4) {
        Bottles.b7 += 1;
        Bottle7Sprite = BottleSprites[Bottles.b7];
        bottleEffect();
             }
             
            }
        }   
} else if (player.IsWalking && player.grounded) { // If player is walking and is grounded
    // Walk bob + frame


    // There's an error right here where if player didn't walk a full cycle,
    // it will cause the frame changing to become erratic
    bob = Math.sin(player.animTime) * 1;                                 // Bobbing calculation
    const period = bob * 256;                                            // Frame change speed
    const frame = Math.floor(player.animTime / period) % 2;              // Which frame to use
    currentSprite = (frame === 0) ? playerSpriteLeft : playerSpriteMove; // Sprite changer
} else if (!player.grounded) {        // If player isn't grounded
    currentSprite = playerSpriteJump; // Change sprite to jump/fall sprite
} else if (player.grounded && player.falling) {
    const fallSprites = [PlayerFall1, PlayerFall2, PlayerFall3]; // Falling frames
    currentSprite = fallSprites[player.FallFrame];               // Change the frame

} else if (player.standing) {
    const standSprites = [PlayerStand1, PlayerStand2];
    currentSprite = standSprites[player.standingFrame];
}
else {
    currentSprite = playerSpriteLeft;} // Idle sprite

const py = Math.floor(player.y + bob); // Player drawn y pos (has bob for movement)

// Flip for right-facing
if (player.facing === 1) {                     // If player is turned
    currentSprite = flipSprite(currentSprite); // Flip sprite
}

function drawText(str, startX, startY, CurrentPalette, gap) { // text, x pos, y pos, color-palette, gap between text
  let x = startX;                        // idk why this is needed, it just is
  GameData.centering = (str.length*3.33333);
  
  for (let i = 0; i < str.length; i++) { // Go through characters
    const ch = str[i].toLowerCase();     // Read character
    const sprite = font[ch];             // Uses font.ch (eg: font.0, font.1, 2, 3, ect)
    
    if (sprite) {                         // If there's a sprite
      drawPixelSprite(sprite, x, startY, CurrentPalette); // Draw sprite
      x += sprite[0].length * PIXEL_SIZE - gap;  // Letter width -1 pixel gap
    }

    if (!sprite) {                         // If there's not a sprite
      drawPixelSprite("00000", x, startY, CurrentPalette); // Draw sprite
      x += 5 * PIXEL_SIZE - gap;  // Letter width -1 pixel gap
    }
    // always advance — even for unknown chars (keeps spacing consistent)
  }
}

    if (!GameData.ResetCycle && GameData.levelnum == 1) {
    //Draw

// Draw game
drawPixelSprite2(background, 0, 0, palette)
    function drawAllBottles(startX, y, palette) {
        const bottleSprites = [
            Bottle7Sprite,
            Bottle6Sprite,
            Bottle5Sprite,
            Bottle4Sprite,
            Bottle3Sprite,
            Bottle2Sprite,
            Bottle1Sprite
      ];
        let x = startX;
        for (let sprite of bottleSprites) {
           drawPixelSprite(sprite, x, y, palette);
         x += 16; // spacing between bottles
      }
}
// usage:
drawAllBottles(105, 2, palette);

drawPixelSprite(Menu,          0,   0, palette); // Menu
drawText(player.health,        54, 32, palette, 1); // Menu health amount
drawText(player.nausea,        81,  4, palette, 1); // Menu nausea amount
drawText(player.gold,          256, 4, palette, 1);// Menu gold amount
drawText(player.mp,           246, 32, palette, 1); // Menu mp amount
drawPixelSprite(House1, 10, 140, housecolors); // bottle 2
drawPixelSprite(currentSprite, px, py, palette); // Draw player


GameData.level = "town"
if (GameData.leveltimer > 0) {
    GameData.leveltimer--;
    drawText(`Level is ${GameData.level}`,           GAME_WIDTH/2.7825, 50, palette3, -1); // Level
}
}

    if (!GameData.ResetCycle && GameData.levelnum == 2) {
    //Draw
    console.log("Frame");

// Draw game
drawPixelSprite2(background, 0, 0, housecolors)
    function drawAllBottles(startX, y, palette) {
        const bottleSprites = [
            Bottle7Sprite,
            Bottle6Sprite,
            Bottle5Sprite,
            Bottle4Sprite,
            Bottle3Sprite,
            Bottle2Sprite,
            Bottle1Sprite
      ];
        let x = startX;
        for (let sprite of bottleSprites) {
           drawPixelSprite(sprite, x, y, palette);
         x += 16; // spacing between bottles
      }
}
// usage:
drawAllBottles(105, 2, palette);

drawPixelSprite(Menu,          0,   0, palette); // Menu
drawText(player.health,        54, 32, palette, 1); // Menu health amount
drawText(player.nausea,        81,  4, palette, 1); // Menu nausea amount
drawText(player.gold,          256, 4, palette, 1);// Menu gold amount
drawText(player.mp,           246, 32, palette, 1); // Menu mp amount
drawPixelSprite(currentSprite, px, py, palette, 1); // Draw player

GameData.level = "bar"
if (GameData.leveltimer > 0) {
    GameData.leveltimer--;
    drawText(`Level is ${GameData.level}`,           GAME_WIDTH/2.7825, 50, palette3, -1); // Menu mp amount
}
}

if (GameData.ResetCycle && player.lives > 0) {
    ctx.fillStyle = '#212121'; // Background colour
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); // Fill everything with background
    drawText("you have fallen", GAME_WIDTH/2 - GameData.centering, 100, palette2, -1);
    drawText( `${player.lives} Lives left`, GAME_WIDTH/2 - GameData.centering, 110, palette2, -1);
    console.log("resetting");
    GameData.ResetTimer--;
    if (GameData.ResetTimer == 0) {
        GameData.ResetCycle = false;
        GameData.ResetTimer = 128;
        player.lives -= 1;
            player.standing = true; // Start standing animation
    }

}

if (player.lives <= 0) {
    ctx.fillStyle = '#212121'; // Background colour
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT); // Fill everything with background
    drawText("you have died", GAME_WIDTH/2 - GameData.centering, 100, palette2, -1);
    drawText( "dead as hell", GAME_WIDTH/2 - GameData.centering, 110, palette2, -1);
    console.log("resetting");
    GameData.ResetTimer--;
    if (GameData.ResetTimer == 0) {
        GameData.ResetCycle = false;
        player.lives -= 1;
            player.standing = true; // Start standing animation
    }

}
if (GameData.debug == true) {
    drawText(`x ${player.x}`, 10, 50, palette2, -1)
    drawText(`y ${-player.y + 208}`, 10, 60, palette2, -1)
    drawText(`lives ${player.lives}`, 10, 70, palette2, -1)
    drawText(`d frame ${player.drinkFrame}`, 10, 80, palette2, -1)
    drawText(`f frame ${player.FallFrame}`, 10, 90, palette2, -1)
    drawText(`s frame ${player.standingFrame}`, 10, 100, palette2, -1)
    drawText(`speed ${player.speed}`, 10, 110, palette2, -1)
    drawText(`fps ${fps}`, 10, 120, palette2, -1)
    hitbox(currentSprite, px, py, 'red')
    drawText(`t ${player.animTime}`, 100, 70, palette2, -1)
    drawText(`lcw ${GameData.levelchangewait}`, 100, 80, palette2, -1)
    if (GameData.levelnum == 1) {
    drawText(`door collide ${collides(player, objs.door)}`, 100, 60, palette2, -1)
    hitbox(hitboxcreation(21, 60), 121, 174, 'biege') // Paul Bunion
    }
}
}

let lastTime = performance.now();
let frameCount = 0;
let fps = 0;

function fpsLoop() {
const now = performance.now();
frameCount++;

// Update FPS every second
if (now - lastTime >= 1000) {
fps = frameCount;
frameCount = 0;
lastTime = now;
document.getElementById('fpsCounter').textContent = `FPS: ${fps}`;
}
}

// Main loop
function gameLoop() {
    update(); // Internal logic
    draw();   // Draw stuff
    requestAnimationFrame(gameLoop); // Request game loop
    requestAnimationFrame(fpsLoop);  // Request fps loop
}
gameLoop(); // Game loop

// Adding some lines to not have that number of lines,,,,

// Plans:
//
// 1. Adding in-depth notes for easier bug fixing.
//
// 2. Fixing the walk animation bug.
//
// 3. Making a smaller bottle sprite change system

// Current code version: 3



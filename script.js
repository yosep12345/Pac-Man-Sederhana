// Ambil elemen canvas dan konteks
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreSpan = document.getElementById('score');
const restartBtn = document.getElementById('restartBtn');

// Ukuran grid dan sel
const gridSize = 15; // 15x15
const cellSize = canvas.width / gridSize;

// Status permainan
let gameOver = false;
let win = false;
let score = 0;

// Posisi Pac-Man
let pacman = {
    x: 7,
    y: 7,
    dir: 'right' // arah menghadap untuk animasi (opsional)
};

// Posisi hantu (sederhana, 2 hantu)
let ghosts = [
    { x: 5, y: 5, dir: 'right' },
    { x: 9, y: 9, dir: 'left' }
];

// Makanan (dots) - array 2D, true = ada makanan
let dots = [];
for (let i = 0; i < gridSize; i++) {
    dots[i] = [];
    for (let j = 0; j < gridSize; j++) {
        // Jangan tempatkan makanan di posisi awal Pac-Man atau hantu
        if ((i === pacman.x && j === pacman.y) || 
            (i === ghosts[0].x && j === ghosts[0].y) || 
            (i === ghosts[1].x && j === ghosts[1].y)) {
            dots[i][j] = false;
        } else {
            dots[i][j] = true;
        }
    }
}

// Variabel untuk mengontrol pergerakan (debounce)
let keyPressed = false;

// Inisialisasi game
function init() {
    gameOver = false;
    win = false;
    score = 0;
    scoreSpan.textContent = score;

    pacman = { x: 7, y: 7, dir: 'right' };

    ghosts = [
        { x: 5, y: 5, dir: 'right' },
        { x: 9, y: 9, dir: 'left' }
    ];

    // Reset dots
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if ((i === pacman.x && j === pacman.y) || 
                (i === ghosts[0].x && j === ghosts[0].y) || 
                (i === ghosts[1].x && j === ghosts[1].y)) {
                dots[i][j] = false;
            } else {
                dots[i][j] = true;
            }
        }
    }

    draw();
}

// Gambar semua elemen
function draw() {
    // Bersihkan canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar grid (opsional, garis bantu)
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
    }

    // Gambar makanan (dots)
    ctx.fillStyle = '#ffd966';
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if (dots[i][j]) {
                ctx.beginPath();
                ctx.arc(i * cellSize + cellSize/2, j * cellSize + cellSize/2, cellSize/6, 0, 2 * Math.PI);
                ctx.fill();
            }
        }
    }

    // Gambar Pac-Man
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    // Sesuaikan mulut berdasarkan arah (sederhana, gambar lingkaran penuh)
    ctx.arc(pacman.x * cellSize + cellSize/2, pacman.y * cellSize + cellSize/2, cellSize/2 - 2, 0, 2 * Math.PI);
    ctx.fill();
    // Mata (opsional)
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(pacman.x * cellSize + cellSize/2 - 3, pacman.y * cellSize + cellSize/2 - 5, 2, 0, 2 * Math.PI);
    ctx.fill();

    // Gambar hantu
    ghosts.forEach(ghost => {
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(ghost.x * cellSize + cellSize/2, ghost.y * cellSize + cellSize/2, cellSize/2 - 2, 0, 2 * Math.PI);
        ctx.fill();
        // Mata
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ghost.x * cellSize + cellSize/2 - 4, ghost.y * cellSize + cellSize/2 - 4, 3, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ghost.x * cellSize + cellSize/2 + 4, ghost.y * cellSize + cellSize/2 - 4, 3, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(ghost.x * cellSize + cellSize/2 - 4, ghost.y * cellSize + cellSize/2 - 4, 1.5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ghost.x * cellSize + cellSize/2 + 4, ghost.y * cellSize + cellSize/2 - 4, 1.5, 0, 2 * Math.PI);
        ctx.fill();
    });

    // Jika game over
    if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff4444';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2);
    } else if (win) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#44ff44';
        ctx.font = 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('YOU WIN!', canvas.width/2, canvas.height/2);
    }
}

// Gerakkan Pac-Man berdasarkan input
function movePacman(dx, dy) {
    if (gameOver || win) return;

    let newX = pacman.x + dx;
    let newY = pacman.y + dy;

    // Cek batas grid
    if (newX < 0 || newX >= gridSize || newY < 0 || newY >= gridSize) return;

    // Update posisi
    pacman.x = newX;
    pacman.y = newY;

    // Makan dot jika ada
    if (dots[newX][newY]) {
        dots[newX][newY] = false;
        score += 10;
        scoreSpan.textContent = score;
    }

    // Cek apakah semua dot sudah habis?
    let dotsRemaining = false;
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            if (dots[i][j]) {
                dotsRemaining = true;
                break;
            }
        }
    }
    if (!dotsRemaining) {
        win = true;
    }

    // Cek tabrakan dengan hantu
    ghosts.forEach(ghost => {
        if (ghost.x === pacman.x && ghost.y === pacman.y) {
            gameOver = true;
        }
    });

    draw();
}

// Gerakkan hantu secara acak sederhana (setiap interval)
function moveGhosts() {
    if (gameOver || win) return;

    ghosts.forEach(ghost => {
        // Pilih arah acak (0: atas, 1: kanan, 2: bawah, 3: kiri)
        const dir = Math.floor(Math.random() * 4);
        let dx = 0, dy = 0;
        switch (dir) {
            case 0: dy = -1; break; // atas
            case 1: dx = 1; break;  // kanan
            case 2: dy = 1; break;  // bawah
            case 3: dx = -1; break; // kiri
        }

        let newX = ghost.x + dx;
        let newY = ghost.y + dy;

        // Pastikan dalam batas
        if (newX >= 0 && newX < gridSize && newY >= 0 && newY < gridSize) {
            ghost.x = newX;
            ghost.y = newY;
        }
    });

    // Cek tabrakan setelah hantu bergerak
    ghosts.forEach(ghost => {
        if (ghost.x === pacman.x && ghost.y === pacman.y) {
            gameOver = true;
        }
    });

    draw();
}

// Event listener untuk keyboard
document.addEventListener('keydown', (e) => {
    if (keyPressed) return; // sederhana, cegah multiple input cepat
    keyPressed = true;

    switch (e.key) {
        case 'ArrowUp':
            movePacman(0, -1);
            break;
        case 'ArrowDown':
            movePacman(0, 1);
            break;
        case 'ArrowLeft':
            movePacman(-1, 0);
            break;
        case 'ArrowRight':
            movePacman(1, 0);
            break;
        default: return;
    }

    // Setelah bergerak, hantu bergerak (agar lebih responsif, kita panggil moveGhosts di sini juga)
    // Tapi kita sudah punya interval untuk hantu. Agar tidak double, kita biarkan interval yang handle.
    // Namun kita ingin hantu bergerak setelah pemain, jadi kita panggil manual sekali.
    moveGhosts();

    // Reset keyPressed setelah jeda (agar tidak spam)
    setTimeout(() => { keyPressed = false; }, 150);
});

// Interval untuk menggerakkan hantu secara otomatis (setiap 500ms)
let ghostInterval = setInterval(() => {
    moveGhosts();
}, 500);

// Tombol restart
restartBtn.addEventListener('click', () => {
    init();
});

// Inisialisasi pertama
init();

// Bersihkan interval saat halaman ditutup (opsional)
window.addEventListener('beforeunload', () => {
    clearInterval(ghostInterval);
});
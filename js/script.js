// ==== VARIABLES DEL JUEGO ====

// Obtenemos el <canvas> desde el HTML
const canvas = document.getElementById("canvas");
// El contexto es como el "lápiz" que dibuja dentro del canvas
const ctx = canvas.getContext("2d");

// Cada cuadrito del juego mide 20 píxeles
const box = 20;

// La serpiente se guarda como un arreglo de bloques (cada bloque tiene x, y)
let snake;

// La comida es un bloque que aparece en una posición aleatoria
let food;

// Dirección actual de la serpiente (inicia sin moverse)
let direction;

// El puntaje del jugador
let score;

// Guardamos aquí el intervalo del juego (setInterval)
let game;

// Color de la serpiente (por defecto verde)
let snakeColor = "lime";

// Ajuste del canvas al tamaño de la pantalla
function resizeCanvas() {
  canvas.width = Math.min(window.innerWidth * 0.9, 600);
  canvas.height = Math.min(window.innerHeight * 0.6, 600);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ==== FUNCIONES ====

// Inicia o reinicia el juego
function startGame() {
  // Ocultamos el menú (pantalla inicial o de game over)
  document.getElementById("menu").style.display = "none";

  // Reiniciamos variables
  snake = [{ x: Math.floor(canvas.width / 2 / box) * box, y: Math.floor(canvas.height / 2 / box) * box }]; // posición inicial
  food = getRandomFood();       // generamos la primera comida
  direction = null;             // aún no se mueve
  score = 0;                    // reiniciamos el puntaje

  // Mostramos el puntaje en pantalla
  document.querySelector(".score").textContent = score;

  // Iniciamos el bucle del juego (dibuja cada 100 ms)
  clearInterval(game);          
  game = setInterval(draw, 100);
}

// Dibuja todo el juego
function draw() {
  //Dibujar el fondo
  ctx.fillStyle = "#13171D";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  //Dibujar la comida
  ctx.fillStyle = "red";
  ctx.fillRect(food.x, food.y, box, box);

  //Dibujar la serpiente
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = snakeColor;
    ctx.fillRect(snake[i].x, snake[i].y, box, box);
    ctx.strokeStyle = "black";
    ctx.strokeRect(snake[i].x, snake[i].y, box, box);
  }

  // Posición de la cabeza actual
  let headX = snake[0].x;
  let headY = snake[0].y;

  // Movemos la cabeza según la dirección
  if (direction === "LEFT") headX -= box;
  if (direction === "RIGHT") headX += box;
  if (direction === "UP") headY -= box;
  if (direction === "DOWN") headY += box;

  // Revisamos si se comió la comida
  if (headX === food.x && headY === food.y) {
    score++;
    document.querySelector(".score").textContent = score;
    food = getRandomFood(); // genera nueva comida
  } else {
    snake.pop(); // si no comió, quitamos la cola
  }

  // Creamos la nueva cabeza
  let newHead = { x: headX, y: headY };

  //Colisiones
  if (
    headX < 0 || headY < 0 ||
    headX >= canvas.width || headY >= canvas.height ||
    collide(newHead, snake)
  ) {
    clearInterval(game);
    showGameOver();
    return;
  }

  // se agrega la nueva cabeza al inicio del arreglo
  snake.unshift(newHead);
}

// Revisa si la cabeza choca con el cuerpo
function collide(head, array) {
  for (let i = 0; i < array.length; i++) {
    if (head.x === array[i].x && head.y === array[i].y) {
      return true;
    }
  }
  return false;
}

// Genera comida en una posición aleatoria dentro del canvas
function getRandomFood() {
  let cols = Math.floor(canvas.width / box);
  let rows = Math.floor(canvas.height / box);
  return {
    x: Math.floor(Math.random() * cols) * box,
    y: Math.floor(Math.random() * rows) * box
  };
}

// Muestra el menú de Game Over
function showGameOver() {
  const menu = document.getElementById("menu");
  menu.style.display = "flex";
  menu.querySelector("h2").textContent = "GAME OVER";
  menu.querySelector("#playBtn").textContent = "REINTENTAR :<";
}

// ==== EVENTOS ====

// Teclado
document.addEventListener("keydown", function(event) {
  if (event.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (event.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (event.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (event.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});

// Selección de personaje
document.querySelectorAll(".character").forEach(c => {
  c.addEventListener("click", () => {
    document.querySelectorAll(".character").forEach(ch => ch.classList.remove("selected"));
    c.classList.add("selected");
    snakeColor = c.dataset.color;
  });
});

// Botón JUGAR / REINTENTAR
document.getElementById("playBtn").addEventListener("click", startGame);

// ==== CONTROLES TÁCTILES PARA CELULAR ====

// Función que se llama desde botones
function setDirection(dir) {
  if (dir === "LEFT" && direction !== "RIGHT") direction = "LEFT";
  if (dir === "RIGHT" && direction !== "LEFT") direction = "RIGHT";
  if (dir === "UP" && direction !== "DOWN") direction = "UP";
  if (dir === "DOWN" && direction !== "UP") direction = "DOWN";
}

// Gestos swipe
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});

canvas.addEventListener("touchend", (e) => {
  let dx = e.changedTouches[0].clientX - touchStartX;
  let dy = e.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0 && direction !== "LEFT") direction = "RIGHT";
    else if (dx < 0 && direction !== "RIGHT") direction = "LEFT";
  } else {
    if (dy > 0 && direction !== "UP") direction = "DOWN";
    else if (dy < 0 && direction !== "DOWN") direction = "UP";
  }
});

import MovingDirection from "./MovingDirection.js";

export default class Pacman {
  constructor(x, y, tileSize, velocity, tileMap) {
    this.x = x;
    this.y = y;
    this.tileSize = tileSize;
    this.velocity = velocity;
    this.tileMap = tileMap;

    this.currentMovingDirection = null;
    this.requestedMovingDirection = null;

    this.pacmanAnimationTimerDefault = 10;
    this.pacmanAnimationTimer = null;
    this.pacmanRotation = this.Rotation.right;

    this.wakaTimer = 0;
    this.mouthOpen = true;

    document.addEventListener("keydown", this.#keydown);
  }

  Rotation = {
    right: 0,
    down: 1,
    left: 2,
    up: 3,
  };

  draw(ctx) {
    this.#move();
    this.#animate(); // Rotate based on direction

    ctx.save();
    ctx.translate(this.x + this.tileSize / 2, this.y + this.tileSize / 2);
    ctx.rotate((this.pacmanRotation * 90 * Math.PI) / 180);

    ctx.fillStyle = "yellow";
    ctx.beginPath();

    // Mouth animation
    const maxMouth = 0.25;
    const minMouth = 0.02;

    // Oscillate mouth
    const mouthSize = this.mouthOpen ? maxMouth : minMouth;

    ctx.arc(0, 0, this.tileSize / 2, mouthSize * Math.PI, (2 - mouthSize) * Math.PI);
    ctx.lineTo(0, 0);
    ctx.fill();
    ctx.restore();
  }

  #animate() {
    if (this.currentMovingDirection != null) {
      this.wakaTimer++;
      if (this.wakaTimer > 5) { // Speed of animation
        this.mouthOpen = !this.mouthOpen;
        this.wakaTimer = 0;
      }
    }
  }

  #move() {
    if (this.currentMovingDirection !== this.requestedMovingDirection) {
      if (Number.isInteger(this.x / this.tileSize) &&
        Number.isInteger(this.y / this.tileSize)) {

        // Only change direction if no wall is there
        if (!this.tileMap.didCollideWithEnvironment(
            this.x, this.y, this.requestedMovingDirection
          )) {
          this.currentMovingDirection = this.requestedMovingDirection;
        }
      }
    }

    if (this.tileMap.didCollideWithEnvironment(
        this.x, this.y, this.currentMovingDirection
      )) {
      this.pacmanAnimationTimer = null;
      this.pacmanRotation = this.Rotation.right; // Reset or keep logic
      return;
    } else if (this.currentMovingDirection != null &&
      this.pacmanAnimationTimer == null) {
      this.pacmanAnimationTimer = this.pacmanAnimationTimerDefault;
    }

    switch (this.currentMovingDirection) {
      case MovingDirection.up:
        this.y -= this.velocity;
        this.pacmanRotation = this.Rotation.up;
        break;
      case MovingDirection.down:
        this.y += this.velocity;
        this.pacmanRotation = this.Rotation.down;
        break;
      case MovingDirection.left:
        this.x -= this.velocity;
        this.pacmanRotation = this.Rotation.left;
        break;
      case MovingDirection.right:
        this.x += this.velocity;
        this.pacmanRotation = this.Rotation.right;
        break;
    }
  }

  #keydown = (event) => {
    // Up
    if (event.keyCode == 38) {
      if (this.currentMovingDirection == MovingDirection.down)
        this.currentMovingDirection = MovingDirection.up;
      this.requestedMovingDirection = MovingDirection.up;
    }
    // Down
    if (event.keyCode == 40) {
      if (this.currentMovingDirection == MovingDirection.up)
        this.currentMovingDirection = MovingDirection.down;
      this.requestedMovingDirection = MovingDirection.down;
    }
    // Left
    if (event.keyCode == 37) {
      if (this.currentMovingDirection == MovingDirection.right)
        this.currentMovingDirection = MovingDirection.left;
      this.requestedMovingDirection = MovingDirection.left;
    }
    // Right
    if (event.keyCode == 39) {
      if (this.currentMovingDirection == MovingDirection.left)
        this.currentMovingDirection = MovingDirection.right;
      this.requestedMovingDirection = MovingDirection.right;
    }
  };
}

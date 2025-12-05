import MovingDirection from "./MovingDirection.js";
import PathFinder from "./PathFinder.js";

export default class Ghost {
  constructor(x, y, tileSize, velocity, tileMap, color, aiStrategy) {
    this.x = x;
    this.y = y;
    this.tileSize = tileSize;
    this.velocity = velocity;
    this.tileMap = tileMap;
    this.color = color;
    this.aiStrategy = aiStrategy; // "random", "chase", "ambush"

    this.movingDirection = MovingDirection.down;
    this.directionTimerDefault = this.#random(10, 20);
    this.directionTimer = this.directionTimerDefault;

    this.scared = false;

    // Eye direction logic
    this.eyeOffsetX = 0;
    this.eyeOffsetY = 0;
  }

  draw(ctx) {
    this.#move();
    this.#drawGhost(ctx);
  }

  #drawGhost(ctx) {
    const x = this.x;
    const y = this.y;
    const size = this.tileSize;

    ctx.fillStyle = this.color;
    ctx.beginPath();

    // Head
    ctx.arc(x + size / 2, y + size / 2, size / 2, Math.PI, 0);
    // Body
    ctx.lineTo(x + size, y + size);
    // Legs (Simple zig zag)
    ctx.lineTo(x + size * 0.85, y + size * 0.85);
    ctx.lineTo(x + size * 0.70, y + size);
    ctx.lineTo(x + size * 0.55, y + size * 0.85);
    ctx.lineTo(x + size * 0.40, y + size);
    ctx.lineTo(x + size * 0.25, y + size * 0.85);
    ctx.lineTo(x + size * 0.10, y + size);
    ctx.lineTo(x, y + size);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x + size * 0.35 + this.eyeOffsetX, y + size * 0.4 + this.eyeOffsetY, size * 0.15, 0, Math.PI * 2);
    ctx.arc(x + size * 0.65 + this.eyeOffsetX, y + size * 0.4 + this.eyeOffsetY, size * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = "blue";
    ctx.beginPath();
    ctx.arc(x + size * 0.35 + this.eyeOffsetX * 1.5, y + size * 0.4 + this.eyeOffsetY * 1.5, size * 0.06, 0, Math.PI * 2);
    ctx.arc(x + size * 0.65 + this.eyeOffsetX * 1.5, y + size * 0.4 + this.eyeOffsetY * 1.5, size * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  #move() {
    if (this.#didCollideWithEnvironment(this.x, this.y, this.movingDirection)) {
      this.#decideDirection();
    } else {
      this.#changeDirectionIfPossible();
    }

    // Update eye offset based on direction
    const offset = 2;
    switch (this.movingDirection) {
      case MovingDirection.up:
        this.eyeOffsetY = -offset;
        this.eyeOffsetX = 0;
        break;
      case MovingDirection.down:
        this.eyeOffsetY = offset;
        this.eyeOffsetX = 0;
        break;
      case MovingDirection.left:
        this.eyeOffsetX = -offset;
        this.eyeOffsetY = 0;
        break;
      case MovingDirection.right:
        this.eyeOffsetX = offset;
        this.eyeOffsetY = 0;
        break;
    }

    switch (this.movingDirection) {
      case MovingDirection.up:
        this.y -= this.velocity;
        break;
      case MovingDirection.down:
        this.y += this.velocity;
        break;
      case MovingDirection.left:
        this.x -= this.velocity;
        break;
      case MovingDirection.right:
        this.x += this.velocity;
        break;
    }
  }

  #changeDirectionIfPossible() {
    // Only change direction at intersections (when centered on a tile)
    if (Number.isInteger(this.x / this.tileSize) && Number.isInteger(this.y / this.tileSize)) {

      // 检查是否在路口（有多于2个方向可选，或者当前方向受阻）
      const availableDirections = this.#getAvailableDirections();
      if (availableDirections.length > 2 || availableDirections.indexOf(this.movingDirection) === -1) {
        this.#decideDirection();
      }
    }
  }

  #getAvailableDirections() {
    const dirs = [MovingDirection.up, MovingDirection.down, MovingDirection.left, MovingDirection.right];
    return dirs.filter(dir => !this.#didCollideWithEnvironment(this.x, this.y, dir));
  }

  #decideDirection() {
    // 获取 Pacman 位置 (从全局变量或者传入，这里假设 tileMap 可以访问 pacman)
    // 暂时通过 TileMap 获取 Pacman 实例引用，我们需要修改 TileMap 或在此处传入
    const pacman = this.tileMap.pacmanRef;
    if (!pacman) return;

    let targetX = pacman.x;
    let targetY = pacman.y;

    // --- AI 策略 ---
    if (this.aiStrategy === "ambush") {
      // 预判 Pacman 前方 4 格
      switch (pacman.currentMovingDirection) {
        case MovingDirection.up:
          targetY -= 4 * this.tileSize;
          break;
        case MovingDirection.down:
          targetY += 4 * this.tileSize;
          break;
        case MovingDirection.left:
          targetX -= 4 * this.tileSize;
          break;
        case MovingDirection.right:
          targetX += 4 * this.tileSize;
          break;
      }
    } else if (this.aiStrategy === "random") {
      // 保持随机
      const dirs = this.#getAvailableDirections();
      // 不走回头路
      const opposite = this.#getOppositeDirection(this.movingDirection);
      const validDirs = dirs.filter(d => d !== opposite);

      if (validDirs.length > 0) {
        this.movingDirection = validDirs[Math.floor(Math.random() * validDirs.length)];
      } else {
        this.movingDirection = opposite; // 死胡同回头
      }
      return;
    }

    // 使用 A* 或 简单的曼哈顿距离方向选择
    // 由于 A* 每帧计算太重，我们在这里简化：选择离目标最近的有效方向

    const dirs = this.#getAvailableDirections();
    // 禁止直接回头，除非没路走
    const opposite = this.#getOppositeDirection(this.movingDirection);
    let validDirs = dirs.filter(d => d !== opposite);
    if (validDirs.length === 0) validDirs = dirs; // Dead end

    let bestDir = null;
    let minDistance = Infinity;

    for (const dir of validDirs) {
      let nextX = this.x;
      let nextY = this.y;
      switch (dir) {
        case MovingDirection.up:
          nextY -= this.tileSize;
          break;
        case MovingDirection.down:
          nextY += this.tileSize;
          break;
        case MovingDirection.left:
          nextX -= this.tileSize;
          break;
        case MovingDirection.right:
          nextX += this.tileSize;
          break;
      }

      const dist = Math.sqrt((nextX - targetX) ** 2 + (nextY - targetY) ** 2);
      if (dist < minDistance) {
        minDistance = dist;
        bestDir = dir;
      }
    }

    if (bestDir != null) this.movingDirection = bestDir;
  }

  #getOppositeDirection(dir) {
    switch (dir) {
      case MovingDirection.up:
        return MovingDirection.down;
      case MovingDirection.down:
        return MovingDirection.up;
      case MovingDirection.left:
        return MovingDirection.right;
      case MovingDirection.right:
        return MovingDirection.left;
    }
  }

  #didCollideWithEnvironment(x, y, direction) {
    return this.tileMap.didCollideWithEnvironment(x, y, direction);
  }

  #random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  collideWith(pacman) {
    const size = this.tileSize / 2;
    if (
      this.x < pacman.x + size &&
      this.x + size > pacman.x &&
      this.y < pacman.y + size &&
      this.y + size > pacman.y
    ) {
      return true;
    }
    return false;
  }
}

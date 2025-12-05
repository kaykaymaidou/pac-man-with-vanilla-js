import MovingDirection from "./MovingDirection.js";

export default class TileMap {
  constructor(tileSize) {
    this.tileSize = tileSize;
    this.yellowDot = new Image();
    this.yellowDot.src = "";
    this.wall = new Image();
    this.wall.src = "";

    this.map = [];
    this.pacmanRef = null; // Used by Ghosts for AI
    this.dotsRemaining = 0;
  }

  setMap(mapData) {
    this.map = mapData;
    this.countDots();
  }

  countDots() {
    this.dotsRemaining = 0;
    for (let row = 0; row < this.map.length; row++) {
      for (let col = 0; col < this.map[row].length; col++) {
        if (this.map[row][col] === 0) {
          this.dotsRemaining++;
        }
      }
    }
  }

  draw(ctx) {
    for (let row = 0; row < this.map.length; row++) {
      for (let col = 0; col < this.map[row].length; col++) {
        let tile = this.map[row][col];
        if (tile === 1) {
          this.#drawWall(ctx, col, row, this.tileSize);
        } else if (tile === 0) {
          this.#drawDot(ctx, col, row, this.tileSize);
        }
      }
    }
  }

  #drawWall(ctx, column, row, size) {
    ctx.fillStyle = "#1919a6";
    ctx.fillRect(column * size, row * size, size, size);

    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.strokeRect(column * size, row * size, size, size);
  }

  #drawDot(ctx, column, row, size) {
    ctx.fillStyle = "yellow";
    const radius = size / 8;
    ctx.beginPath();
    ctx.arc(
      column * size + size / 2,
      row * size + size / 2,
      radius,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  getPacman(velocity) {
    for (let row = 0; row < this.map.length; row++) {
      for (let col = 0; col < this.map[row].length; col++) {
        if (this.map[row][col] === 4) {
          this.map[row][col] = 0; // Replace spawn point with dot
          this.dotsRemaining++; // Count this dot
          return {
            x: col * this.tileSize,
            y: row * this.tileSize
          };
        }
      }
    }
  }

  getGhosts(velocity) {
    const ghosts = [];
    for (let row = 0; row < this.map.length; row++) {
      for (let col = 0; col < this.map[row].length; col++) {
        if (this.map[row][col] === 6) {
          this.map[row][col] = 0; // Replace spawn point with dot
          this.dotsRemaining++; // Count this dot
          ghosts.push({
            x: col * this.tileSize,
            y: row * this.tileSize
          });
        }
      }
    }
    return ghosts;
  }

  setCanvasSize(canvas) {
    if (this.map.length > 0) {
      canvas.width = this.map[0].length * this.tileSize;
      canvas.height = this.map.length * this.tileSize;
    }
  }

  didCollideWithEnvironment(x, y, direction) {
    if (direction == null) return;

    if (Number.isInteger(x / this.tileSize) &&
      Number.isInteger(y / this.tileSize)) {

      let nextRow = 0;
      let nextCol = 0;
      const row = y / this.tileSize;
      const col = x / this.tileSize;

      switch (direction) {
        case MovingDirection.right:
          nextCol = col + 1;
          nextRow = row;
          break;
        case MovingDirection.left:
          nextCol = col - 1;
          nextRow = row;
          break;
        case MovingDirection.up:
          nextRow = row - 1;
          nextCol = col;
          break;
        case MovingDirection.down:
          nextRow = row + 1;
          nextCol = col;
          break;
      }

      // Boundary check
      if (nextRow < 0 || nextRow >= this.map.length || nextCol < 0 || nextCol >= this.map[0].length) {
        return true;
      }

      const tile = this.map[nextRow][nextCol];
      if (tile === 1) return true;
    }
    return false;
  }

  eatDot(x, y) {
    const row = y / this.tileSize;
    const col = x / this.tileSize;
    if (Number.isInteger(row) && Number.isInteger(col)) {
      if (this.map[row][col] === 0) {
        this.map[row][col] = 5; // Set to empty
        this.dotsRemaining--;
        return true;
      }
    }
    return false;
  }

  allDotsEaten() {
    return this.dotsRemaining <= 0;
  }
}

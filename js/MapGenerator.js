export default class MapGenerator {
  constructor(rows, cols) {
    // 保证行列是奇数，方便生成围墙
    this.rows = rows % 2 === 0 ? rows + 1 : rows;
    this.cols = cols % 2 === 0 ? cols + 1 : cols;
  }

  generate() {
    // 初始化全墙壁 (1)
    let map = Array.from({
      length: this.rows
    }, () => Array(this.cols).fill(1));

    // 递归回溯生成迷宫
    // 0: Path (Dot), 1: Wall
    this.#carvePassagesFrom(1, 1, map);

    // 添加环路：随机移除一些墙壁，避免死胡同太多
    this.#addLoops(map, Math.floor(this.rows * this.cols * 0.05));

    // 添加外墙保护
    for (let r = 0; r < this.rows; r++) {
      map[r][0] = 1;
      map[r][this.cols - 1] = 1;
    }
    for (let c = 0; c < this.cols; c++) {
      map[0][c] = 1;
      map[this.rows - 1][c] = 1;
    }

    // 设置出生点
    // Pacman Center
    const centerR = Math.floor(this.rows / 2);
    const centerC = Math.floor(this.cols / 2);
    map[centerR][centerC] = 4; // Pacman

    // Ghosts Corners (ensure they are empty first)
    this.#ensureEmpty(map, 1, 1);
    map[1][1] = 6;

    this.#ensureEmpty(map, 1, this.cols - 2);
    map[1][this.cols - 2] = 6;

    this.#ensureEmpty(map, this.rows - 2, 1);
    map[this.rows - 2][1] = 6;

    this.#ensureEmpty(map, this.rows - 2, this.cols - 2);
    map[this.rows - 2][this.cols - 2] = 6;

    return map;
  }

  #ensureEmpty(map, r, c) {
    if (map[r][c] === 1) map[r][c] = 0;
  }

  #carvePassagesFrom(cx, cy, map) {
    const directions = [{
        x: 0,
        y: -2
      }, {
        x: 0,
        y: 2
      },
      {
        x: -2,
        y: 0
      }, {
        x: 2,
        y: 0
      }
    ].sort(() => Math.random() - 0.5); // Shuffle

    map[cy][cx] = 0;

    for (let dir of directions) {
      const nx = cx + dir.x;
      const ny = cy + dir.y;

      if (ny > 0 && ny < this.rows - 1 && nx > 0 && nx < this.cols - 1 && map[ny][nx] === 1) {
        map[cy + dir.y / 2][cx + dir.x / 2] = 0; // Remove wall between
        this.#carvePassagesFrom(nx, ny, map);
      }
    }
  }

  #addLoops(map, count) {
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * (this.rows - 2)) + 1;
      const c = Math.floor(Math.random() * (this.cols - 2)) + 1;
      if (map[r][c] === 1) {
        // 只有当移除墙壁后连通两路才移除
        let neighbors = 0;
        if (map[r + 1][c] === 0) neighbors++;
        if (map[r - 1][c] === 0) neighbors++;
        if (map[r][c + 1] === 0) neighbors++;
        if (map[r][c - 1] === 0) neighbors++;

        if (neighbors >= 2) {
          map[r][c] = 0;
        }
      }
    }
  }
}

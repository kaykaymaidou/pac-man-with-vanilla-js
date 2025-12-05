import Ghost from "./Ghost.js";

export default class GhostFactory {
  constructor(tileMap, tileSize, velocity) {
    this.tileMap = tileMap;
    this.tileSize = tileSize;
    this.velocity = velocity;
  }

  createGhosts(spawnPoints) {
    const ghosts = [];
    // 定义幽灵类型配置
    // 0: Blinky (Red) - Chase
    // 1: Pinky (Pink) - Ambush
    // 2: Inky (Cyan) - Random/Mix
    // 3: Clyde (Orange) - Random

    const configs = [{
        color: "red",
        strategy: "chase"
      },
      {
        color: "pink",
        strategy: "ambush"
      },
      {
        color: "cyan",
        strategy: "random"
      },
      {
        color: "orange",
        strategy: "random"
      }
    ];

    spawnPoints.forEach((point, index) => {
      // 循环使用配置，如果幽灵多于4个
      const config = configs[index % configs.length];
      ghosts.push(new Ghost(
        point.x,
        point.y,
        this.tileSize,
        this.velocity,
        this.tileMap,
        config.color,
        config.strategy
      ));
    });

    return ghosts;
  }
}

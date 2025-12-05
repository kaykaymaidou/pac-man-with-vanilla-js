export default class PathFinder {
  constructor(mapData, width, height) {
    this.mapData = mapData;
    this.width = width;
    this.height = height;
  }

  // A* Algorithm
  findPath(startX, startY, targetX, targetY) {
    // 简化坐标为整数网格坐标
    const startNode = {
      x: startX,
      y: startY,
      g: 0,
      h: 0,
      f: 0,
      parent: null
    };
    const targetNode = {
      x: targetX,
      y: targetY
    };

    let openList = [];
    let closedList = [];

    openList.push(startNode);

    // 安全限制，防止无限循环
    let iterations = 0;
    const maxIterations = 1000;

    while (openList.length > 0 && iterations < maxIterations) {
      iterations++;

      // 获取 f 值最小的节点
      let currentNode = openList[0];
      let currentIndex = 0;

      for (let i = 1; i < openList.length; i++) {
        if (openList[i].f < currentNode.f) {
          currentNode = openList[i];
          currentIndex = i;
        }
      }

      // 移出 openList，加入 closedList
      openList.splice(currentIndex, 1);
      closedList.push(currentNode);

      // 找到目标
      if (currentNode.x === targetNode.x && currentNode.y === targetNode.y) {
        let path = [];
        let current = currentNode;
        while (current !== null) {
          path.push({
            x: current.x,
            y: current.y
          });
          current = current.parent;
        }
        return path.reverse(); // 返回从起点到终点的路径
      }

      // 生成子节点 (上下左右)
      let children = [];
      const directions = [{
          x: 0,
          y: -1
        }, {
          x: 0,
          y: 1
        },
        {
          x: -1,
          y: 0
        }, {
          x: 1,
          y: 0
        }
      ];

      for (let dir of directions) {
        const newX = currentNode.x + dir.x;
        const newY = currentNode.y + dir.y;

        // 边界检查
        if (newX < 0 || newX >= this.width || newY < 0 || newY >= this.height) continue;

        // 墙壁检查 (1是墙)
        if (this.mapData[newY][newX] === 1) continue;

        const newNode = {
          x: newX,
          y: newY,
          parent: currentNode,
          g: 0,
          h: 0,
          f: 0
        };
        children.push(newNode);
      }

      for (let child of children) {
        // 如果在 closedList 中，跳过
        if (closedList.some(closedChild => closedChild.x === child.x && closedChild.y === child.y)) continue;

        child.g = currentNode.g + 1;
        child.h = Math.abs(child.x - targetNode.x) + Math.abs(child.y - targetNode.y); // 曼哈顿距离
        child.f = child.g + child.h;

        // 如果 openList 中已有更优路径，跳过
        if (openList.some(openNode => openNode.x === child.x && openNode.y === child.y && child.g > openNode.g)) continue;

        openList.push(child);
      }
    }

    return []; // 没找到路径
  }
}

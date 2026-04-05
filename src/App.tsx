/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Trophy, Hash } from 'lucide-react';

// 定义 12 种特定颜色，严格遵循用户要求的层级顺序（从底层到顶层）
const COLORS = [
  { name: 'Green', hex: '#228B22', gradient: 'radial-gradient(circle at 35% 35%, #32cd32, #228B22, #004d00)' }, // 底层 (Layer 1)
  { name: 'Deep Green', hex: '#006400', gradient: 'radial-gradient(circle at 35% 35%, #008000, #006400, #002d00)' }, // Layer 2
  { name: 'Purple', hex: '#800080', gradient: 'radial-gradient(circle at 35% 35%, #a020f0, #800080, #4b0082)' }, // Layer 3
  { name: 'Bright Gold', hex: '#FFD700', gradient: 'radial-gradient(circle at 35% 35%, #fffacd, #FFD700, #b8860b)' }, // Layer 4
  { name: 'Blue', hex: '#0000FF', gradient: 'radial-gradient(circle at 35% 35%, #1e90ff, #0000FF, #00008b)' }, // Layer 5
  { name: 'Indigo Purple', hex: '#4B0082', gradient: 'radial-gradient(circle at 35% 35%, #9370db, #4B0082, #2e004d)' }, // Layer 6
  { name: 'Dark Orange', hex: '#FF8C00', gradient: 'radial-gradient(circle at 35% 35%, #ffa500, #FF8C00, #8b4513)' }, // Layer 7
  { name: 'Red', hex: '#FF0000', gradient: 'radial-gradient(circle at 35% 35%, #ff4500, #FF0000, #8b0000)' }, // Layer 8
  { name: 'Yellow', hex: '#FFFF00', gradient: 'radial-gradient(circle at 35% 35%, #ffffa0, #FFFF00, #9b9b00)' }, // Layer 9
  { name: 'Turquoise', hex: '#40E0D0', gradient: 'radial-gradient(circle at 35% 35%, #7fffd4, #40E0D0, #008b8b)' }, // Layer 10
  { name: 'Orange', hex: '#FFA500', gradient: 'radial-gradient(circle at 35% 35%, #ffcc00, #FFA500, #cc7a00)' }, // Layer 11
  { name: 'Bronze Gold', hex: '#B87333', gradient: 'radial-gradient(circle at 35% 35%, #cd853f, #B87333, #5c3a1a)' }, // 顶层 (Layer 12)
];

const TUBE_COUNT = 13;
const BALLS_PER_TUBE = 12;

export default function App() {
  // 游戏状态：二维数组，每个内部数组代表一个容器（栈）
  const [tubes, setTubes] = useState<number[][]>([]);
  // 当前选中的容器索引
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  // 步数统计
  const [steps, setSteps] = useState(0);
  // 是否胜利
  const [isWon, setIsWon] = useState(false);

  // 初始化游戏：硬编码实现完美的横向颜色层对齐
  const initGame = useCallback(() => {
    const newTubes: number[][] = Array.from({ length: TUBE_COUNT }, () => []);
    
    // 前 12 个容器，每个装 12 个球
    // 初始状态：完美横向对齐（每层颜色一致，严禁随机）
    for (let level = 0; level < BALLS_PER_TUBE; level++) {
      // level 0 是底层，level 11 是顶层
      for (let tubeIdx = 0; tubeIdx < TUBE_COUNT - 1; tubeIdx++) {
        newTubes[tubeIdx].push(level); // 将颜色索引 level 放入每根管子的对应层级
      }
    }
    
    setTubes(newTubes);
    setSelectedIndex(null);
    setSteps(0);
    setIsWon(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // 检查胜利条件：每个非空容器内的球颜色完全一致且数量为 12
  const checkWin = (currentTubes: number[][]) => {
    let completedCount = 0;
    for (const tube of currentTubes) {
      if (tube.length === 0) continue;
      if (tube.length === BALLS_PER_TUBE) {
        const firstColor = tube[0];
        if (tube.every(color => color === firstColor)) {
          completedCount++;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
    return completedCount === BALLS_PER_TUBE;
  };

  // 处理点击容器逻辑
  const handleTubeClick = (index: number) => {
    if (isWon) return;

    if (selectedIndex === null) {
      // 第一次点击：选中顶部的球
      if (tubes[index].length > 0) {
        setSelectedIndex(index);
      }
    } else if (selectedIndex === index) {
      // 再次点击同一个容器：取消选中
      setSelectedIndex(null);
    } else {
      // 点击第二个容器：尝试移动球
      const sourceTube = [...tubes[selectedIndex]];
      const targetTube = [...tubes[index]];

      // 检查目标容器是否未满
      if (targetTube.length < BALLS_PER_TUBE) {
        // 弹栈 (Pop)
        const ball = sourceTube.pop()!;
        // 压栈 (Push)
        targetTube.push(ball);

        const newTubes = [...tubes];
        newTubes[selectedIndex] = sourceTube;
        newTubes[index] = targetTube;

        setTubes(newTubes);
        setSteps(s => s + 1);
        setSelectedIndex(null);

        // 检查是否胜利
        if (checkWin(newTubes)) {
          setIsWon(true);
        }
      } else {
        // 目标容器已满，切换选中目标
        if (tubes[index].length > 0) {
          setSelectedIndex(index);
        } else {
          setSelectedIndex(null);
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center p-4 font-sans select-none overflow-y-auto">
      {/* 标题栏 */}
      <div className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            色彩排序挑战
          </h1>
          <p className="text-slate-400 text-sm">将横向排列的颜色转换为纵向排列</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-full border border-slate-700">
            <Hash className="w-4 h-4 text-blue-400" />
            <span className="font-mono text-xl">{steps}</span>
          </div>
          <button
            onClick={initGame}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 transition-colors px-6 py-2 rounded-full font-medium shadow-lg shadow-blue-900/20"
          >
            <RotateCcw className="w-4 h-4" />
            重置游戏
          </button>
        </div>
      </div>

      {/* 游戏区域 */}
      <div className="flex-1 flex items-center justify-center w-full overflow-x-auto pb-8">
        <div className="flex gap-4 px-4 min-w-max">
          {tubes.map((tube, tIdx) => (
            <div
              key={tIdx}
              id={`tube-${tIdx}`}
              onClick={() => handleTubeClick(tIdx)}
              className={`relative w-14 h-[584px] rounded-b-3xl border-2 transition-all cursor-pointer flex flex-col-reverse items-center p-1
                ${selectedIndex === tIdx 
                  ? 'border-blue-400 bg-blue-400/10 shadow-[0_0_15px_rgba(96,165,250,0.3)]' 
                  : 'border-slate-700 bg-slate-800/40 hover:bg-slate-800/60'
                }`}
              style={{
                borderRadius: '0 0 28px 28px',
                boxShadow: 'inset 0 -10px 20px rgba(0,0,0,0.3)'
              }}
            >
              {/* 容器内的球 */}
              {tube.map((colorIdx, bIdx) => {
                const isTop = bIdx === tube.length - 1;
                const isSelected = selectedIndex === tIdx && isTop;

                return (
                  <motion.div
                    key={`${tIdx}-${bIdx}-${colorIdx}`}
                    layoutId={`ball-${tIdx}-${bIdx}`}
                    initial={false}
                    animate={{
                      y: isSelected ? -50 : 0,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 25
                    }}
                    className="w-11 h-11 rounded-full mb-1 relative shrink-0"
                    style={{
                      background: COLORS[colorIdx].gradient,
                      boxShadow: 'inset -4px -4px 8px rgba(0,0,0,0.4), 2px 2px 4px rgba(0,0,0,0.3)'
                    }}
                  >
                    {/* 高光效果 */}
                    <div className="absolute top-1.5 left-2 w-3 h-2 bg-white/30 rounded-full rotate-[-45deg]" />
                  </motion.div>
                );
              })}
              
              {/* 容器编号 */}
              <div className="absolute -bottom-8 text-xs text-slate-500 font-mono">
                {tIdx + 1}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 胜利弹窗 */}
      <AnimatePresence>
        {isWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-800 border border-slate-700 p-8 rounded-3xl max-w-md w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-yellow-500" />
              </div>
              <h2 className="text-3xl font-bold mb-2">恭喜胜利！</h2>
              <p className="text-slate-400 mb-8">
                你用了 <span className="text-white font-bold">{steps}</span> 步完成了挑战。
              </p>
              <button
                onClick={initGame}
                className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-blue-900/40"
              >
                再玩一次
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 游戏说明 */}
      <div className="mt-4 text-slate-500 text-xs max-w-2xl text-center leading-relaxed">
        规则：点击容器选中顶部的球，点击另一个未满的容器进行移动。
        目标是让每个容器中只包含一种颜色的小球。
      </div>
    </div>
  );
}

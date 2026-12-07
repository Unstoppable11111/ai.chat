"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  MapPin,
  Trophy,
  Compass,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronRight,
  Eye,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { HoverPrefetchLink } from "@/components/shared/hover-prefetch-link";
import { cn } from "@/lib/utils";

interface RoundData {
  id: number;
  title: string;
  country: string;
  regionHint: string;
  lat: number;
  lng: number;
  sceneImage: string;
  clues: string[];
  trivia: string;
}

const ROUNDS: RoundData[] = [
  {
    id: 1,
    title: "欧陆林荫与铁塔之都",
    country: "法国 · 巴黎 (Paris, France)",
    regionHint: "西欧温带海洋性气候 · 塞纳河流域",
    lat: 48.8584,
    lng: 2.2945,
    sceneImage:
      "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=1600&q=80",
    clues: ["奥斯曼风格弧形灰石建筑", "道路右侧行驶，法文路牌", "塞纳河畔温带悬铃木"],
    trivia: "战神广场（Champ-de-Mars）是巴黎著名的绿地公园，曾作为世博会主会场。",
  },
  {
    id: 2,
    title: "传统町屋与石板巷弄",
    country: "日本 · 京都 (Kyoto, Japan)",
    regionHint: "东亚岛弧 · 关西盆地古都",
    lat: 35.0037,
    lng: 135.7772,
    sceneImage:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80",
    clues: ["全木质町屋建筑与格子窗", "靠左侧行驶，窄巷石板路", "电线杆附带平假名注记"],
    trivia: "京都祇园完好保留了江户时代的传统花街风貌与日式木构聚落。",
  },
  {
    id: 3,
    title: "极光边缘的黑沙苔原",
    country: "冰岛 · 雷克雅未克 (Reykjavik, Iceland)",
    regionHint: "北大西洋中脊 · 亚极地火山岛",
    lat: 64.1466,
    lng: -21.9426,
    sceneImage:
      "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1600&q=80",
    clues: ["北大西洋寒带火山玄武岩苔原", "无高大乔木，低矮黄色警示桩", "太阳天顶角偏低，长阴影"],
    trivia: "冰岛处于大西洋中脊，全岛覆盖大量火山黑沙滩与地热苔原。",
  },
  {
    id: 4,
    title: "古老巨石与广袤沙原",
    country: "埃及 · 吉萨高地 (Giza, Egypt)",
    regionHint: "北非尼罗河三角洲西缘 · 热带沙漠",
    lat: 29.9792,
    lng: 31.1342,
    sceneImage:
      "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1600&q=80",
    clues: ["干旱晴空与高反光黄白细沙", "阿拉伯语路碑与石砌巨构", "典型热带沙漠气候特征"],
    trivia: "胡夫金字塔已有超过 4500 年历史，是古代世界七大奇迹中唯一现存的实体。",
  },
  {
    id: 5,
    title: "大江奔流与超高层天际线",
    country: "中国 · 上海陆家嘴 (Shanghai, China)",
    regionHint: "东亚大陆东岸 · 长江入海口",
    lat: 31.2397,
    lng: 121.4998,
    sceneImage:
      "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1600&q=80",
    clues: ["宽阔江面与轮渡航道", "现代主义摩天楼矩阵与球体广播电视塔", "中文路标与繁华江堤步道"],
    trivia: "上海陆家嘴黄浦江畔是世界上高层建筑最密集的金融中心之一。",
  },
];

const MAP_W = 800;
const MAP_H = 400;

function coordsToSvg(lat: number, lng: number) {
  const x = ((lng + 180) / 360) * MAP_W;
  const y = ((90 - lat) / 180) * MAP_H;
  return { x, y };
}

function buildPolygonPath(coords: Array<[number, number]>): string {
  return (
    coords
      .map(([lat, lng], i) => {
        const { x, y } = coordsToSvg(lat, lng);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ") + " Z"
  );
}

// 遵循等距圆柱投影的世界大洲与代表性岛屿矢量轮廓
const WORLD_LANDMASSES: Array<{ name: string; d: string }> = [
  {
    name: "North America",
    d: buildPolygonPath([
      [70, -162], [71, -135], [68, -95], [60, -64], [47, -53], [41, -70],
      [25, -80], [29, -90], [21, -97], [15, -84], [8, -78], [14, -92],
      [22, -106], [32, -117], [48, -125], [60, -148], [62, -166],
    ]),
  },
  {
    name: "Greenland",
    d: buildPolygonPath([
      [82, -45], [81, -18], [70, -22], [60, -44], [66, -54], [76, -68],
    ]),
  },
  {
    name: "Iceland",
    d: buildPolygonPath([
      [66.2, -24], [66.2, -13.5], [63.4, -14], [63.5, -23.5],
    ]),
  },
  {
    name: "South America",
    d: buildPolygonPath([
      [12, -72], [10, -61], [0, -50], [-6, -35], [-23, -43], [-38, -57],
      [-55, -67], [-52, -74], [-18, -71], [-5, -81], [6, -77],
    ]),
  },
  {
    name: "UK & Ireland",
    d: buildPolygonPath([
      [58.5, -6], [58.5, -1.5], [51, 1.5], [50.2, -5.5], [54, -9.5],
    ]),
  },
  {
    name: "Europe",
    d: buildPolygonPath([
      [70, 28], [66, 40], [55, 42], [47, 39], [41, 29], [37, 23],
      [40, 18], [44, 13], [43, 5], [36, -6], [43, -9], [48, -4],
      [53, 5], [57, 9], [60, 5], [69, 17],
    ]),
  },
  {
    name: "Africa",
    d: buildPolygonPath([
      [36, -6], [37, 10], [32, 32], [12, 44], [11, 51], [-4, 40],
      [-26, 33], [-35, 20], [-22, 14], [-5, 11], [5, 2], [5, -10],
      [15, -17], [28, -13],
    ]),
  },
  {
    name: "Madagascar",
    d: buildPolygonPath([
      [-12, 49], [-16, 50], [-25, 47], [-25, 44], [-16, 44],
    ]),
  },
  {
    name: "Asia",
    d: buildPolygonPath([
      [68, 42], [73, 80], [72, 135], [66, 174], [58, 162], [44, 136],
      [39, 128], [35, 129], [38, 122], [31, 122], [22, 114], [10, 106],
      [2, 103], [16, 97], [22, 90], [8, 77], [23, 68], [26, 56],
      [13, 45], [29, 34], [37, 27], [42, 41], [55, 43],
    ]),
  },
  {
    name: "Japan",
    d: buildPolygonPath([
      [45, 142], [43, 145], [36, 141], [31, 131], [34, 130], [39, 139],
    ]),
  },
  {
    name: "Indonesia & Borneo",
    d: buildPolygonPath([
      [6, 117], [1, 119], [-8, 115], [-7, 105], [4, 96], [2, 109],
    ]),
  },
  {
    name: "Australia",
    d: buildPolygonPath([
      [-12, 131], [-12, 142], [-26, 153], [-38, 149], [-35, 135],
      [-34, 115], [-22, 114],
    ]),
  },
  {
    name: "New Zealand",
    d: buildPolygonPath([
      [-35, 173], [-38, 178], [-46, 168], [-43, 170],
    ]),
  },
];

// 计算地球两点间大圆距离 (Haversine Formula)
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function calculateScore(distanceKm: number): number {
  if (distanceKm <= 25) return 5000;
  return Math.max(0, Math.round(5000 * Math.exp(-distanceKm / 2200)));
}

export function GeoDetectiveGame() {
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [guessPin, setGuessPin] = useState<{ lat: number; lng: number } | null>(null);
  const [roundSubmitted, setRoundSubmitted] = useState(false);
  const [roundScore, setRoundScore] = useState(0);
  const [roundDistance, setRoundDistance] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [showClues, setShowClues] = useState(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);
  const [isSceneZoomed, setIsSceneZoomed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const currentRound = ROUNDS[currentRoundIndex];
  const mapSvgRef = useRef<SVGSVGElement>(null);

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (roundSubmitted || isGameOver) return;
    const svg = mapSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));

    const lng = Number(((x / rect.width) * 360 - 180).toFixed(4));
    const lat = Number((90 - (y / rect.height) * 180).toFixed(4));
    setGuessPin({ lat, lng });
  };

  const handleSubmitGuess = () => {
    if (!guessPin || roundSubmitted) return;
    const dist = getDistanceKm(guessPin.lat, guessPin.lng, currentRound.lat, currentRound.lng);
    const score = calculateScore(dist);
    setRoundDistance(dist);
    setRoundScore(score);
    setTotalScore((prev) => prev + score);
    setRoundSubmitted(true);
  };

  const handleNextRound = () => {
    if (currentRoundIndex + 1 < ROUNDS.length) {
      setCurrentRoundIndex((prev) => prev + 1);
      setGuessPin(null);
      setRoundSubmitted(false);
      setShowClues(false);
      setIsSceneZoomed(false);
    } else {
      setIsGameOver(true);
    }
  };

  const handleRestart = () => {
    setCurrentRoundIndex(0);
    setGuessPin(null);
    setRoundSubmitted(false);
    setRoundScore(0);
    setRoundDistance(0);
    setTotalScore(0);
    setIsGameOver(false);
    setShowClues(false);
    setIsSceneZoomed(false);
    setIsMapExpanded(false);
  };

  const imgHasError = Boolean(failedImages[currentRound.id]);

  // 构造弧线路径
  const arcPath = (() => {
    if (!roundSubmitted || !guessPin) return "";
    const p1 = coordsToSvg(guessPin.lat, guessPin.lng);
    const p2 = coordsToSvg(currentRound.lat, currentRound.lng);
    const mx = (p1.x + p2.x) / 2;
    const my = Math.min(p1.y, p2.y) - Math.min(70, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.25);
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  })();

  return (
    <div className="relative w-full rounded-[24px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--shadow-panel)] overflow-hidden select-none">
      {/* 顶部勘察回合栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 sm:px-5 py-3">
        <div className="flex items-center gap-2.5">
          <HoverPrefetchLink
            href="/experiments"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">实验室</span>
          </HoverPrefetchLink>

          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--accent-tech)]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              第 {currentRoundIndex + 1} / {ROUNDS.length} 轮 · {currentRound.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/12 px-3 py-1 text-xs font-mono font-semibold text-[var(--text-primary)] tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-[var(--accent-bronze)]" aria-hidden="true" />
            <span>{totalScore.toLocaleString()} / 25,000</span>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            title="重新开始探案"
            aria-label="重新开始探案"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 主体：清晰分栏，绝无 hover 自动改尺寸导致的坐标漂移 */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 街景探索视窗 */}
        <div
          className={cn(
            "relative min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] bg-[#101827] overflow-hidden",
            isMapExpanded ? "lg:col-span-5" : "lg:col-span-7"
          )}
        >
          {!imgHasError ? (
            <Image
              key={currentRound.id}
              src={currentRound.sceneImage}
              alt={currentRound.title}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority={currentRoundIndex === 0}
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [currentRound.id]: true }))
              }
              className={cn(
                "object-cover transition-transform duration-500 ease-out",
                isSceneZoomed ? "scale-125" : "scale-100"
              )}
            />
          ) : (
            /* 外链弱网/离线优雅降级卡：精致经纬氛围视觉与实景提示，绝不黑屏 */
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#142033] via-[#1c2b42] to-[#121a29] text-slate-100">
              <div className="rounded-full border border-sky-400/30 bg-sky-400/10 p-4 mb-4">
                <Compass className="w-8 h-8 text-sky-300" />
              </div>
              <p className="text-xs font-mono tracking-widest uppercase text-sky-300">
                CARTOGRAPHIC FIELD BRIEFING
              </p>
              <h3 className="mt-2 text-lg font-semibold text-white">{currentRound.title}</h3>
              <p className="mt-1.5 text-xs text-slate-300 max-w-sm">
                当前环境无法直连远端实景图床，已自动切换为勘察档案模式。请结合下方环境线索在海图上标定位置：
              </p>
              <ul className="mt-4 space-y-1.5 text-left text-xs text-slate-200 max-w-sm bg-black/25 border border-white/10 rounded-xl p-3.5">
                <li className="text-sky-200 font-medium">{currentRound.regionHint}</li>
                {currentRound.clues.map((c, idx) => (
                  <li key={idx}>• {c}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent" />

          {/* 街景顶部工具：线索开关 + 放大镜 */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-start justify-between gap-2">
            <div className="space-y-2 max-w-xs">
              <button
                type="button"
                onClick={() => setShowClues((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-900 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                <span>{showClues ? "收起侦探线索" : "展开环境线索"}</span>
              </button>

              {showClues && (
                <div className="rounded-2xl bg-slate-950/90 backdrop-blur-md border border-white/15 p-3.5 text-xs text-slate-200 space-y-1.5 shadow-xl">
                  <div className="text-[11px] font-semibold text-sky-300">环境观测记录</div>
                  {currentRound.clues.map((c, i) => (
                    <p key={i} className="leading-relaxed">
                      • {c}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {!imgHasError && (
              <button
                type="button"
                onClick={() => setIsSceneZoomed((z) => !z)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 text-white hover:bg-slate-900 cursor-pointer"
                title={isSceneZoomed ? "还原视角" : "放大观察细节"}
                aria-label="切换街景放大"
              >
                {isSceneZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
            )}
          </div>

          {roundSubmitted && (
            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-emerald-400/40 p-4 text-slate-100 shadow-2xl space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>真实坐标：{currentRound.country}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{currentRound.trivia}</p>
            </div>
          )}
        </div>

        {/* 右侧：全大洲等距圆柱投影世界海图 */}
        <div
          className={cn(
            "flex flex-col border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--surface-ivory)]",
            isMapExpanded ? "lg:col-span-7" : "lg:col-span-5"
          )}
        >
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border-subtle)]">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-tech)]" aria-hidden="true" />
              <span>{roundSubmitted ? "误差测算结果" : "点击世界海图标定坐标"}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsMapExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {isMapExpanded ? (
                <>
                  <Minimize2 className="w-3 h-3" />
                  <span>标准比例</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3 h-3" />
                  <span>放大海图</span>
                </>
              )}
            </button>
          </div>

          <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] p-3 flex items-center justify-center bg-[#0f1c2e]">
            <svg
              ref={mapSvgRef}
              onClick={handleMapClick}
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="w-full h-auto max-h-[380px] rounded-xl border border-sky-400/20 bg-[#0d192b] cursor-crosshair"
              role="img"
              aria-label="世界大洲矢量海图，点击插旗进行地理猜测"
            >
              <defs>
                <pattern id="geo-graticule" width="80" height="50" patternUnits="userSpaceOnUse">
                  <path
                    d="M 80 0 L 0 0 0 50"
                    fill="none"
                    stroke="rgba(148, 197, 255, 0.1)"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect width={MAP_W} height={MAP_H} fill="url(#geo-graticule)" />

              <line
                x1="0"
                y1={MAP_H / 2}
                x2={MAP_W}
                y2={MAP_H / 2}
                stroke="rgba(56, 189, 248, 0.25)"
                strokeDasharray="4 4"
              />
              <line
                x1={MAP_W / 2}
                y1="0"
                x2={MAP_W / 2}
                y2={MAP_H}
                stroke="rgba(56, 189, 248, 0.25)"
                strokeDasharray="4 4"
              />

              <g data-testid="world-continents">
                {WORLD_LANDMASSES.map((land) => (
                  <path
                    key={land.name}
                    d={land.d}
                    fill="#263b54"
                    stroke="#6ba4d6"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                  />
                ))}
              </g>

              {guessPin && (() => {
                const pos = coordsToSvg(guessPin.lat, guessPin.lng);
                return (
                  <g>
                    <circle cx={pos.x} cy={pos.y} r="10" fill="#38bdf8" opacity="0.28" />
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r="5"
                      fill="#38bdf8"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                    />
                  </g>
                );
              })()}

              {roundSubmitted && guessPin && (() => {
                const p2 = coordsToSvg(currentRound.lat, currentRound.lng);
                return (
                  <g>
                    <path
                      d={arcPath}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                    />
                    <circle cx={p2.x} cy={p2.y} r="11" fill="#10b981" opacity="0.3" />
                    <circle
                      cx={p2.x}
                      cy={p2.y}
                      r="5.5"
                      fill="#10b981"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                    />
                  </g>
                );
              })()}
            </svg>
          </div>

          <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
            {!roundSubmitted ? (
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-mono text-[var(--text-secondary)] truncate">
                  {guessPin
                    ? `已标定：${guessPin.lat.toFixed(2)}°, ${guessPin.lng.toFixed(2)}°`
                    : "请点击上方海图落子插旗"}
                </div>
                <button
                  type="button"
                  disabled={!guessPin}
                  onClick={handleSubmitGuess}
                  className="btn-studio-primary px-4 py-2 text-xs disabled:opacity-40 cursor-pointer shrink-0"
                >
                  确认标定
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                    本轮得分 +{roundScore.toLocaleString()} / 5,000
                  </span>
                  <span className="text-[var(--text-secondary)] tabular-nums">
                    大圆误差 {roundDistance.toLocaleString()} km
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--surface-recessed)] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.round((roundScore / 5000) * 100)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleNextRound}
                  className="w-full btn-studio-primary py-2.5 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>
                    {currentRoundIndex + 1 < ROUNDS.length ? "进入下一轮勘察" : "查看最终勘察报告"}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isGameOver && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[var(--surface-card)] border border-[var(--border-default)] p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/40 flex items-center justify-center text-[var(--accent-bronze)]">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                全球街景勘察报告完成
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                已完成全部 5 处地标的经纬标定与 Haversine 误差评估。
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-ivory)] border border-[var(--border-subtle)] text-2xl font-mono font-bold text-[var(--text-primary)] tabular-nums">
              {totalScore.toLocaleString()} / 25,000
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {totalScore > 20000
                ? "顶级空间地理侦探：你对全球植被、建筑与经纬直觉极其精准。"
                : totalScore > 12000
                ? "资深环球勘察者：准确把握了各大洲气候与人文景观线索。"
                : "见习地理探员：再来一局磨砺环境线索研判力吧。"}
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="w-full btn-studio-primary py-2.5 text-xs cursor-pointer"
            >
              重新开始挑战
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

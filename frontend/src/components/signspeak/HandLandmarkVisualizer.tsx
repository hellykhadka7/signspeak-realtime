import { GestureSpec, HAND_CONNECTIONS } from '@/data/signspeakCatalog';

interface HandLandmarkVisualizerProps {
  gesture: GestureSpec;
  accentColor: string;
  boneColor: string;
  nodeFill: string;
  nodeStroke: string;
  badgeTextColor?: string;
  showDistances?: boolean;
  showBoundingBox?: boolean;
  showLandmarkIndices?: boolean;
  compact?: boolean;
}

export const HandLandmarkVisualizer = ({
  gesture,
  accentColor,
  boneColor,
  nodeFill,
  nodeStroke,
  badgeTextColor = '#0A0B0D',
  showDistances = true,
  showBoundingBox = true,
  showLandmarkIndices = false,
  compact = false,
}: HandLandmarkVisualizerProps) => {
  const xs = gesture.points.map((p) => p[0]);
  const ys = gesture.points.map((p) => p[1]);
  const minX = Math.max(6, Math.min(...xs) - 14);
  const maxX = Math.min(194, Math.max(...xs) + 14);
  const minY = Math.max(18, Math.min(...ys) - 12);
  const maxY = Math.min(212, Math.max(...ys) + 12);
  const wrist = gesture.points[0];
  const occludedSet = new Set(gesture.occludedSegments ?? []);

  return (
    <svg
      viewBox="0 -14 200 236"
      className={compact ? 'w-full max-w-[200px] h-auto' : 'w-full max-w-[280px] h-auto'}
      role="img"
      aria-label={`21-point MediaPipe hand landmark diagram for ASL sign ${gesture.label}`}
    >
      {/* Subtle palm anchor crosshair */}
      <circle
        cx={wrist[0]}
        cy={wrist[1]}
        r="11"
        fill="none"
        stroke={accentColor}
        strokeWidth="0.75"
        opacity="0.22"
      />

      {/* Bounding box overlay */}
      {showBoundingBox && (
        <g>
          <rect
            x={minX}
            y={minY}
            width={maxX - minX}
            height={maxY - minY}
            fill="none"
            stroke={accentColor}
            strokeWidth="1.2"
            strokeDasharray="4 3"
            opacity="0.85"
          />
          <rect
            x={minX}
            y={minY - 22}
            width={Math.min(140, gesture.label.length * 6.8 + 44)}
            height="15"
            fill={accentColor}
          />
          <text
            x={minX + 5}
            y={minY - 11.5}
            fill={badgeTextColor}
            fontSize="8.5"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {gesture.label} · 21pt
          </text>
        </g>
      )}

      {/* Normalized palm-to-tip distance rays */}
      {showDistances &&
        [4, 8, 12, 16, 20].map((tipIdx) => {
          const tip = gesture.points[tipIdx];
          return (
            <line
              key={`ray-${tipIdx}`}
              x1={wrist[0]}
              y1={wrist[1]}
              x2={tip[0]}
              y2={tip[1]}
              stroke={accentColor}
              strokeWidth="0.95"
              strokeDasharray="2.5 2.5"
              opacity="0.45"
            />
          );
        })}

      {/* 20 skeletal bone edges + 3 palm arch edges */}
      {HAND_CONNECTIONS.map(([a, b], idx) => {
        const p1 = gesture.points[a];
        const p2 = gesture.points[b];
        const isOccluded = occludedSet.has(idx);
        return (
          <line
            key={`edge-${idx}`}
            x1={p1[0]}
            y1={p1[1]}
            x2={p2[0]}
            y2={p2[1]}
            stroke={boneColor}
            strokeWidth={isOccluded ? '1.6' : '2.3'}
            strokeDasharray={isOccluded ? '3 3' : undefined}
            opacity={isOccluded ? 0.45 : 0.95}
            strokeLinecap="round"
            style={{ transition: 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        );
      })}

      {/* 21 landmark nodes */}
      {gesture.points.map(([x, y], idx) => {
        const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
        const isWrist = idx === 0;
        return (
          <g key={`pt-${idx}`} style={{ transition: 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
            <circle
              cx={x}
              cy={y}
              r={isWrist ? 5 : isTip ? 4.3 : 3.1}
              fill={isTip || isWrist ? accentColor : nodeFill}
              stroke={nodeStroke}
              strokeWidth={isTip || isWrist ? 1.5 : 1.2}
            />
            {showLandmarkIndices && (isTip || isWrist) && (
              <text
                x={x + 6}
                y={idx === 12 ? y + 6 : y + 3}
                fill={boneColor}
                fontSize="7"
                fontFamily="JetBrains Mono, monospace"
                opacity="0.75"
              >
                {idx}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

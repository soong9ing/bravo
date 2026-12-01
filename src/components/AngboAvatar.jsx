import { ANGBO_BASE, ANGBO_BASE_NOFEATHER, itemById } from '../lib/angboCloset';

/**
 * 아이템을 입은 앵보 (그림을 겹쳐서 보여 줘요)
 * 순서: 뒤에 그리는 아이템(셰프 모자) → 앵보 → 목 → 얼굴 → 머리
 * @param wearing 입고 있는 아이템 id 목록
 */
export default function AngboAvatar({ wearing = [], size = 220, className = '' }) {
  const items = wearing.map(itemById).filter(Boolean);
  const outfit = items.find((i) => i.outfit);
  const body = outfit ? outfit.outfit : items.some((i) => i.hidesFeather) ? ANGBO_BASE_NOFEATHER : ANGBO_BASE;
  const layers = outfit ? items.filter((i) => i.slot === 'face') : items.filter((i) => i.layer);
  const order = { neck: 1, face: 2, head: 3 };
  const behind = layers.filter((i) => i.behind);
  const front = layers.filter((i) => !i.behind).sort((a, b) => order[a.slot] - order[b.slot]);

  return (
    <div className={`angbo-avatar ${className}`} style={{ position: 'relative', width: size, height: size }} role="img" aria-label="앵보">
      {[...behind.map((i) => i.layer), body, ...front.map((i) => i.layer)].map((src) => (
        <img
          key={src}
          src={src}
          alt=""
          draggable="false"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
        />
      ))}
    </div>
  );
}

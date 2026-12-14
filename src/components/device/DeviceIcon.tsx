import type { ReactNode } from 'react'

const INK = '#14194a'
const LCD = '#cfeaf5'

/** Desenho pequeno do aparelho de cada região, na mesma ordem das gerações. */
const ICONS: ReactNode[] = [
  <><path d="M4 8h32v56H4z" fill="#d3213c" /><path d="M36 18h30v46H36z" fill="#b5152f" /><circle cx="13" cy="17" r="6" fill="#58c8f5" /><path d="M9 29h22v17H9z" fill="#9fbf3b" /><path d="M41 25h20v22H41z" fill="#10231a" /></>,
  <><rect x="17" y="3" width="38" height="66" rx="6" fill="#efb21c" /><rect x="22" y="9" width="28" height="27" fill={LCD} /><path d="M24 50h12M30 44v12" /><circle cx="46" cy="50" r="4" fill="#d3213c" /></>,
  <><rect x="2" y="17" width="68" height="40" rx="14" fill="#25a56f" /><rect x="20" y="23" width="32" height="26" fill={LCD} /><path d="M7 37h9M11.500 32.500v9" /><circle cx="61" cy="36" r="4" fill="#ffe14d" /></>,
  <><rect x="8" y="4" width="56" height="31" rx="5" fill="#eef1f6" /><rect x="8" y="38" width="56" height="31" rx="5" fill="#eef1f6" /><rect x="22" y="9" width="28" height="20" fill={LCD} /><rect x="22" y="43" width="28" height="20" fill="#fdf6e3" /></>,
  <><rect x="18" y="34" width="36" height="34" rx="6" fill="#545a78" /><rect x="12" y="4" width="48" height="42" rx="8" fill="#23263a" /><rect x="18" y="10" width="36" height="24" fill="#3ce0d0" /><path d="M26 58h20" stroke="#ff4f93" /></>,
  <><rect x="12" y="14" width="48" height="44" fill="#d9f3ff" opacity=".85" /><rect x="3" y="8" width="13" height="56" rx="6" fill="#2757d6" /><rect x="56" y="8" width="13" height="56" rx="6" fill="#2757d6" /></>,
  <><path d="M36 2l9 14H27z" fill="#ffe9b8" /><rect x="6" y="18" width="60" height="50" rx="14" fill="#f04e30" /><rect x="13" y="34" width="46" height="25" rx="3" fill={LCD} /><circle cx="25" cy="27" r="4" fill="#fff" /><circle cx="47" cy="27" r="4" fill="#fff" /></>,
  <><path d="M21 12L13 2l3 16zM51 12L59 2l-3 16z" fill="#58d3f2" /><rect x="17" y="6" width="38" height="63" rx="7" fill="#ff7a2f" /><rect x="22" y="12" width="28" height="50" rx="2" fill={LCD} /></>,
  <><rect x="3" y="10" width="66" height="54" rx="5" fill="#6b36b8" /><rect x="8" y="15" width="26" height="44" fill="#fff6e0" /><rect x="39" y="15" width="25" height="44" rx="4" fill={LCD} /><path d="M13 25h16M13 33h16M13 41h10" /></>,
]

export function DeviceIcon({ generation }: { generation: number }) {
  return (
    <svg className="device-icon" viewBox="0 0 72 72" aria-hidden="true" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      {ICONS[generation - 1]}
    </svg>
  )
}

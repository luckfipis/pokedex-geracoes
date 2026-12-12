export interface Region { generation: number; name: string; color: string }

export const REGIONS: Region[] = [
  { generation: 1, name: 'Kanto', color: '#e0284a' },
  { generation: 2, name: 'Johto', color: '#f5b92e' },
  { generation: 3, name: 'Hoenn', color: '#22b07d' },
  { generation: 4, name: 'Sinnoh', color: '#7db4f0' },
  { generation: 5, name: 'Unova', color: '#2c2f45' },
  { generation: 6, name: 'Kalos', color: '#2f5fd6' },
  { generation: 7, name: 'Alola', color: '#ff8f45' },
  { generation: 8, name: 'Galar e Hisui', color: '#a82d73' },
  { generation: 9, name: 'Paldea', color: '#6b36b8' },
]

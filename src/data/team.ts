export interface TeamRole {
  es: string;
  en: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole | null;
  photoFile?: string;
  initials?: string;
}

export const TEAM: readonly TeamMember[] = [
  {
    id: 'sandra-baldion-franco',
    name: 'Sandra Baldión Franco',
    role: { es: 'Directora', en: 'Director' },
    photoFile: 'sandra-baldion-franco.png',
  },
  {
    id: 'sara',
    name: 'Sara',
    role: { es: 'Profesora', en: 'Teacher' },
    photoFile: 'sara.jpeg',
  },
  {
    id: 'santiago',
    name: 'Santiago',
    role: { es: 'Profesor', en: 'Teacher' },
    photoFile: 'santiago.jpeg',
  },
  {
    id: 'felipe-ochoa',
    name: 'Felipe Ochoa R.',
    role: null,
    photoFile: 'felipe-ochoa.jpg',
    initials: 'FO',
  },
];

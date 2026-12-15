import type { Program } from './api';

const icon = (file: string) =>
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2F${file}&w=1280&q=85`;

/** Shown only if the API cannot be reached, so the page never renders empty. */
export const fallbackPrograms: Program[] = [
  {
    id: 1,
    number: '01',
    title: 'Project Storyboard.',
    iconUrl: icon('hf_20260405_171918_4a5edc79-d78f-4637-ac8b-53c43c220606.png'),
    items: [
      'Shot-by-shot boards that sync with your edit',
      'Shared moodboards for the whole crew',
      'Version history on every frame',
      'Export to PDF, deck or animatic',
    ],
    linkUrl: null,
  },
  {
    id: 2,
    number: '02',
    title: 'Smart Critiques.',
    iconUrl: icon('hf_20260405_171741_ed9845ab-f5b2-4018-8ce7-07cc01823522.png'),
    items: [
      'AI analysis of pacing, color and composition',
      'Timestamped creative notes from mentors',
      'Integrations with your editing tools',
    ],
    linkUrl: null,
  },
  {
    id: 3,
    number: '03',
    title: 'Immersion Capsule.',
    iconUrl: icon('hf_20260405_171809_f56666dc-c099-4778-ad82-9ad4f209567b.png'),
    items: [
      'Silences notifications while you create',
      'Ambient soundscapes tuned for focus',
      'Syncs with your shooting schedule',
    ],
    linkUrl: null,
  },
];

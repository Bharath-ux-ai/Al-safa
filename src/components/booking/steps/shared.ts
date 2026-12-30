import type { Draft, DraftErrors } from '../draft';
export interface StepProps { draft: Draft; update: (patch: Partial<Draft>) => void; errors: DraftErrors }

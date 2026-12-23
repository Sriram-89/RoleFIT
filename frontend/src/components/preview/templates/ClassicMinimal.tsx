import React from 'react';
import type { ResumeData } from '../../../types/resume';
import { AtsTemplateRenderer } from './AtsTemplateRenderer';

export const ClassicMinimal: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <AtsTemplateRenderer resume={{ ...resume, template: 'classic-minimal' }} />
);

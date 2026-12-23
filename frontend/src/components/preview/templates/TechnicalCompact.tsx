import React from 'react';
import type { ResumeData } from '../../../types/resume';
import { AtsTemplateRenderer } from './AtsTemplateRenderer';

export const TechnicalCompact: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <AtsTemplateRenderer resume={{ ...resume, template: 'technical-compact' }} />
);

import React from 'react';
import type { ResumeData } from '../../../types/resume';
import { AtsTemplateRenderer } from './AtsTemplateRenderer';

export const ModernClean: React.FC<{ resume: ResumeData }> = ({ resume }) => (
  <AtsTemplateRenderer resume={{ ...resume, template: 'modern-clean' }} />
);

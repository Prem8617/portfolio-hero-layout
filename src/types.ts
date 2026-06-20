export interface LayoutSettings {
  headingSize: 'sm' | 'md' | 'lg' | 'xl';
  alignment: 'balanced' | 'asymmetric';
  spacingScale: 'compact' | 'balanced' | 'editorial';
  accentColor: 'orange' | 'purple' | 'emerald' | 'blue';
  phoneScale: 'compact' | 'normal' | 'prominent';
  showGridLines: boolean;
  headingText: string;
  highlightText: string;
  leftBlockText: string;
  rightBlockText: string;
}

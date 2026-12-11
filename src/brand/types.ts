export type TeamFont =
  | 'font-team-staatliches'
  | 'font-team-skranji'
  | 'font-team-flamenco'
  | 'font-team-nanumBrushScript'
  | 'font-team-comicNeue';

export interface NamedColor {
  hex: string;
  name: string;
}

export type BrandVariant =
  | 'mark-on-primary'
  | 'mark-color'
  | 'mark-color-on-black'
  | 'mark-black'
  | 'stacked-on-primary'
  | 'stacked-color-on-white'
  | 'stacked-color-on-black'
  | 'horizontal-color'
  | 'horizontal-bw'
  | 'slogan'
  | 'artwork';

export type BrandFormat = 'svg' | 'png' | 'jpg';

export type BrandAssetMap = Partial<Record<BrandVariant, Partial<Record<BrandFormat, string>>>>;

export interface CompanyBrand {
  id: string;
  name: string;
  displayName: string;
  motto: string;
  emoji: string;
  colors: {
    primary: NamedColor;
    secondary: NamedColor;
  };
  path: string;
  assets: BrandAssetMap;
}

export interface Team {
  id: string;
  name: string;
  displayName: string;
  city: string;
  state: string;
  country: string;
  motto: string;
  font: TeamFont;
  emoji: string;
  colors: {
    primary: NamedColor;
    secondary: NamedColor;
  };
  path: string;
  assets: BrandAssetMap;
}

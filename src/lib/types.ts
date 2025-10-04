export interface TextConfig {
  text: string;
  fontSize: number;
  color: string;
  position: { x: number | null; y: number | null }; // Position in pixels from top-left, null for auto
}

export interface Photo {
  id: string;
  name: string;
  url: string; // data URL or object URL
  config: TextConfig;
  width: number;
  height: number;
}

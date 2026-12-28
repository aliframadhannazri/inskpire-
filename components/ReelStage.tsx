// The 3D reel stage needs a browser canvas, so on a phone's own build the Reels tab opens straight
// into the swipe feed. The web version of the app has the stage: see ReelStage.web.tsx.
export type ReelStageProps = {
  start: number;
  active: boolean;
  muted: boolean;
  setMuted: (m: boolean) => void;
  /** Another reel faces the reader. */
  onFront: (i: number) => void;
  /** Watch this reel full screen. */
  onOpen: (i: number) => void;
  /** The stage can't run here; show the feed instead. */
  onFail: () => void;
};

export const canStage = () => false;

export function ReelStage(_: ReelStageProps) {
  return null;
}

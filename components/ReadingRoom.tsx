import type { ImageSourcePropType } from 'react-native';

// The 3D reading room needs a browser canvas, so a phone's own build keeps the flat page reader
// in app/reader/[id].tsx. The web version of the app has the room: see ReadingRoom.web.tsx.
export type ReadingRoomProps = {
  pages: { page: number; source: ImageSourcePropType }[];
  /** The reader's email, shown faintly to discourage sharing screenshots. */
  mark: string;
  onClose: () => void;
  /** The room can't open here; show the flat reader instead. */
  onFail: () => void;
};

export const canOpenRoom = () => false;

export function ReadingRoom(_: ReadingRoomProps) {
  return null;
}

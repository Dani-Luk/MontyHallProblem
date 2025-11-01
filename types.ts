export type DoorContent = 'car' | 'goat';

export type GameStage = 'PICKING' | 'CHOOSING_STRATEGY' | 'REVEALED';

export type PlayerStrategy = 'stick' | 'switch';

export interface DoorState {
  id: number;
  content: DoorContent;
  isOpen: boolean;
}

export interface Stats {
  stickWins: number;
  stickLosses: number;
  switchWins: number;
  switchLosses: number;
}

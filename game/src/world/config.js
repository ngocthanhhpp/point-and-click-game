// Fixed sizes of the stage: the game paints at 1280x720 and scales to the window.
export const VIEW_W = 1280;
export const VIEW_H = 720;
/** The painted scene fills the top; the inventory strip sits below it. */
export const STAGE_H = 612;
export const STRIP_Y = 612;
export const STRIP_H = VIEW_H - STRIP_Y;
/** Pell walks this many pixels a second at full size. */
export const WALK_SPEED = 330;
/** Characters a second the dialogue box types out. */
export const TYPE_SPEED = 70;

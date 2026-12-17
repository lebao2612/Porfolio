declare module "page-flip" {
  export type FlipCorner = "top" | "bottom";
  export type FlipState = "user_fold" | "fold_corner" | "flipping" | "read";

  export interface FlipSetting {
    width: number;
    height: number;
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    mobileScrollSupport?: boolean;
    showCover?: boolean;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showPageCorners?: boolean;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    size?: "fixed" | "stretch";
    startPage?: number;
    startZIndex?: number;
    swipeDistance?: number;
    disableFlipByClick?: boolean;
  }

  export interface PageRect {
    left: number;
    top: number;
    width: number;
    height: number;
    pageWidth: number;
  }

  export interface FlipEvent {
    data: number | string;
    object: PageFlip;
  }

  export interface PageFlip {
    loadFromHTML(elements: HTMLElement[] | NodeListOf<HTMLElement>): void;
    updateFromHtml(items: HTMLElement[] | NodeListOf<HTMLElement>): void;
    clear(): void;
    update(): void;
    flip(page: number, corner?: FlipCorner): void;
    flipNext(corner?: FlipCorner): void;
    flipPrev(corner?: FlipCorner): void;
    turnToPage(page: number): void;
    turnToNextPage(): void;
    turnToPrevPage(): void;
    on(
      event: "flip" | "changeState" | "update" | "init" | "changeOrientation",
      callback: (e: FlipEvent) => void
    ): void;
    off(event: string, callback?: (e: FlipEvent) => void): void;
    destroy(): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    getOrientation(): "portrait" | "landscape";
    getState(): FlipState;
    getBoundsRect(): PageRect;
  }

  export const PageFlip: {
    new (element: HTMLElement, settings: Partial<FlipSetting>): PageFlip;
  };
}

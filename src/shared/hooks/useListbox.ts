import { type KeyboardEvent, useState } from "react";

type UseListboxParams = {
  count: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
};

type UseListboxResult = {
  isOpen: boolean;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  toggle: () => void;
  close: () => void;
  select: (index: number) => void;
  handleKeyDown: (event: KeyboardEvent) => void;
};

/** Open state and keyboard control of a custom dropdown; focus stays on its button. */
export const useListbox = ({
  count,
  selectedIndex,
  onSelect,
}: UseListboxParams): UseListboxResult => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const open = () => {
    setActiveIndex(Math.max(selectedIndex, 0));
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);
  const select = (index: number) => {
    onSelect(index);
    close();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    const actions: Record<string, () => void> = {
      ArrowDown: () => setActiveIndex(Math.min(activeIndex + 1, count - 1)),
      ArrowUp: () => setActiveIndex(Math.max(activeIndex - 1, 0)),
      Home: () => setActiveIndex(0),
      End: () => setActiveIndex(count - 1),
      Enter: () => count > 0 && select(activeIndex),
      " ": () => count > 0 && select(activeIndex),
      Escape: close,
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  return {
    isOpen,
    activeIndex,
    setActiveIndex,
    toggle: () => (isOpen ? close() : open()),
    close,
    select,
    handleKeyDown,
  };
};

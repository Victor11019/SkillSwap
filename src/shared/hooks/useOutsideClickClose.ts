import { useEffect } from 'react';

export const useOutsideClickClose = ({
  isOpen,
  rootRef,
  onChange,
  anchorRef,
}: {
  isOpen: boolean;
  rootRef: React.RefObject<HTMLDivElement>;
  onChange: (isOpen: boolean) => void;
  anchorRef?: React.RefObject<HTMLAnchorElement | HTMLButtonElement>;
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (rootRef.current?.contains(target)) {
        return;
      }

      if (anchorRef?.current === target || anchorRef?.current?.contains(target)) {
        return;
      }

      onChange(false);
    };

    window.addEventListener('mousedown', handleClick);
    return () => window.removeEventListener('mousedown', handleClick);
  }, [isOpen, rootRef, onChange, anchorRef]);
};

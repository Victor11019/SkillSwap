import { ReactNode, useState } from "react"
import arrowDown from '@/shared/assets/images/chevron-down.svg'
import styles from './CollapsibleList.module.css'

interface CollapsibleListProps<T> {
  items: ReadonlyArray<T>;
  limit?: number;
  renderItem: (item: T, index: number) => ReactNode
  onToggleExpand?: (isExpand: boolean) => void
  isExpand?: boolean
  showExpandButton?: boolean;
  expandLabel?: string;
  collapseLabel?: string;
}

export function CollapsibleList<T>({
  items,
  limit,
  renderItem,
  onToggleExpand,
  isExpand: controlledExpanded,
  showExpandButton = true,
  expandLabel = 'Все города',
  collapseLabel = 'Скрыть города',
}: CollapsibleListProps<T>) {
  const [localExpanded, setLocalExpanded] = useState(false);
  const isControlled = controlledExpanded !== undefined;
  const isExpanded = isControlled ? controlledExpanded : localExpanded;

  const handleToggle = () => {
    const next = !isExpanded;
    if (onToggleExpand) {
      onToggleExpand(next);
    } else {
      setLocalExpanded(next);
    }
  };

  const visibleItems = isExpanded ? items : items.slice(0, limit);

  return (
    <>
      {visibleItems.map((item, idx) => renderItem(item, idx))}

      {showExpandButton && (
        <div className={styles.buttonExpandedWrapper}>
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={isExpanded}
            className={styles.buttonExpanded}
          >
            <img
                  src={arrowDown}
                  alt="раскрыть список"
                  className={`${styles.arrow} ${isExpanded ? `${styles.open}` : ''}`}
                />
            <span>{isExpanded ? collapseLabel : expandLabel}</span>
          </button>
        </div>
      )}
    </>
  );
}

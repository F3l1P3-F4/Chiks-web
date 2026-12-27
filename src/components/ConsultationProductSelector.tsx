import { useRef } from 'react';
import type { ConsultationItem } from './ConsultationProvider';
import { itemKey } from './ConsultationProvider';
import styles from './ConsultationProductSelector.module.css';

export const selectionTabId = (key: string) => `consulta-producto-${encodeURIComponent(key)}-tab`;
export const selectionPanelId = (key: string) => `consulta-producto-${encodeURIComponent(key)}-panel`;

export default function ConsultationProductSelector({ selections, activeKey, onSelect }: {
  selections: readonly { item: ConsultationItem; number: number }[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  function selectAndFocus(key: string) {
    onSelect(key);
    const button = buttons.current.get(key);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }

  return <div className={styles.selector} data-product-selector>
    <div role="tablist" aria-label="Selecciones de productos" aria-orientation="horizontal" className={styles.tabs} data-product-tabs>
      {selections.map(({ item, number }, index) => {
        const key = itemKey(item);
        return <button key={key} type="button" role="tab" data-product-tab data-selection-value={key}
          id={selectionTabId(key)} aria-controls={selectionPanelId(key)} aria-selected={activeKey === key}
          tabIndex={activeKey === key ? 0 : -1} className={styles.tab}
          ref={node => { if (node) buttons.current.set(key, node); else buttons.current.delete(key); }}
          onClick={() => onSelect(key)} onKeyDown={event => {
            const target = event.key === 'Home' ? 0 : event.key === 'End' ? selections.length - 1
              : event.key === 'ArrowRight' ? (index + 1) % selections.length
              : event.key === 'ArrowLeft' ? (index - 1 + selections.length) % selections.length : null;
            if (target === null) return;
            event.preventDefault();
            selectAndFocus(itemKey(selections[target].item));
          }}>
          <span className={styles.name}>{item.name}</span>
          <span className={styles.meta}>{item.configuration ? `Configuración ${number} · ` : ''}Cantidad: {item.quantity}</span>
        </button>;
      })}
    </div>
    <div className={styles.mobile}>
      <label htmlFor="consulta-producto-select">Producto a revisar</label>
      <select id="consulta-producto-select" value={activeKey} onChange={event => onSelect(event.target.value)}>
        {selections.map(({ item, number }) => <option key={itemKey(item)} value={itemKey(item)}>
          {item.name}{item.configuration ? ` · Configuración ${number}` : ''} · Cantidad: {item.quantity}
        </option>)}
      </select>
    </div>
  </div>;
}

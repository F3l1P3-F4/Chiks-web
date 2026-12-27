import type { ReactNode } from 'react';
import type { ConsultationItem } from './ConsultationProvider';
import type { CatalogPhoto } from '@/data/productImages';
import { configurationRows, itemKey } from '@/lib/consultationConfiguration';
import CatalogImage from './CatalogImage';
import styles from './ConsultationSelection.module.css';

/** Sólo presenta la selección: no guarda ni transforma sus datos. */
export default function ConsultationSelection({ item, photo, number, children }: {
  item: ConsultationItem;
  photo?: CatalogPhoto;
  number: number;
  children: ReactNode;
}) {
  const id = `consulta-seleccion-${encodeURIComponent(itemKey(item))}`;
  const characteristic = configurationRows(item.configuration)[0];
  const header = <>
    {photo && <span className={styles.photo}><CatalogImage photo={photo} sizes="72px" thumbnail /></span>}
    <span className={styles.description}>
      <span className={styles.name}>{item.name}</span>
      <span className={styles.identifier}>{item.configuration ? 'Configuración' : 'Selección'} {number}</span>
      {characteristic && <span className={styles.characteristic}>{characteristic.label}: {characteristic.value}</span>}
    </span>
    <span className={styles.quantity}>Cantidad total: {item.quantity}</span>
  </>;

  return <>
    <h4 className={styles.heading} data-selection-heading>
      <span id={`${id}-heading`} tabIndex={-1} className={styles.header} data-selection-static>{header}</span>
    </h4>
    <div id={`${id}-detail`} className={styles.body} data-selection-detail>
      {children}
    </div>
  </>;
}

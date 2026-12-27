'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { itemKey, useConsultation } from './ConsultationProvider';
import type { ConsultationItem, SaveResult } from './ConsultationProvider';
import ProductSelection from './ProductSelection';
import CatalogImage from './CatalogImage';
import Button from './Button';
import ConsultationRequest from './ConsultationRequest';
import type { CatalogPhoto } from '@/data/productImages';
import styles from './ConsultationReview.module.css';
import GuidedProductSelection from './guided/GuidedProductSelection';
import ConsultationItemSummary from './ConsultationItemSummary';
import ConsultationSelection from './ConsultationSelection';
import ConsultationProductSelector, { selectionPanelId, selectionTabId } from './ConsultationProductSelector';
import selectorStyles from './ConsultationProductSelector.module.css';
import { productKinds } from '@/data/guidedCatalogs';

export default function ConsultationReview({ photos }: { photos: Record<string, CatalogPhoto | undefined> }) {
  const { items, ready, remove, pendingIds, conflicts, demoCatalog } = useConsultation();
  const [message, setMessage] = useState('');
  const [lastResult, setLastResult] = useState<{ id: string; result: SaveResult } | null>(null);
  const [removing, setRemoving] = useState(false);
  const [held, setHeld] = useState(new Map<string, ConsultationItem>());
  const [attachmentTarget, setAttachmentTarget] = useState<HTMLDivElement | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>();
  const viewport = useRef<HTMLDivElement>(null);
  const reviewItems = [...items, ...[...held.values()].filter((entry) => !items.some((item) => itemKey(item) === itemKey(entry)))];
  const activeSelection = reviewItems.some((item) => itemKey(item) === selectedKey) ? selectedKey
    : reviewItems[0] && itemKey(reviewItems[0]);
  const selections = reviewItems.map((item, index) => ({ item, number: item.configuration
    ? reviewItems.filter((entry) => entry.id === item.id).findIndex((entry) => itemKey(entry) === itemKey(item)) + 1
    : index + 1 }));

  useEffect(() => { if (viewport.current) viewport.current.scrollTop = 0; }, [activeSelection]);

  const temporaryResolved = lastResult?.result === 'temporary' && !pendingIds.includes(lastResult.id);
  const conflictResolved = lastResult?.result === 'conflict' && conflicts.length === 0;
  const feedback = temporaryResolved || conflictResolved ? '' : message;

  function hold(item: ConsultationItem, dirty: boolean) {
    setHeld((previous) => {
      const next = new Map(previous);
      if (dirty) next.set(itemKey(item), item);
      else next.delete(itemKey(item));
      return next;
    });
  }

  const productsContent = <>
      <p role="status" aria-live="polite" className="mb-4 text-sm font-semibold">{feedback}</p>
      {!ready ? <p role="status" className="mb-8">Cargando tu consulta…</p> : reviewItems.length === 0 ? (
        <p data-consultation-empty className="mb-8 text-lg text-gray-600">Tu consulta está vacía. Explorá el catálogo y agregá los productos que te interesan.</p>
      ) : (
        <>
          {!demoCatalog && reviewItems.length > 1 && <ConsultationProductSelector selections={selections} activeKey={activeSelection!} onSelect={setSelectedKey} />}
          {(() => {
            const panels = selections.map(({ item, number }) => {
            const key = itemKey(item);
            const detail = <>
              {!demoCatalog && <Link href={productKinds[item.id] ? `${item.path}#configuracion=${encodeURIComponent(key)}` : item.path} aria-label={productKinds[item.id] ? `Editar configuración ${number} de ${item.name}` : undefined} className="inline-block py-2 text-sm font-bold underline underline-offset-4 hover:text-brand">{productKinds[item.id] ? 'Editar configuración' : `Ver ficha de ${item.name}`}</Link>}
              {productKinds[item.id] ? <>
                <ConsultationItemSummary item={item} />
                {demoCatalog && <details className="my-5"><summary className="py-3 font-bold cursor-pointer">Editar esta configuración</summary><GuidedProductSelection product={item} targetKey={itemKey(item)} embedded onDraftChange={(dirty) => hold(item, dirty)} /></details>}
              </> : <ProductSelection product={item} heading="Editar selección" onDraftChange={(dirty) => hold(item, dirty)} />}
              <Button showArrow={false} data-remove-product aria-label={`Quitar ${item.name}`} disabled={removing} onClick={async (event) => {
                const trigger = event.currentTarget;
                setRemoving(true);
                try {
                  const result = await remove(itemKey(item), items.find((entry) => itemKey(entry) === itemKey(item)) ?? null);
                  setLastResult({ id: itemKey(item), result });
                  if (result === 'conflict') {
                    setMessage('Hay cambios pendientes de resolver en otra pestaña. Revisá los avisos antes de quitar el producto.');
                    return;
                  }
                  hold(item, false);
                  if (!demoCatalog && (document.activeElement === trigger || document.activeElement === document.body)) requestAnimationFrame(() => {
                    const target = [...document.querySelectorAll<HTMLElement>('[data-product-tab][aria-selected="true"], #consulta-producto-select, [data-selection-key]:not([hidden]) [data-selection-static], [data-consultation-continue] a')].find(element => element.checkVisibility());
                    target?.focus({ preventScroll: true });
                  });
                  setMessage(result === 'saved'
                    ? `${item.name} se quitó de Mi consulta.`
                    : `${item.name} se quitó solo en esta sesión. El navegador no permitió guardar el cambio; la selección anterior puede reaparecer al recargar.`);
                } finally {
                  setRemoving(false);
                }
              }}>Quitar producto</Button>
            </>;
            const Panel = demoCatalog ? 'li' : 'div';
            return <Panel key={key} data-selection-key={key} id={!demoCatalog ? selectionPanelId(key) : undefined}
              role={!demoCatalog ? reviewItems.length > 1 ? 'tabpanel' : 'region' : undefined}
              aria-labelledby={!demoCatalog ? reviewItems.length > 1 ? selectionTabId(key) : `consulta-seleccion-${encodeURIComponent(key)}-heading` : undefined}
              hidden={!demoCatalog && activeSelection !== key} className={demoCatalog ? 'min-w-0 border-b border-divider pb-6' : undefined}>
              {demoCatalog ? <>
                <div data-product-heading className="flex items-start gap-4 mb-5">
                  {photos[item.id] && <div data-product-photo className="internal-surface relative h-24 w-24 shrink-0"><CatalogImage photo={photos[item.id]} sizes="96px" /></div>}
                  <div className="min-w-0"><h2 className="text-xl mb-2 break-words">{item.name}</h2>{item.configuration && <p className="text-sm mb-2">Configuración {number}</p>}</div>
                </div>
                {detail}
              </> : <ConsultationSelection item={item} photo={photos[item.id]} number={number}>
                {detail}
              </ConsultationSelection>}
            </Panel>;
          });
          return demoCatalog ? <ul aria-label="Productos seleccionados" className="space-y-8 mb-10">{panels}</ul>
            : <div ref={viewport} className={selectorStyles.viewport} data-selection-viewport tabIndex={0} role="region" aria-label="Detalle del producto seleccionado">{panels}</div>;
          })()}
        </>
      )}
  </>;
  const toggle = (
        <summary className={styles.toggle} id="consulta-panel-toggle">
          <span><strong>{demoCatalog ? 'Productos y datos de tu consulta' : 'Productos seleccionados'}</strong><span className={styles.count}>{ready ? `${reviewItems.length} ${reviewItems.length===1?'selección':'selecciones'}` : 'Cargando selección…'}</span></span>
          <span className={styles.toggleAction} aria-hidden="true"><span className={styles.whenOpen}>Contraer</span><span className={styles.whenClosed}>Expandir</span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg></span>
        </summary>
  );
  const continueLink = <div data-consultation-continue><Button href="/productos" className="max-w-full text-center">Seguir explorando productos</Button></div>;

  return <div className={styles.review} data-consultation-review aria-busy={!ready}>
    {!demoCatalog && !ready && <div data-query-loading-placeholder role="status">
      <p>Cargando tu consulta…</p>
      <div data-query-loading-columns aria-hidden="true">
        <div data-query-loading-card><span /><span /><span /></div>
        <div data-query-loading-card><span /><span /><span /></div>
      </div>
    </div>}
    {!demoCatalog && ready && reviewItems.length > 0 && <nav data-query-mobile-nav aria-label="Recorridos de Mi consulta">
      <a href="#consulta-detail-title">Ver productos y diseño</a><a href="#tus-datos-title">Ir a datos y envío</a>
    </nav>}
    {demoCatalog ? <details open className={`internal-surface ${styles.panel}`} id="consulta-panel">
      {toggle}
      <div className={styles.contents}>{productsContent}<ConsultationRequest hasProductDrafts={held.size > 0} />{continueLink}</div>
    </details> : <div data-query-workspace hidden={!ready} data-query-empty={ready && reviewItems.length === 0 ? true : undefined}>
      <div data-query-form><ConsultationRequest hasProductDrafts={held.size > 0} attachmentTarget={attachmentTarget} /></div>
      <aside data-query-detail aria-labelledby="consulta-detail-title">
        <header data-query-card-heading>
          <span data-query-icon aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h3" /></svg></span>
          <div><h2 id="consulta-detail-title" tabIndex={-1}>Detalle de tu consulta</h2><p>Estos son los productos y archivos que incluiste</p></div>
        </header>
        <section className={styles.panel} id="consulta-panel" aria-labelledby="consulta-products-title">
          <div data-selection-list-heading><h3 id="consulta-products-title">Productos seleccionados</h3><span className={styles.count}>{ready ? `${reviewItems.length} ${reviewItems.length === 1 ? 'selección' : 'selecciones'}` : 'Cargando selección…'}</span></div>
          <div className={styles.contents}>{productsContent}</div>
        </section>
        <div ref={setAttachmentTarget} data-query-design-slot />
        {continueLink}
        {ready && reviewItems.length > 0 && <a data-query-return href="#tus-datos-title">Volver a datos y envío</a>}
      </aside>
    </div>}
  </div>;
}

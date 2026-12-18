import type { ReactNode } from 'react';
import type { CatalogProductSlug } from '@/data/catalogEntries';

// Guías esquemáticas de producto: ilustraciones, no fotografías ni modelos ofrecidos.
const shapes: Record<CatalogProductSlug, ReactNode> = {
  'remeras-personalizadas': <><path d="m20 13 9-4c2 6 8 6 10 0l9 4 9 12-9 7-5-6v28H25V26l-5 6-9-7 9-12Z"/></>,
  'camperas': <><path fill="#dce6f4" d="M25 12h18l8 9 7 29-10 3-5-19v24H25V34l-5 19-10-3 7-29 8-9Z"/><path d="M25 12V8h18v4M34 12v46M25 51h18M25 36l-5 7m23-7 5 7M11 46l10 3m26 0 10-3"/></>,
  'conjuntos-deportivos': <><path fill="#dce6f4" d="m13 12 8-3c1 5 7 5 8 0l8 3 6 9-7 5-4-5v19H18V21l-4 5-7-5 6-9Z"/><path fill="#dce6f4" d="M39 35h15l4 21H47l-1-10-2 10H33l6-21Z"/></>,
  'gorras': <><path d="M13 37v-5c0-22 33-22 33 0v5H13Z"/><path d="M13 37c14 0 26 1 34 5 5 3 7 8 3 9-13 1-28-3-37-9v-5ZM30 14v21"/></>,
  'tazas': <><path d="M13 17h30v28c0 11-30 11-30 0V17Z"/><path d="M43 22h5c12 0 12 19 0 19h-5M10 55h39"/></>,
  'buzos-y-hoodies': <><path fill="#dce6f4" d="M25 18c0-18 18-18 18 0l8 5 7 24-10 3-6-18v24H26V32l-6 18-10-3 7-24 8-5Z"/><path d="m25 18 9 8 9-8M29 41h10l3 8H26l3-8ZM31 25v9m6-9v9"/></>,
  'llaveros': <><circle cx="26" cy="18" r="10"/><path d="m30 26 5 7"/><rect fill="#dce6f4" x="24" y="32" width="26" height="25" rx="5"/><circle cx="37" cy="38" r="2"/></>,
  'neceseres': <><path fill="#dce6f4" d="M15 23h38l4 29H11l4-29Z"/><path d="M16 29h36M45 28v7M17 22l5-7h24l5 7"/></>,
  'banderas': <><path fill="#dce6f4" d="M21 50V10c22-8 32 6 27 22-3 9-15 9-27 18Z"/><path d="M21 10v50M13 60h16"/></>,
  'regalos-empresariales': <><rect fill="#dce6f4" x="8" y="11" width="24" height="44" rx="3"/><path d="M14 11v44M18 20h9m-9 7h9"/><path fill="#dce6f4" d="M37 31h16v18c0 8-16 8-16 0V31Z"/><path d="M53 35h3c8 0 8 12 0 12h-3M59 10v17m-3-17h6M37 57h19"/></>,
  'botineros': <><rect fill="#dce6f4" x="12" y="23" width="44" height="29" rx="7"/><path d="M25 23v-6c0-8 18-8 18 0v6M20 28v20m28-20v20M23 30h22M45 29v6"/></>,
  'mochilas': <><path fill="#dce6f4" d="M16 28c0-23 36-23 36 0v25H16V28Z"/><rect x="22" y="35" width="24" height="16" rx="4"/><path d="M27 14v-4h14v4M16 30l-5 4v15h5m36-19 5 4v15h-5"/></>,
  'toallones': <><path fill="#dce6f4" d="M20 10h28v46H20V10Z"/><path d="M20 17h28M20 48h28M24 56v4m6-4v4m8-4v4m6-4v4"/></>,
  'banderas-deportivas': <><path fill="#dce6f4" d="M15 12c12-9 24 9 39 0v27c-15 9-27-9-39 0V12Z"/><path d="M14 9v49M9 58h13M23 18l22 12m-22-4 22 12"/></>,
  'lonas': <><rect fill="#dce6f4" x="8" y="15" width="52" height="37" rx="2"/><circle cx="13" cy="20" r="1"/><circle cx="55" cy="20" r="1"/><circle cx="13" cy="47" r="1"/><circle cx="55" cy="47" r="1"/><path d="m20 40 9-10 7 7 7-9 6 12H20Z"/></>,
  'banners': <><rect fill="#dce6f4" x="20" y="9" width="28" height="44" rx="1"/><rect x="16" y="53" width="36" height="5" rx="2"/><path d="M34 58v4M26 62h16M26 20h16m-16 8h16m-16 8h10"/></>,
  'vinilos': <><path fill="#dce6f4" d="M12 12h44v29L40 57H12V12Z"/><path d="M40 57V41h16M20 23h28M20 31h20"/></>,
  'microperforados': <><rect fill="#dce6f4" x="11" y="11" width="46" height="46" rx="2"/><path d="M34 11v46M11 34h46"/><g fill="currentColor" stroke="none"><circle cx="19" cy="20" r="1.4"/><circle cx="26" cy="20" r="1.4"/><circle cx="19" cy="27" r="1.4"/><circle cx="26" cy="27" r="1.4"/><circle cx="42" cy="42" r="1.4"/><circle cx="49" cy="42" r="1.4"/><circle cx="42" cy="49" r="1.4"/><circle cx="49" cy="49" r="1.4"/></g></>,
  'backlite': <><rect fill="#dce6f4" x="11" y="19" width="46" height="30" rx="3"/><path d="M17 25h34v18H17ZM34 7v5M34 56v5M4 34h3m54 0h3"/></>,
  'marquesinas': <><rect fill="#dce6f4" x="9" y="21" width="50" height="17" rx="1"/><path d="M14 38v21h40V38M18 27h32m-32 6h20M35 59V44h13v15M20 44h9v10h-9V44Z"/></>,
  'vidrieras': <><rect x="9" y="12" width="50" height="45" rx="2"/><path d="M9 22h50M34 22v35M16 32h11m-11 7h11m15 9h9"/></>,
  'ploteo-vehicular': <><path d="M8 24h31l12 11h8v15H8V24ZM39 25v11h12M14 31h18"/><circle cx="20" cy="51" r="6"/><circle cx="48" cy="51" r="6"/></>,
  'stands-y-carteleria': <><path d="M12 17h44v39H12V17ZM17 17V9h34v8M27 56V35h14v21M19 25h30"/></>,
};

export default function CatalogProductPictogram({ product }: { product: CatalogProductSlug }) {
  return <svg data-product-placeholder viewBox="0 0 68 68" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[product]}</svg>;
}

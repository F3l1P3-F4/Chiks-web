// Conversión de formato y tamaño solicitada; no retoca el contenido generado.
import fs from 'node:fs/promises';
import sharp from 'sharp';
const records = JSON.parse(await fs.readFile('docs/a02.8/generacion.json', 'utf8'));
const output = 'public/images/catalogo/guias';
await fs.mkdir(output, { recursive: true });
await fs.mkdir('docs/a02.8/originales', { recursive: true });
const report = [];
for (const record of records) {
  const source = record.source.startsWith('docs/') ? record.source : `docs/a02.8/originales/${record.slug}.png`;
  if (source !== record.source) await fs.copyFile(record.source, source);
  const file = `${output}/${record.slug}.webp`;
  await sharp(source).resize(384, 384, {fit:'contain',background:'#f1f3f5',withoutEnlargement:true}).webp({quality:82,effort:6}).toFile(file);
  const metadata=await sharp(file).metadata();
  report.push({slug:record.slug,title:record.title,source,file,width:metadata.width,height:metadata.height,bytes:(await fs.stat(file)).size,sourceBytes:(await fs.stat(source)).size,reused:source.startsWith('docs/a02.7/'),prompt:record.prompt,corrected:['tazas','marquesinas'].includes(record.slug)});
}
await fs.writeFile('docs/a02.8/imagenes.json',JSON.stringify(report,null,2)+'\n');
const imports=report.map((r,i)=>`import image${i} from '../../${r.file}';`).join('\n');
const entries=report.map((r,i)=>`  '${r.slug}': { src: image${i}, alt: ${JSON.stringify(`Imagen ilustrativa de ${r.title}${r.slug==='banderas'?' publicitarias':r.slug==='banderas-deportivas'?' deportivas':''}, generada con IA y sin marca`)}, illustrative: true },`).join('\n');
const code=`// Guías IA exclusivas del catálogo. No sustituyen fotografías de las fichas.\nimport type { CatalogPhoto } from './productImages';\nimport type { CatalogProductSlug } from './catalogEntries';\n${imports}\n\nexport const catalogGuideImages = {\n${entries}\n} satisfies Record<CatalogProductSlug, CatalogPhoto>;\n`;
await fs.writeFile('src/data/catalogGuideImages.ts',code);
console.log(JSON.stringify({images:report.length,totalBytes:report.reduce((n,r)=>n+r.bytes,0),maxBytes:Math.max(...report.map(r=>r.bytes)),reused:report.filter(r=>r.reused).length}));

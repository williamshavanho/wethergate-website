export function filterProducts(products, { query = '', category = '', sort = 'featured', minPrice = '', maxPrice = '', sale = false, ids = null } = {}) {
  const needle = query.trim().toLocaleLowerCase();
  const filtered = products.filter(p => (!needle || `${p.name} ${p.categories.map(c=>c.name).join(' ')} ${p.description}`.toLocaleLowerCase().includes(needle)) && (!category || p.categories.some(c=>c.slug===category)) && (!sale || p.onSale) && (minPrice === '' || (p.price !== null && p.price >= Number(minPrice))) && (maxPrice === '' || (p.price !== null && p.price <= Number(maxPrice))) && (!ids || ids.includes(p.id)));
  if (sort === 'price-asc') filtered.sort((a,b)=>(a.price ?? Infinity)-(b.price ?? Infinity));
  if (sort === 'price-desc') filtered.sort((a,b)=>(b.price ?? -Infinity)-(a.price ?? -Infinity));
  if (sort === 'name') filtered.sort((a,b)=>a.name.localeCompare(b.name));
  return filtered;
}
export function priceLabel(product) {
  return product.price === null ? 'Enquire for price' : new Intl.NumberFormat('en-US', { style: 'currency', currency: product.currency }).format(product.price);
}
export function readSaved(storage, key) {
  try { const result = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(result) ? [...new Set(result.filter(Number.isInteger))] : []; } catch { return []; }
}

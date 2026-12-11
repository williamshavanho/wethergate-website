export function readCart(storage, products) {
  try {
    const value = JSON.parse(storage.getItem('wethergate-cart') || '[]');
    if (!Array.isArray(value)) return [];
    const result = [];
    for (const item of value) {
      if (!item || !products.some(p=>p.id===item.id) || result.some(row=>row.id===item.id)) continue;
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) continue;
      result.push({id:item.id, quantity});
    }
    return result;
  } catch { return []; }
}

export function cartSummary(cart, products) {
  let subtotal = 0, quantity = 0, unpriced = 0;
  for (const row of cart) {
    const product = products.find(p=>p.id===row.id);
    if (!product) continue;
    quantity += row.quantity;
    if (product.price === null) unpriced += row.quantity;
    else subtotal += Math.round(product.price * 100) * row.quantity;
  }
  return {subtotal:subtotal/100, quantity, unpriced};
}

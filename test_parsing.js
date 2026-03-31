const data = [{"nome_do_quarto":"Tarifa Café","valor_da_diaria":"R$ 890,10"}];

function toNum(v) {
  if (!v) return -1;
  const clean = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(clean.replace(/[^\d.]/g, ""));
  return isNaN(n) ? -1 : n;
}

function parseRoomPrice(item) {
  const raw = item?.valor_da_diaria;
  if (!raw) return null;
  const arr = Array.isArray(raw) ? raw : [raw];
  const nums = arr.map(toNum).filter((n) => n > 0);
  return nums.length > 0 ? Math.min(...nums) : null;
}

const availableRooms = data.map((r) => parseRoomPrice(r)).filter((p) => p !== null && p > 0);
console.log('Available Rooms Prices:', availableRooms);
console.log('Min Price:', Math.min(...availableRooms));

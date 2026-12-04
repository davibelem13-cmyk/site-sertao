export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function calcDiscountPercent(
  price: number,
  compareAtPrice: number | null
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function formatInstallment(price: number, maxInstallments: number): string {
  if (maxInstallments <= 1 || price < 40) return "À vista no Pix ou cartão";
  const count = Math.min(maxInstallments, price >= 400 ? maxInstallments : 6);
  const perMonth = price / count;
  return `${count}x de ${formatBRL(perMonth)} sem juros`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

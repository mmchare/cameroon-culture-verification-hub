export function responseDeadline(createdAt: string): Date {
  return new Date(new Date(createdAt).getTime() + 72 * 60 * 60 * 1000);
}

export function matchesMessageSearch(search: string, values: string[]): boolean {
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr").trim();
  return normalize(values.join(" ")).includes(normalize(search));
}
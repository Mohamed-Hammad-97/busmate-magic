const PAGE_SIZE = 1000;

/** Read every matching row, including when the app's per-response cap is below 1,000. */
export async function fetchAllExamRows<T = any>(makePage: (from: number, to: number) => any): Promise<T[]> {
  const rows: T[] = [];
  let from = 0;
  while (true) {
    const { data, error } = await makePage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data || []) as T[];
    if (page.length === 0) return rows;
    rows.push(...page);
    from += page.length;
  }
}
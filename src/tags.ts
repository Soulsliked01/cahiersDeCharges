// Transforme "java, Bruxelles ,java" en ["java", "Bruxelles"]
export function getTags(keyword: string): string[] {
  const seen = new Set<string>();
  return keyword
    .split(",")
    .map((t) => t.trim())
    .filter((t) => {
      const key = t.toLowerCase();
      if (!t || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
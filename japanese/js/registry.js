/* Collects lesson files. Each lesson file calls JP.lesson({...}). */
const JP = {
  lessons: [],
  lesson(o) { this.lessons.push(o); this.lessons.sort((a, b) => a.n - b.n); },
  all(k) { return this.lessons.flatMap(l => l[k] || []); },
  raw(k) { return "\n" + this.lessons.map(l => (l[k] || "").trim()).filter(Boolean).join("\n") + "\n"; },
  titles() { return Object.fromEntries(this.lessons.map(l => [l.n, l.title])); },
  shorts() { return Object.fromEntries(this.lessons.map(l => [l.n, l.short])); },
  nums() { return this.lessons.map(l => l.n); },
  kanji() { return [...new Set(this.lessons.flatMap(l => [...(l.kanji || "")]))].join(""); },
  max() { return Math.max(...this.nums()); },
  range() { const n = this.nums(); return n.length ? Math.min(...n) + "–" + Math.max(...n) : ""; },
};

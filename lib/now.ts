export type ShelfGroup = "reading" | "studying" | "finished";

export type ShelfBook = {
  id: string;
  title: string;
  author: string;
  /** What the spine prints. Defaults to the last word of `author`. */
  spineAuthor?: string;
  href: string;
  /** Cloth color of the spine, picked from the book's own cover. */
  color: string;
  thickness: number;
  group: ShelfGroup;
  /** What the book is for, when it is being studied rather than just read. Reads after "Studying: ". */
  studying?: string;
};

export const coverFor = (book: ShelfBook) => `/images/books/covers/${book.id}.webp`;

export const BOOKS: ShelfBook[] = [
  { id: "deep-learning", title: "Deep Learning", author: "Goodfellow, Bengio & Courville", spineAuthor: "Goodfellow et al.", href: "https://www.deeplearningbook.org", color: "#6d4a86", thickness: 50, group: "studying", studying: "deep learning theory" },
  { id: "pmpp", title: "Programming Massively Parallel Processors", author: "Wen-mei Hwu", href: "https://shop.elsevier.com/books/programming-massively-parallel-processors/hwu/978-0-443-43900-1", color: "#1d7a34", thickness: 44, group: "studying", studying: "GPU profiling and CUDA" },
  { id: "intro-ml-systems", title: "Introduction to Machine Learning Systems", author: "Vijay Janapa Reddi", href: "https://mitpress.mit.edu/9780262058889/introduction-to-machine-learning-systems/", color: "#dfe6ea", thickness: 48, group: "studying", studying: "ML systems" },
  { id: "strang-linear-algebra", title: "Linear Algebra and Learning from Data", author: "Gilbert Strang", href: "https://math.mit.edu/~gs/learningfromdata/", color: "#2f6f9f", thickness: 42, group: "studying", studying: "linear algebra for ML" },
  { id: "ddia", title: "Designing Data-Intensive Applications", author: "Martin Kleppmann & Chris Riccomini", spineAuthor: "Kleppmann", href: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/", color: "#e9e7e2", thickness: 46, group: "studying", studying: "data systems" },
  { id: "ai-engineering", title: "AI Engineering", author: "Chip Huyen", href: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/", color: "#b3262d", thickness: 44, group: "reading" },
  { id: "designing-ml-systems", title: "Designing Machine Learning Systems", author: "Chip Huyen", href: "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/", color: "#efefec", thickness: 38, group: "reading" },
  { id: "red-rising", title: "Red Rising", author: "Pierce Brown", href: "https://pierce-brown.com/", color: "#c5181d", thickness: 40, group: "reading" },
  { id: "metamorphosis", title: "The Metamorphosis", author: "Franz Kafka", href: "https://www.goodreads.com/book/show/485894.The_Metamorphosis", color: "#4a3a33", thickness: 28, group: "finished" },
  { id: "the-poppy-war", title: "The Poppy War", author: "R. F. Kuang", href: "https://www.goodreads.com/book/show/32718027-the-poppy-war", color: "#d9674a", thickness: 46, group: "finished" },
  { id: "burnout-society", title: "The Burnout Society", author: "Byung-Chul Han", href: "https://www.goodreads.com/book/show/23281948-the-burnout-society", color: "#16181a", thickness: 28, group: "finished" },
  { id: "beyond-good-and-evil", title: "Beyond Good and Evil", author: "Friedrich Nietzsche", href: "https://www.goodreads.com/book/show/10820.Beyond_Good_and_Evil", color: "#3f7478", thickness: 34, group: "finished" },
  { id: "fairy-tale", title: "Fairy Tale", author: "Stephen King", href: "https://www.goodreads.com/book/show/58784475-fairy-tale", color: "#123a6b", thickness: 50, group: "finished" },
  { id: "holly", title: "Holly", author: "Stephen King", href: "https://www.goodreads.com/book/show/61431434-holly", color: "#15616a", thickness: 46, group: "finished" },
];

export const NOW = {
  updated: "December 2026",
  building: ["veridex", "stormlog", "nkwapa", "akomapa-academy"],
  offline: ["Working from coffee shops", "Picking the camera back up", "Jazz", "Soccer, tennis, ping pong and pickleball", "Learning the bass guitar", "Chess"],
} as const;

// The contract every framework implements, plus a tiny in-memory store.
import { z } from "zod";

export const BookInput = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(100),
  year: z.int().min(1450).max(2100),
});

export const ListQuery = z.object({
  author: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const IdParam = z.object({ id: z.coerce.number().int().positive() });

export type Book = z.infer<typeof BookInput> & { id: number };

// Same 400 body everywhere: { error, issues: { field: [messages] } }.
// Takes Standard Schema issues, which Zod, Nest and Elysia all expose.
type Issue = { readonly path?: ReadonlyArray<PropertyKey | { key: PropertyKey }>; message: string };

export function invalid(issues: readonly Issue[]) {
  const fields: Record<string, string[]> = {};
  for (const { path = [], message } of issues) {
    const first = path[0];
    const key = String(typeof first === "object" ? first.key : (first ?? "_"));
    (fields[key] ??= []).push(message);
  }
  return { error: "Invalid request", issues: fields };
}
export const notFound = { error: "Book not found" };

export function createStore() {
  const books: Book[] = [
    { id: 1, title: "Refactoring", author: "Martin Fowler", year: 2018 },
    { id: 2, title: "The Pragmatic Programmer", author: "Andrew Hunt", year: 2019 },
  ];
  return {
    list({ author, limit }: z.infer<typeof ListQuery>) {
      const found = author ? books.filter((b) => b.author === author) : books;
      return found.slice(0, limit);
    },
    get: (id: number) => books.find((b) => b.id === id),
    add(input: z.infer<typeof BookInput>) {
      const book = { id: books.length + 1, ...input };
      books.push(book);
      return book;
    },
  };
}
export type Store = ReturnType<typeof createStore>;

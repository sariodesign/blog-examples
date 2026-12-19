// A tiny in-memory store. On Node and Bun it lives as long as the process;
// on Cloudflare Workers each isolate has its own copy, so treat it as demo
// data only. Swap it for D1, KV or a real database in a real app.
export type Book = {
  id: number;
  title: string;
  author: string;
  year: number;
};

export type NewBook = Omit<Book, "id">;

export function createStore(seed: NewBook[] = []) {
  const books = new Map<number, Book>();
  let nextId = 1;

  const add = (input: NewBook): Book => {
    const book = { id: nextId++, ...input };
    books.set(book.id, book);
    return book;
  };

  seed.forEach(add);

  return {
    list: ({ author, limit }: { author?: string; limit: number }) =>
      [...books.values()]
        .filter((b) => !author || b.author.toLowerCase().includes(author.toLowerCase()))
        .slice(0, limit),
    get: (id: number) => books.get(id) ?? null,
    add,
  };
}

import "reflect-metadata";
import {

  Body,
  Controller,
  Get,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import type { z } from "zod";
import { BookInput, IdParam, ListQuery, createStore } from "../shared/books.ts";

@Injectable()
export class BooksService {
  private store = createStore();
  list = (q: z.infer<typeof ListQuery>) => this.store.list(q);
  get = (id: number) => this.store.get(id);
  add = (input: z.infer<typeof BookInput>) => this.store.add(input);
}

@Controller()
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get("health")
  health() {
    return { ok: true };
  }

  @Get("api/books")
  list(@Query({ schema: ListQuery }) query: z.infer<typeof ListQuery>) {
    return this.books.list(query);
  }

  @Get("api/books/:id")
  get(@Param({ schema: IdParam }) { id }: z.infer<typeof IdParam>) {
    const book = this.books.get(id);
    if (!book) throw new NotFoundException({ error: "Book not found" });
    return book;
  }

  @Post("api/books")
  @HttpCode(201)
  create(@Body({ schema: BookInput }) input: z.infer<typeof BookInput>) {
    return this.books.add(input);
  }
}

@Module({ controllers: [BooksController], providers: [BooksService] })
export class AppModule {}


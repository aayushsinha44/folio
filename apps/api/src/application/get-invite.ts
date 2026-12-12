import { AppError } from "../domain/app-error";
import type { PersonRepository } from "./ports/person-repository";

export class GetInvite {
  constructor(private people: PersonRepository) {}

  async execute(token: string) {
    const invite = await this.people.findInvite(token);
    if (!invite) throw new AppError("not_found", "This invite was already used or turned off.");
    return invite;
  }
}

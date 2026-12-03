export class ErroFinanceiro extends Error {
  constructor(public status: 404 | 409 | 422, message: string, public campo?: string) {
    super(message);
  }
}

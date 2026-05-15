import { ActorId } from 'sails-js';

declare global {
  export interface Question {
    asker: ActorId;
    query: string;
    answer: string | null;
  }

  export type Error = "InsufficientPayment" | "SelfLoop" | "ArithmeticOverflow" | "Unauthorized" | "NotFound" | "AlreadyFulfilled";

  export type AskResult = 
    | { Ok: number | string | bigint }
    | { Err: Error };

  export type FulfillResult = 
    | { Ok: null }
    | { Err: Error };
};
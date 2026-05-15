/* eslint-disable */

import { GearApi, BaseGearProgram, HexString } from '@gear-js/api';
import { TypeRegistry } from '@polkadot/types';
import { TransactionBuilder, ActorId, QueryBuilder } from 'sails-js';

export class SailsProgram {
  public readonly registry: TypeRegistry;
  public readonly oracle: Oracle;
  private _program?: BaseGearProgram;

  constructor(public api: GearApi, programId?: `0x${string}`) {
    const types: Record<string, any> = {
      Question: {"asker":"[u8;32]","query":"String","answer":"Option<String>"},
      Error: {"_enum":["InsufficientPayment","SelfLoop","ArithmeticOverflow","Unauthorized","NotFound","AlreadyFulfilled"]},
      AskResult: {"_enum":{"Ok":"u64","Err":"Error"}},
      FulfillResult: {"_enum":{"Ok":"Null","Err":"Error"}},
    }

    this.registry = new TypeRegistry();
    this.registry.setKnownTypes({ types });
    this.registry.register(types);
    if (programId) {
      this._program = new BaseGearProgram(programId, api);
    }

    this.oracle = new Oracle(this);
  }

  public get programId(): `0x${string}` {
    if (!this._program) throw new Error(`Program ID is not set`);
    return this._program.id;
  }

  newCtorFromCode(code: Uint8Array | Buffer | HexString, owner: ActorId): TransactionBuilder<null> {
    const builder = new TransactionBuilder<null>(
      this.api,
      this.registry,
      'upload_program',
      null,
      'New',
      owner,
      '[u8;32]',
      'String',
      code,
      async (programId) =>  {
        this._program = await BaseGearProgram.new(programId, this.api);
      }
    );
    return builder;
  }

  newCtorFromCodeId(codeId: `0x${string}`, owner: ActorId) {
    const builder = new TransactionBuilder<null>(
      this.api,
      this.registry,
      'create_program',
      null,
      'New',
      owner,
      '[u8;32]',
      'String',
      codeId,
      async (programId) =>  {
        this._program = await BaseGearProgram.new(programId, this.api);
      }
    );
    return builder;
  }
}

export class Oracle {
  constructor(private _program: SailsProgram) {}

  public ask(query: string): TransactionBuilder<AskResult> {
    if (!this._program.programId) throw new Error('Program ID is not set');
    return new TransactionBuilder<AskResult>(
      this._program.api,
      this._program.registry,
      'send_message',
      'Oracle',
      'Ask',
      query,
      'String',
      'AskResult',
      this._program.programId,
    );
  }

  public fulfill(id: number | string | bigint, answer: string): TransactionBuilder<FulfillResult> {
    if (!this._program.programId) throw new Error('Program ID is not set');
    return new TransactionBuilder<FulfillResult>(
      this._program.api,
      this._program.registry,
      'send_message',
      'Oracle',
      'Fulfill',
      [id, answer],
      '(u64, String)',
      'FulfillResult',
      this._program.programId,
    );
  }

  public getQuestion(id: number | string | bigint): QueryBuilder<Question | null> {
    return new QueryBuilder<Question | null>(
      this._program.api,
      this._program.registry,
      this._program.programId,
      'Oracle',
      'GetQuestion',
      id,
      'u64',
      'Option<Question>',
    );
  }

  public getFee(): QueryBuilder<bigint> {
    return new QueryBuilder<bigint>(
      this._program.api,
      this._program.registry,
      this._program.programId,
      'Oracle',
      'GetFee',
      null,
      null,
      'u128',
    );
  }
}
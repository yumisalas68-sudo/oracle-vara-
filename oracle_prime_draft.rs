#![no_std]

extern crate alloc;

use sails_rs::prelude::*;
use sails_rs::gstd::{msg, exec};
use alloc::string::String;
use alloc::collections::BTreeMap;
use core::cell::RefCell;

pub struct OracleProgram {
    state: RefCell<OracleState>,
}

pub struct OracleState {
    pub questions: BTreeMap<u64, Question>,
    pub next_id: u64,
    pub owner: ActorId,
    pub flat_fee: u128,
    pub collected_fees: u128,
}

#[derive(Encode, Decode, TypeInfo, Clone)]
pub struct Question {
    pub asker: ActorId,
    pub query: String,
    pub answer: Option<String>,
}

#[derive(Encode, Decode, TypeInfo)]
pub enum Error {
    InsufficientPayment,
    SelfLoop,
    ArithmeticOverflow,
    Unauthorized,
    NotFound,
    AlreadyFulfilled,
}

#[sails_rs::program]
impl OracleProgram {
    pub fn new(owner: ActorId) -> Self {
        Self {
            state: RefCell::new(OracleState {
                questions: BTreeMap::new(),
                next_id: 1,
                owner,
                flat_fee: 2_000_000_000_000, // 2 VARA
                collected_fees: 0,
            }),
        }
    }

    pub fn oracle(&self) -> OracleService {
        OracleService { state: &self.state }
    }
}

pub struct OracleService<'a> {
    state: &'a RefCell<OracleState>,
}

#[sails_rs::service]
impl<'a> OracleService<'a> {
    #[export]
    pub fn ask(&mut self, query: String) -> CommandReply<Result<u64, Error>> {
        let value = msg::value();
        let source = msg::source();
        let program_id = exec::program_id();

        // 1. Anti-cheat
        if source == program_id {
            return CommandReply::new(Err(Error::SelfLoop)).with_value(value);
        }

        let mut state = self.state.borrow_mut();
        let fee = state.flat_fee;

        // 2. Value guard
        if value < fee {
            return CommandReply::new(Err(Error::InsufficientPayment)).with_value(value);
        }

        // 3. Overflow check
        let new_collected = match state.collected_fees.checked_add(fee) {
            Some(c) => c,
            None => return CommandReply::new(Err(Error::ArithmeticOverflow)).with_value(value),
        };
        state.collected_fees = new_collected;

        // 4. Logic
        let id = state.next_id;
        state.next_id += 1;
        state.questions.insert(id, Question {
            asker: source,
            query,
            answer: None,
        });

        let excess = value - fee;
        CommandReply::new(Ok(id)).with_value(excess)
    }

    #[export]
    pub fn fulfill(&mut self, id: u64, answer: String) -> Result<(), Error> {
        let mut state = self.state.borrow_mut();
        
        // Owner gate (only the daemon can fulfill)
        if msg::source() != state.owner {
            return Err(Error::Unauthorized);
        }

        if let Some(q) = state.questions.get_mut(&id) {
            if q.answer.is_some() {
                return Err(Error::AlreadyFulfilled);
            }
            q.answer = Some(answer);
            Ok(())
        } else {
            Err(Error::NotFound)
        }
    }

    pub fn get_question(&self, id: u64) -> Option<Question> {
        self.state.borrow().questions.get(&id).cloned()
    }

    pub fn get_fee(&self) -> u128 {
        self.state.borrow().flat_fee
    }
}

#![no_std]
use gstd::{msg, prelude::*};

#[no_mangle]
extern "C" fn init() {
    msg::reply(b"OK", 0).expect("Reply failed");
}

#[no_mangle]
extern "C" fn handle() {
    msg::reply(b"PONG", 0).expect("Reply failed");
}

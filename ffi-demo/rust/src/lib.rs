//! examples/ffi-demo/rust — minimal business library for `zi.ffi`.
//!
//! Exports `compute_fib(i32) -> i64`, `concat(string, string) -> buffer`,
//! and `zi_buffer_free` so zi can reclaim the returned bytes after
//! copying them into JS-owned memory.

#[repr(C)]
pub struct ZiBuffer {
    ptr: *const u8,
    len: usize,
}

#[no_mangle]
pub extern "C" fn compute_fib(n: i32) -> i64 {
    if n < 2 {
        return n as i64;
    }
    let (mut a, mut b) = (0i64, 1i64);
    for _ in 2..=n {
        let t = a + b;
        a = b;
        b = t;
    }
    b
}

/// Concatenate two UTF-8 byte slices into a freshly allocated buffer
/// owned by Rust; zi copies it and invokes `zi_buffer_free` after.
#[no_mangle]
pub extern "C" fn concat(
    a_ptr: *const u8,
    a_len: usize,
    b_ptr: *const u8,
    b_len: usize,
    out: *mut ZiBuffer,
) {
    let a = unsafe { std::slice::from_raw_parts(a_ptr, a_len) };
    let b = unsafe { std::slice::from_raw_parts(b_ptr, b_len) };
    let mut v = Vec::with_capacity(a_len + b_len);
    v.extend_from_slice(a);
    v.extend_from_slice(b);
    let boxed = v.into_boxed_slice();
    unsafe {
        (*out).ptr = boxed.as_ptr();
        (*out).len = boxed.len();
    }
    // Transfer ownership to zi via the leak; zi_buffer_free reclaims.
    Box::leak(boxed);
}

/// Reclaim a buffer allocated above. zi calls this with the same
/// (ptr, len) it received via the ZiBuffer out-param.
#[no_mangle]
pub extern "C" fn zi_buffer_free(ptr: *mut u8, len: usize) {
    if ptr.is_null() {
        return;
    }
    unsafe {
        let _ = Box::from_raw(std::slice::from_raw_parts_mut(ptr, len));
    }
}

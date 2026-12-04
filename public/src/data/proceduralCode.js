export const CODE_STYLES = ['RUST', 'C++23', 'PYTHON', 'X86_64', 'GO'];

const VERBS = [
  'calibrate', 'dispatch', 'verify', 'fold', 'attest', 'rebalance',
  'decrypt', 'scrub', 'demodulate', 'synthesize', 'quarantine', 'interleave',
  'converge', 'inject', 'marshal', 'schedule', 'rotate', 'probe',
];

const ADJS = [
  'quantum', 'photonic', 'ephemeral', 'orbital', 'ring0', 'zero_copy',
  'subspace', 'elliptic', 'anycast', 'merkle', 'spectral', 'neural',
  'cryo', 'deterministic', 'asymmetric', 'vector', 'enclave', 'geodesic',
];

const NOUNS = [
  'manifold', 'shard', 'enclave', 'trampoline', 'buffer', 'lattice',
  'corridor', 'quorum', 'nonce', 'ephemeris', 'pipeline', 'descriptor',
  'transponder', 'cipher', 'eigenvec', 'frame', 'beacon', 'register',
];

const SUBSYSTEMS = [
  'XDP_INGRESS', 'OPTIC_MESH', 'SAT_NADIR', 'KMS_VAULT', 'BGP_CORE',
  'AVX_KERNEL', 'TRNG_POOL', 'PHOTON_BUS', 'HSM_RING0', 'FFT_ENGINE',
];

const CIPHERS = ['AES-256-GCM', 'CHACHA20-POLY1305', 'ED448-SHAKE', 'BLAKE3-XOF', 'KYBER-1024'];
const RUST_TYPES = ['u64', 'u32', 'usize', 'f32', '[u8; 32]', '[f64; 4]'];
const CPP_TYPES = ['uint64_t', 'uint32_t', 'double', 'std::array<uint64_t, 4>', 'size_t'];
const GO_TYPES = ['uint64', 'float64', '[]byte', 'int32', 'uintptr'];
const X86_REGS = ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'r8', 'r9', 'r10'];
const YMM_REGS = ['ymm0', 'ymm1', 'ymm2', 'ymm3', 'ymm4', 'ymm5'];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randHex(digits = 8) {
  let out = '0x';
  const chars = '0123456789ABCDEF';
  for (let i = 0; i < digits; i++) {
    out += chars[Math.floor(Math.random() * 16)];
  }
  return out;
}

function randInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

function randFloat(min, max, dec = 3) {
  return (min + Math.random() * (max - min)).toFixed(dec);
}

function randIdent() {
  return `${pick(VERBS)}_${pick(ADJS)}_${pick(NOUNS)}`;
}

function toPascal(snake) {
  return snake
    .split('_')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

function randIp() {
  return `${pick(['198.51.100', '203.0.113', '192.0.2', '10.42.88'])}.${randInt(2, 250)}`;
}

export function generateCodeBlock(style = 'RUST') {
  const fnName = randIdent();
  const structName = toPascal(`${pick(ADJS)}_${pick(NOUNS)}`);
  const v1 = `${pick(ADJS)}_${pick(NOUNS)}`;
  const v2 = `${pick(NOUNS)}_mask`;
  const v3 = `delta_${pick(NOUNS)}`;
  const sub = pick(SUBSYSTEMS);
  const cipher = pick(CIPHERS);
  const hexA = randHex(8);
  const hexB = randHex(4);
  const loops = randInt(8, 64);
  const thresh = randFloat(0.12, 0.99, 4);

  if (style === 'RUST') {
    const t1 = pick(RUST_TYPES);
    const t2 = pick(RUST_TYPES);
    return {
      headerTag: `RUST_${sub}`,
      lines: [
        `// ${sub} // ${cipher} zero-copy pipeline slice`,
        `#[repr(C, align(64))]`,
        `pub struct ${structName} {`,
        `    pub ${v1}: ${t1},`,
        `    pub ${v2}: u64,`,
        `    pub ${v3}: ${t2},`,
        `}`,
        '',
        `#[inline(always)]`,
        `pub unsafe fn ${fnName}(lane: &mut [u64; ${loops}], seed: u64) -> Result<u64, u32> {`,
        `    let mut acc = seed ^ ${hexA}u64;`,
        `    for (idx, word) in lane.iter_mut().enumerate() {`,
        `        let mask = (*word).rotate_left((idx as u32) & 0x1F) ^ ${hexB};`,
        `        if (mask & 0x0F0F) == ${randHex(4)} {`,
        `            emit_telemetry("${sub}_LOCK", mask);`,
        `        }`,
        `        *word = mask.wrapping_add(acc);`,
        `        acc ^= (*word >> 3) + ${randInt(17, 991)};`,
        `    }`,
        `    if (acc & 0xFF) > ${randInt(20, 220)} { return Ok(acc); }`,
        `    Err(${hexB})`,
        `}`,
        '',
      ],
    };
  }

  if (style === 'C++23') {
    const ct1 = pick(CPP_TYPES);
    return {
      headerTag: `CPP23_${sub}`,
      lines: [
        `// ${sub} // AVX-512 ${cipher} Vector Kernel`,
        `namespace nexus::${pick(ADJS)} {`,
        `struct ${structName} {`,
        `    ${ct1} epoch_ns;`,
        `    double phase_sigma = ${thresh};`,
        `    uint64_t parity_tag = ${hexA}ULL;`,
        `};`,
        '',
        `inline uint64_t ${fnName}(const uint64_t* ptr, size_t count) noexcept {`,
        `    uint64_t digest = ${hexA}ULL;`,
        `    for (size_t i = 0; i < count && i < ${loops}; ++i) {`,
        `        const auto lane = ptr[i] ^ (digest << 7);`,
        `        if ((lane & ${hexB}) == 0) {`,
        `            nexus_trace("${sub}_SYNC", lane);`,
        `        }`,
        `        digest = (digest * 0x100000001b3ULL) ^ lane;`,
        `    }`,
        `    return digest ^ ${hexB}ULL;`,
        `}`,
        `} // namespace nexus`,
        '',
      ],
    };
  }

  if (style === 'PYTHON') {
    return {
      headerTag: `PY_${sub}`,
      lines: [
        `# ${sub} // Neural Tensor & Telemetry Manifold (${cipher})`,
        `@dataclass(slots=True)`,
        `class ${structName}:`,
        `    channel: str = "${sub}"`,
        `    entropy: float = ${thresh}`,
        `    epoch_mask: int = ${hexA}`,
        '',
        `async def ${fnName}(frames: list[bytes], limit: float = ${thresh}):`,
        `    pool = ${toPascal(pick(NOUNS))}Index(dims=${pick([64, 128, 256])})`,
        `    for seq in range(${loops}):`,
        `        vec = pool.embed(frames[seq % len(frames)], key="${cipher}")`,
        `        drift = abs(vec.norm() - limit)`,
        `        if drift > ${randFloat(0.01, 0.25, 3)}:`,
        `            await dispatch_alert("${sub}", f"NODE-{seq:04X}", drift)`,
        `        elif vec.parity == ${hexB}:`,
        `            return {"status": "LOCKED", "sig": ${hexA}}`,
        `    return {"status": "NOMINAL", "epoch": ${randInt(1000, 9999)}}`,
        '',
      ],
    };
  }

  if (style === 'X86_64') {
    const r1 = pick(X86_REGS);
    const r2 = pick(X86_REGS.filter((r) => r !== r1));
    const y0 = pick(YMM_REGS);
    const y1 = pick(YMM_REGS.filter((y) => y !== y0));
    const lbl = `.loop_${pick(NOUNS)}`;
    return {
      headerTag: `ASM_${sub}`,
      lines: [
        `; ${sub} // Ring-0 Hypervisor Vector Trampoline`,
        `global ${fnName}`,
        `${fnName}:`,
        `    push rbp`,
        `    mov rbp, rsp`,
        `    vpxor ${y0}, ${y0}, ${y0}`,
        `    mov ${r1}, ${hexB}`,
        `    lea ${r2}, [rel ${v1}_lut]`,
        `${lbl}:`,
        `    vmovdqu ${y1}, [${r2}]`,
        `    vaesenc ${y0}, ${y0}, ${y1}`,
        `    xor ${r1}, ${hexA}`,
        `    add ${r2}, 32`,
        `    dec ${r1}`,
        `    jnz ${lbl}`,
        `    movq rax, ${y0}`,
        `    and rax, ${hexA}`,
        `    cmp rax, ${hexB}`,
        `    je .${pick(NOUNS)}_ok`,
        `    call telemetry_commit_frame`,
        `    pop rbp`,
        `    ret`,
        '',
      ],
    };
  }

  // GO
  const gt1 = pick(GO_TYPES);
  return {
    headerTag: `GO_${sub}`,
    lines: [
      `// ${sub} // Distributed Anycast & ${cipher} Guard`,
      `type ${structName} struct {`,
      `    ID        string`,
      `    Metric    ${gt1}`,
      `    SectorHex uint64`,
      `}`,
      '',
      `func ${toPascal(fnName)}(ctx context.Context, nodes []string) (uint64, error) {`,
      `    var checksum uint64 = ${hexA}`,
      `    for idx, node := range nodes {`,
      `        if ctx.Err() != nil {`,
      `            return 0, ctx.Err()`,
      `        }`,
      `        checksum ^= uint64(idx*${randInt(13, 97)}) + ${hexB}`,
      `        if (checksum & 0x0FF) == ${randHex(2)} {`,
      `            logTelemetry("${sub}", node, ${thresh})`,
      `        }`,
      `    }`,
      `    return checksum, nil`,
      `}`,
      '',
    ],
  };
}

export function generateProceduralCommand() {
  const tool = pick(['nexus-ctl', 'xdp-probe', 'sat-lock', 'crypto-enclave', 'bgp-solver', 'ring0-mon']);
  const flagA = pick(['--quantum', '--zero-copy', '--avx512', '--deep-scan', '--orbital', '--verify']);
  const flagB = pick([
    `--sector=${randHex(4)}`,
    `--cipher=${pick(CIPHERS).toLowerCase()}`,
    `--hops=${randInt(3, 7)}`,
    `--iface=eth${randInt(0, 3)}`,
    `--node=${randIp()}`,
  ]);
  const sub = pick(SUBSYSTEMS);
  const cmd = `${tool} ${flagA} ${flagB}`;

  return {
    cmd,
    outputs: [
      `[${sub}] Dispatching pipeline on ${randIp()} (${pick(CIPHERS)})...`,
      `[${sub}] Vector parity ${randFloat(0.985, 0.9999, 4)} // latency ${randFloat(0.14, 4.8, 2)}ms`,
      `[${sub}] Digest ${randHex(8)}..${randHex(4)} verified across ${randInt(4, 18)} relays`,
      `[OK // VERIFIED] ${toPascal(randIdent())} converged cleanly.`,
    ],
  };
}

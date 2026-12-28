"""Makes public/search/model.bin from potion-base-8M (https://huggingface.co/minishlab/potion-base-8M, MIT).
Only needed again when the model changes: python3 scripts/search-model.py model.safetensors tokenizer.json
A row of 256 numbers for each word piece, 4 bits each. Tests showed no loss against the original.
File: length of the vocabulary (uint32), vocabulary (one piece per line), padding to 4 bytes, one float32 scale per row, rows."""
import json, re, struct, sys
import numpy as np

raw = open(sys.argv[1], "rb").read()
size = struct.unpack("<Q", raw[:8])[0]
info = json.loads(raw[8:8 + size])["embeddings"]
start, end = info["data_offsets"]
rows = np.frombuffer(raw[8 + size + start:8 + size + end], np.float32).reshape(info["shape"])
vocab = json.load(open(sys.argv[2]))["model"]["vocab"]
# The library is in English: pieces of other scripts are left out.
kept = [w for w in vocab if re.fullmatch(r"(##)?[a-z0-9]+", w)]
rows = rows[[vocab[w] for w in kept]]
scale = np.abs(rows).max(1).astype(np.float32) / 7
cells = np.clip(np.round(rows / np.maximum(scale, 1e-9)[:, None]), -7, 7).astype(np.int8) + 8
packed = (cells[:, 0::2] | (cells[:, 1::2] << 4)).astype(np.uint8)
words = "\n".join(kept).encode()
words += b"\n" * (-len(words) % 4)
open("public/search/model.bin", "wb").write(struct.pack("<I", len(words)) + words + scale.tobytes() + packed.tobytes())
print(len(kept), "pieces")

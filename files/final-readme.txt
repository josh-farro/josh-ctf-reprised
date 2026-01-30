FINAL CHALLENGE — READ CAREFULLY

This file is encrypted binary data.

You are not expected to open it directly or view it as text.

You already have:
- A hexadecimal value from Challenge 2
- A Caesar shift value from Challenge 3

Key derivation rules:
1. Take the hexadecimal value exactly as it appears (do not modify it).
2. Append the Caesar shift value from Challenge 3 (24).
3. Compute the SHA-256 hash of the resulting string.
4. Use the binary output of the hash as the XOR key.

Decryption rules:
- Read final.blob as raw bytes.
- XOR each byte of the file with the derived key.
- Repeat the key if it is shorter than the file.
- XOR is reversible; the same operation decrypts the data.

If done correctly, the output will become readable text and will contain the final flag in the expected format.

Warning: Do not use UTF-8, Unicode, or text-based converters on final.blob — encrypted data must be handled as raw bytes.

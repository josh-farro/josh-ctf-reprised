Josh's Vulnerable Web App (local, no Docker)

Run:
- Use Python 3 to start server.py (it listens on port 8080)

Attack from Kali:
- Browse http://127.0.0.1:8080/
- Test downloads via /download?file=readme.txt
- Exploit path traversal (../) to escape the public folder and read flag.txt.

NOTE: The token is not stored in an obvious file name.

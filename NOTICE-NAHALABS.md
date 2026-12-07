# NahaLabs Claims Pal

NahaLabs Claims Pal is a NahaLabs-branded build of **PocketPal AI** by Asghar Ghorbani (https://github.com/a-ghorbani/pocketpal-ai), used under the MIT licence. The original LICENSE file is kept unchanged in this repository.

What NahaLabs changed:
- App name, icon and first-launch screen (NahaLabs).
- First launch installs one bundled model and a preloaded "Claims Leakage Pal" with a claims leakage checklist.
- No sign-in, no cloud. Everything runs on the phone.

Bundled model: Qwen2.5-1.5B-Instruct (Q4_K_M GGUF) by the Qwen team, Apache-2.0 licence (https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF). It is downloaded at build time and not stored in this repository.

The Claims Leakage Pal is a checklist helper. It can be wrong. A claims handler decides every claim. It has not been used on live insurer claims.

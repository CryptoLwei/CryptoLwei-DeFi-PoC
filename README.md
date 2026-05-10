# 🔷 CryptoLwei DeFi PoC

> **Gamified DeFi learning on Algorand.** Complete lessons, earn on-chain NFT achievements, level up your Web3 knowledge.

A full-stack proof-of-concept built on **Algorand** that reimagines crypto education as a gamified experience — where learning DeFi earns you real on-chain rewards.

---

## 💡 The Concept

Most crypto education is passive — read an article, watch a video, move on. This PoC flips that:

- 📚 **Complete DeFi lessons** → earn unique NFT achievements minted on Algorand
- 🏆 **On-chain proof** of what you've learned — not just a certificate, an actual asset
- 🎮 **Gamified progression** — rewards tied to completing structured learning paths
- 🔗 **Built on Algorand** — fast, low-cost transactions make micro-rewards practical

---

## 🏗️ Architecture
CryptoLwei-DeFi-PoC/
├── projects/
│ ├── CryptoLwei-DeFi-PoC-contracts/ ← Algorand smart contracts (Python)
│ └── CryptoLwei-DeFi-PoC-frontend/ ← React frontend (TypeScript)

text

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Algorand |
| Smart Contracts | Python · AlgoKit · AlgoKit Utils |
| Frontend | React · TypeScript · Tailwind CSS · daisyUI |
| Wallet | use-wallet |
| Testing | pytest · jest · playwright |
| CI/CD | GitHub Actions · AlgoNode (TestNet) |

---

## 🚀 Getting Started

```bash
git clone https://github.com/cryptolwei/CryptoLwei-DeFi-PoC.git
cd CryptoLwei-DeFi-PoC
algokit project bootstrap all
cd projects/CryptoLwei-DeFi-PoC-contracts
algokit generate env-file -a target_network localnet
algokit project run build
```

---

## 🧭 Part of the CryptoLwei Builder Journey

| Repo | Description |
|------|-------------|
| [cryptolwei-site-v1](https://github.com/cryptolwei/cryptolwei-site-v1) | Original educational crypto site (2024) |
| [cryptolwei-site-v2](https://github.com/cryptolwei/cryptolwei-site-v2) | Current brand & portfolio site |
| [cryptolwei-token](https://github.com/cryptolwei/cryptolwei-token) | ERC-20 token on Ethereum |
| [evolving-kitties-eth](https://github.com/cryptolwei/evolving-kitties-eth) | Breedable ERC-721 NFTs on Ethereum |
| [cryptolwei-crowdfund](https://github.com/cryptolwei/cryptolwei-crowdfund) | Decentralized crowdfunding on Ethereum |
| **CryptoLwei-DeFi-PoC** ← you are here | Gamified NFT learning on Algorand |

## 🎥 Demo

[![CryptoLwei DeFi PoC Demo](https://img.youtube.com/vi/NovgN5c0ZsU/maxresdefault.jpg)](https://www.youtube.com/watch?v=NovgN5c0ZsU&t=1s)

---

🌐 [cryptolwei.com](https://cryptolwei.com) · 🐦 [@cryptolwei](https://x.com/cryptolwei)

*Building the future of DeFi education — one on-chain achievement at a time.*

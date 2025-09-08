import { useWallet } from '@txnlab/use-wallet-react'
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle,
  Coins,
  Gift,
  Loader2,
  Lock,
  Play,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
  Zap,
} from 'lucide-react'
import React, { useEffect, useState } from 'react'
import AppCalls from './components/AppCalls'
import ConnectWallet from './components/ConnectWallet'
import NFTMint from './components/NFTmint'
import Transact from './components/Transact'
import { contractService } from './services/contractService'

interface HomeProps {}

interface Lesson {
  id: number
  title: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  reward: number
  completed: boolean
  locked: boolean
  description: string
  duration: string
  topics: string[]
  content?: any
}

interface UserProgress {
  completedLessons: number
  totalLessons: number
  lweiTokens: number
  level: number
  streak: number
  totalEarned: number
}

const Home: React.FC<HomeProps> = () => {
  const [openWalletModal, setOpenWalletModal] = useState<boolean>(false)
  const [openDemoModal, setOpenDemoModal] = useState<boolean>(false)
  const [appCallsDemoModal, setAppCallsDemoModal] = useState<boolean>(false)
  const [openLessonModal, setOpenLessonModal] = useState<boolean>(false)
  const [openNFTModal, setOpenNFTModal] = useState<boolean>(false)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [contractsInitialized, setContractsInitialized] = useState<boolean>(false)
  const [isCompletingLesson, setIsCompletingLesson] = useState<boolean>(false)
  const [showSuccess, setShowSuccess] = useState<boolean>(false)
  const [lastCompletedLesson, setLastCompletedLesson] = useState<Lesson | null>(null)
  const [showAchievementUnlock, setShowAchievementUnlock] = useState<any>(null)
  const [lastShownAchievement, setLastShownAchievement] = useState<any>(null)
  const { activeAddress, signer } = useWallet()

  const initialLessons = [
    {
      id: 1,
      title: 'Algorand Blockchain Basics',
      difficulty: 'Beginner',
      reward: 25,
      completed: false,
      locked: false,
      description:
        "Master the fundamentals of Algorand's revolutionary Pure Proof-of-Stake consensus mechanism and understand why it's the foundation for next-generation DeFi applications.",
      duration: '15 min',
      topics: ['Pure Proof-of-Stake', 'Block Finality', 'Account Structure', 'Transaction Types'],
      content: {
        overview:
          'Algorand is a high-performance blockchain that solves the blockchain trilemma: security, scalability, and decentralization. Unlike other blockchains that compromise on one aspect, Algorand achieves all three simultaneously.',
        keyPoints: [
          {
            title: 'Pure Proof-of-Stake (PPoS)',
            explanation:
              'Algorand uses a unique consensus mechanism where validators are selected randomly and secretly to propose blocks. This eliminates the energy waste of Proof-of-Work and the centralization risks of traditional Proof-of-Stake.',
            example: 'Every ALGO holder automatically participates in consensus, earning rewards without staking or delegating.',
          },
          {
            title: 'Instant Finality',
            explanation:
              "Once a block is added to the Algorand blockchain, it's immediately final. There's no waiting for confirmations like Bitcoin (6 blocks) or Ethereum (12+ blocks).",
            example: 'A transaction on Algorand is confirmed in ~4.5 seconds and never needs to be reversed.',
          },
        ],
        practicalApplication:
          "Understanding Algorand's architecture is crucial for DeFi because it enables complex smart contracts with predictable costs and immediate settlement. This makes advanced DeFi strategies like flash loans and arbitrage highly efficient.",
        quiz: [
          {
            question: "What makes Algorand's consensus unique?",
            options: ['Proof of Work mining', 'Random selection of validators', 'Fixed validator set', 'Manual block confirmation'],
            correct: 1,
          },
        ],
      },
    },
    {
      id: 2,
      title: 'Smart Contracts on Algorand',
      difficulty: 'Beginner',
      reward: 30,
      completed: false,
      locked: false,
      description:
        'Learn how Algorand Smart Contracts (ASC1) power DeFi applications with PyTeal programming and explore real examples of DEX and lending protocols.',
      duration: '20 min',
      topics: ['PyTeal Language', 'State Management', 'Application Calls', 'Atomic Transactions'],
      content: {
        overview:
          "Algorand Smart Contracts are programs that run on the blockchain to automate financial agreements. Unlike Ethereum's gas-based system, Algorand contracts have predictable costs and guaranteed execution.",
        keyPoints: [
          {
            title: 'PyTeal Programming',
            explanation:
              'PyTeal is Python-like language that compiles to TEAL (Transaction Execution Approval Language). It makes smart contract development more accessible while maintaining security.',
            example: 'A simple AMM swap can be written in PyTeal and compiled to efficient TEAL bytecode that runs on every Algorand node.',
          },
          {
            title: 'Application State',
            explanation:
              'Smart contracts store data in global state (shared) and local state (per-user). This separation enables efficient scaling and lower costs.',
            example:
              'A DEX stores pool ratios in global state and user balances in local state, optimizing for both functionality and cost.',
          },
        ],
        practicalApplication:
          'Smart contracts eliminate intermediaries in DeFi. Instead of trusting a bank to execute a trade, the contract automatically executes when conditions are met, reducing costs and increasing transparency.',
        quiz: [
          {
            question: 'What happens if one transaction in an atomic group fails?',
            options: [
              'Only that transaction fails',
              'All transactions in the group fail',
              'The network retries',
              'Manual intervention required',
            ],
            correct: 1,
          },
        ],
      },
    },
    {
      id: 3,
      title: 'DeFi Fundamentals',
      difficulty: 'Intermediate',
      reward: 40,
      completed: false,
      locked: false,
      description:
        'Dive deep into decentralized finance concepts: Automated Market Makers (AMMs), liquidity pools, yield farming strategies, and risk management in DeFi protocols.',
      duration: '25 min',
      topics: ['AMM Mechanics', 'Liquidity Provision', 'Yield Farming', 'Impermanent Loss', 'Risk Assessment'],
      content: {
        overview:
          'DeFi recreates traditional financial services without intermediaries. Understanding AMMs, liquidity pools, and yield strategies is essential for participating safely and profitably in DeFi ecosystems.',
        keyPoints: [
          {
            title: 'Automated Market Makers (AMMs)',
            explanation:
              "AMMs use mathematical formulas to price assets automatically. The constant product formula (x * y = k) ensures there's always liquidity for trades.",
            example:
              "In a ALGO/USDC pool: if someone buys ALGO, the pool has less ALGO and more USDC, automatically increasing ALGO's price.",
          },
          {
            title: 'Liquidity Provision',
            explanation:
              'Users provide paired tokens to pools and earn fees from trades. Liquidity providers (LPs) receive LP tokens representing their share of the pool.',
            example:
              'Provide 100 ALGO + 100 USDC to earn 0.3% of all trading fees. If trading volume is high, annual returns can exceed 20%.',
          },
          {
            title: 'Impermanent Loss',
            explanation:
              "When token prices diverge significantly, LP value can be less than simply holding tokens. This 'loss' is impermanent because it disappears if prices return to original ratio.",
            example: "If you LP ALGO/USDC at $1 ratio and ALGO goes to $2, you'll have fewer total ALGO than if you just held ALGO.",
          },
        ],
        practicalApplication:
          'Successful DeFi participation requires balancing returns with risks. Conservative strategies focus on stablecoin pairs and established protocols, while aggressive strategies pursue higher yields with newer, riskier protocols.',
        quiz: [
          {
            question: 'When does impermanent loss become permanent?',
            options: ['When you remove liquidity', 'After 30 days', "Never, it's always impermanent", 'When trading volume is high'],
            correct: 0,
          },
        ],
      },
    },
    {
      id: 4,
      title: 'Algorand Standard Assets',
      difficulty: 'Intermediate',
      reward: 50,
      completed: false,
      locked: false,
      description:
        'Master the creation and management of fungible tokens (ASAs) and NFTs on Algorand. Learn tokenomics, asset configuration, and real-world applications in DeFi ecosystems.',
      duration: '30 min',
      topics: ['ASA Creation', 'Token Configuration', 'NFT Standards', 'Asset Management', 'Tokenomics'],
      content: {
        overview:
          'Algorand Standard Assets (ASAs) are native tokens built into the blockchain protocol. This makes them more efficient and secure than smart contract tokens on other blockchains.',
        keyPoints: [
          {
            title: 'ASA vs Smart Contract Tokens',
            explanation:
              'ASAs are first-class citizens on Algorand, handled by the protocol itself. This provides better security, lower costs, and atomic transfers without smart contracts.',
            example: 'USDC on Algorand is an ASA that transfers for 0.001 ALGO (~$0.0003), while USDC on Ethereum costs $10+ in gas fees.',
          },
          {
            title: 'Token Configuration',
            explanation:
              'ASAs have built-in features like freeze/unfreeze, clawback, and management controls. These can be removed to make tokens fully decentralized.',
            example:
              'A stablecoin might keep freeze authority for regulatory compliance, while a DAO token removes all special permissions.',
          },
        ],
        practicalApplication:
          'Understanding ASAs is crucial for DeFi because all tokens (including stablecoins, governance tokens, and LP tokens) are ASAs. Knowing their mechanics helps you evaluate token projects and participate safely.',
        quiz: [
          {
            question: 'What makes ASAs more efficient than ERC-20 tokens?',
            options: [
              "They're built into the protocol",
              'They use less bandwidth',
              "They're newer technology",
              'They have better marketing',
            ],
            correct: 0,
          },
        ],
      },
    },
    {
      id: 5,
      title: 'Liquidity Pools & AMM Trading',
      difficulty: 'Advanced',
      reward: 60,
      completed: false,
      locked: false,
      description:
        'Deep dive into Automated Market Maker mechanics, liquidity provision strategies, and advanced trading concepts like arbitrage and MEV on Algorand DEXs.',
      duration: '35 min',
      topics: ['AMM Math', 'Liquidity Mining', 'Arbitrage', 'Slippage Protection', 'MEV Strategies'],
      content: {
        overview:
          'Advanced AMM concepts are essential for sophisticated DeFi participation. Understanding price impact, arbitrage opportunities, and liquidity incentives can significantly improve your returns.',
        keyPoints: [
          {
            title: 'Constant Product Formula',
            explanation:
              'The x * y = k formula ensures liquidity but creates price impact. Larger trades move prices more, creating arbitrage opportunities.',
            example:
              'In a 1000 ALGO / 1000 USDC pool, buying 100 ALGO increases the price by ~5%, while buying 10 ALGO only increases it by ~0.5%.',
          },
          {
            title: 'Arbitrage Opportunities',
            explanation:
              'Price differences between DEXs create profit opportunities. Fast traders can buy low on one exchange and sell high on another.',
            example:
              'If ALGO trades at $0.95 on TinymanAMM and $1.00 on AlgoFi, arbitrageurs can profit $0.05 per ALGO until prices converge.',
          },
          {
            title: 'Liquidity Mining',
            explanation:
              'Protocols incentivize liquidity provision with additional token rewards beyond trading fees. This can significantly boost returns.',
            example: 'A ALGO/USDC pool might offer: 0.3% trading fees + 15% APR in governance tokens + 5% APR in ALGO rewards.',
          },
        ],
        practicalApplication:
          'Advanced AMM knowledge allows you to optimize liquidity provision, identify arbitrage opportunities, and understand market dynamics for better trading decisions.',
        quiz: [
          {
            question: 'What happens to price impact as trade size increases?',
            options: ['It decreases', 'It increases exponentially', 'It stays constant', 'It becomes negative'],
            correct: 1,
          },
        ],
      },
    },
    {
      id: 6,
      title: 'Yield Farming Strategies',
      difficulty: 'Advanced',
      reward: 70,
      completed: false,
      locked: false,
      description:
        'Master complex yield farming strategies, understand risks like impermanent loss and smart contract vulnerabilities, and learn portfolio optimization techniques.',
      duration: '40 min',
      topics: ['Yield Optimization', 'Risk Management', 'Smart Contract Risks', 'Portfolio Theory', 'Tax Implications'],
      content: {
        overview:
          'Yield farming combines multiple DeFi protocols to maximize returns. Success requires understanding complex risk-reward tradeoffs and active management strategies.',
        keyPoints: [
          {
            title: 'Compound Strategies',
            explanation:
              'Auto-compounding harvest rewards back into the principal increases returns exponentially over time through compound interest.',
            example: 'A 20% APR strategy compounds to 22.02% APY when rewards are reinvested daily, and 22.14% when compounded hourly.',
          },
          {
            title: 'Risk Assessment',
            explanation:
              'Yield farming involves multiple risks: smart contract bugs, token price volatility, liquidity risks, and regulatory changes.',
            example: 'A 100% APR farm might offer high returns but could lose 50% if the reward token crashes or the protocol gets hacked.',
          },
          {
            title: 'Portfolio Optimization',
            explanation:
              'Diversifying across multiple farms, tokens, and risk levels helps optimize risk-adjusted returns using modern portfolio theory.',
            example:
              'Allocate 40% to stable farms (stablecoin pairs), 40% to medium-risk farms, and 20% to high-risk, high-reward opportunities.',
          },
        ],
        practicalApplication:
          'Advanced yield farming requires constant monitoring, risk assessment, and strategy adjustment. Successful farmers balance returns with sustainability and risk management.',
        quiz: [
          {
            question: 'What is the primary risk of high-APR yield farms?',
            options: ['Low returns', 'Token price collapse', 'Too much profit', 'Regulatory approval'],
            correct: 1,
          },
        ],
      },
    },
    {
      id: 7,
      title: 'Governance & DAOs',
      difficulty: 'Advanced',
      reward: 55,
      completed: false,
      locked: true,
      description:
        'Understand decentralized governance mechanisms, voting systems, and how to participate in Algorand ecosystem governance and DAOs.',
      duration: '25 min',
      topics: ['Governance Tokens', 'Voting Mechanisms', 'Proposal Systems', 'Treasury Management', 'Delegation'],
    },
    {
      id: 8,
      title: 'Cross-Chain Bridges',
      difficulty: 'Advanced',
      reward: 65,
      completed: false,
      locked: true,
      description:
        'Learn about cross-chain interoperability, bridge protocols, and how to safely move assets between Algorand and other blockchains.',
      duration: '30 min',
      topics: ['Bridge Protocols', 'Wrapped Assets', 'Cross-Chain Risks', 'Interoperability', 'Multi-Chain DeFi'],
    },
    {
      id: 9,
      title: 'Options & Derivatives',
      difficulty: 'Advanced',
      reward: 75,
      completed: false,
      locked: true,
      description:
        'Advanced trading instruments: options, futures, and synthetic assets on Algorand. Understand pricing models and hedging strategies.',
      duration: '45 min',
      topics: ['Options Pricing', 'Greeks', 'Synthetic Assets', 'Hedging', 'Derivatives Trading'],
    },
    {
      id: 10,
      title: 'Flash Loans & Arbitrage',
      difficulty: 'Expert',
      reward: 80,
      completed: false,
      locked: true,
      description:
        'Master flash loans, MEV extraction, and advanced arbitrage strategies. Learn to build and execute complex trading bots.',
      duration: '50 min',
      topics: ['Flash Loans', 'MEV', 'Arbitrage Bots', 'Atomic Transactions', 'Advanced Trading'],
    },
    {
      id: 11,
      title: 'Security & Auditing',
      difficulty: 'Expert',
      reward: 85,
      completed: false,
      locked: true,
      description:
        'Learn to identify smart contract vulnerabilities, perform security audits, and protect yourself from common DeFi exploits.',
      duration: '40 min',
      topics: ['Smart Contract Security', 'Common Exploits', 'Audit Techniques', 'Risk Assessment', 'Best Practices'],
    },
    {
      id: 12,
      title: 'Building DeFi Protocols',
      difficulty: 'Expert',
      reward: 100,
      completed: false,
      locked: true,
      description:
        'Capstone project: Design and build your own DeFi protocol on Algorand. From concept to deployment with real smart contracts.',
      duration: '60 min',
      topics: ['Protocol Design', 'Tokenomics', 'Smart Contract Development', 'Frontend Integration', 'Launch Strategy'],
    },
  ]

  const [userProgress, setUserProgress] = useState<UserProgress>({
    completedLessons: 0,
    totalLessons: initialLessons.filter((lesson) => lesson.content).length,
    lweiTokens: 125,
    level: 1,
    streak: 1,
    totalEarned: 0,
  })

  const [lessons, setLessons] = useState<Lesson[]>(initialLessons.filter((lesson) => lesson.content))

  const achievements = [
    { id: 1, title: 'First Steps', description: 'Complete your first lesson', icon: Target, unlocked: userProgress.completedLessons >= 1 },
    { id: 2, title: 'Knowledge Seeker', description: 'Complete 5 lessons', icon: BookOpen, unlocked: userProgress.completedLessons >= 5 },
    {
      id: 3,
      title: 'DeFi Master',
      description: 'Complete all advanced lessons',
      icon: Trophy,
      unlocked: userProgress.completedLessons >= 6,
    },
    { id: 4, title: 'Token Collector', description: 'Earn 100+ Lwei tokens', icon: Coins, unlocked: userProgress.lweiTokens >= 100 },
    { id: 5, title: 'Dedicated Learner', description: 'Maintain 7-day streak', icon: Zap, unlocked: userProgress.streak >= 7 },
    {
      id: 6,
      title: 'Beginner DeFi NFT',
      description: 'You have earned a Beginner NFT for completing 2 lessons.',
      icon: Gift,
      unlocked: userProgress.completedLessons >= 2,
    },
    {
      id: 7,
      title: 'DeFi Explorer NFT',
      description: 'You have earned a DeFi Explorer NFT for completing 4 lessons.',
      icon: Gift,
      unlocked: userProgress.completedLessons >= 4,
    },
    {
      id: 8,
      title: 'Protocol Master NFT',
      description: 'You have earned a Protocol Master NFT for completing 6 lessons.',
      icon: Gift,
      unlocked: userProgress.completedLessons >= 6,
    },
    {
      id: 9,
      title: 'Algorand Grandmaster NFT',
      description: 'You have earned an Algorand Grandmaster NFT for completing 12 lessons.',
      icon: Gift,
      unlocked: userProgress.completedLessons >= 12,
    },
  ]

  useEffect(() => {
    const initContracts = async () => {
      if (activeAddress && signer && !contractsInitialized) {
        console.log('Initializing contract clients...')
        await contractService.initializeClients(signer, activeAddress)
        setContractsInitialized(true)
      }
    }

    initContracts()
  }, [activeAddress, signer, contractsInitialized])

  useEffect(() => {
    if (!showAchievementUnlock && lastShownAchievement) {
      if (lastShownAchievement.id >= 6) {
        setOpenNFTModal(true)
      }
      setLastShownAchievement(null)
    }
  }, [showAchievementUnlock, lastShownAchievement])

  const checkAchievementUnlocks = (oldProgress: UserProgress, newProgress: UserProgress) => {
    achievements.forEach((achievement) => {
      const wasUnlocked = getAchievementStatus(achievement, oldProgress)
      const isNowUnlocked = getAchievementStatus(achievement, newProgress)

      if (!wasUnlocked && isNowUnlocked) {
        setLastShownAchievement(achievement)
        setShowAchievementUnlock(achievement)
      }
    })
  }

  const getAchievementStatus = (achievement: any, progress: UserProgress) => {
    switch (achievement.id) {
      case 1:
        return progress.completedLessons >= 1
      case 2:
        return progress.completedLessons >= 5
      case 3:
        return progress.completedLessons >= 6
      case 4:
        return progress.lweiTokens >= 100
      case 5:
        return progress.streak >= 7
      case 6: // Beginner NFT
        return progress.completedLessons >= 2
      case 7: // DeFi Explorer NFT
        return progress.completedLessons >= 4
      case 8: // Protocol Master NFT
        return progress.completedLessons >= 6
      case 9: // Algorand Grandmaster NFT
        return progress.completedLessons >= 12
      default:
        return false
    }
  }

  // New function to handle the NFT Demo
  const handleNftDemo = () => {
    const nextTier = achievements.find((a) => a.id >= 6 && !getAchievementStatus(a, userProgress))

    if (nextTier) {
      const oldProgress = { ...userProgress }
      const newProgress = { ...userProgress, completedLessons: nextTier.id === 6 ? 2 : nextTier.id === 7 ? 4 : nextTier.id === 8 ? 6 : 12 }
      checkAchievementUnlocks(oldProgress, newProgress)
    }
  }

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
      type === 'success' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'
    } transform transition-transform duration-300 translate-x-full`
    toast.textContent = message
    document.body.appendChild(toast)

    setTimeout(() => toast.classList.remove('translate-x-full'), 100)
    setTimeout(() => {
      toast.classList.add('translate-x-full')
      setTimeout(() => document.body.removeChild(toast), 300)
    }, 3000)
  }

  const toggleWalletModal = () => {
    setOpenWalletModal(!openWalletModal)
  }

  const toggleDemoModal = () => {
    setOpenDemoModal(!openDemoModal)
  }

  const toggleAppCallsModal = () => {
    setAppCallsDemoModal(!appCallsDemoModal)
  }

  const startLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setOpenLessonModal(true)
  }

  const completeLesson = async () => {
    if (selectedLesson) {
      setIsCompletingLesson(true)
      try {
        console.log(`Completing lesson ${selectedLesson.id}...`)

        await new Promise((resolve) => setTimeout(resolve, 1500))

        const rewardAmount = await contractService.completeLesson(selectedLesson.id)
        console.log(`Lesson completed! Reward: ${rewardAmount} Lwei`)

        const oldProgress = { ...userProgress }
        const newCompletedCount = selectedLesson.completed ? oldProgress.completedLessons : oldProgress.completedLessons + 1
        const newTokens = oldProgress.lweiTokens + rewardAmount

        setLessons((prevLessons) =>
          prevLessons.map((lesson) => {
            if (lesson.id === selectedLesson.id) {
              return { ...lesson, completed: true }
            }
            if (lesson.id === selectedLesson.id + 1 && lesson.locked) {
              return { ...lesson, locked: false }
            }
            return lesson
          }),
        )

        const newProgress = {
          ...oldProgress,
          lweiTokens: newTokens,
          totalEarned: oldProgress.totalEarned + rewardAmount,
          completedLessons: newCompletedCount,
        }
        setUserProgress(newProgress)

        checkAchievementUnlocks(oldProgress, newProgress)

        setLastCompletedLesson(selectedLesson)
        setShowSuccess(true)
        setOpenLessonModal(false)

        setTimeout(() => setShowSuccess(false), 3000)
      } catch (error) {
        console.error('Error completing lesson:', error)
        showToast('Error completing lesson. Please try again.', 'error')
      } finally {
        setIsCompletingLesson(false)
      }
    }
  }

  const LessonModal = () =>
    openLessonModal &&
    selectedLesson && (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
        <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 sm:p-8 max-w-4xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border border-white/20">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">{selectedLesson.title}</h3>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-gray-400">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    selectedLesson.difficulty === 'Beginner'
                      ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                      : selectedLesson.difficulty === 'Intermediate'
                        ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30'
                        : selectedLesson.difficulty === 'Advanced'
                          ? 'bg-red-500/20 text-red-300 border border-red-400/30'
                          : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                  }`}
                >
                  {selectedLesson.difficulty}
                </span>
                <span>{selectedLesson.duration}</span>
                <span className="flex items-center text-purple-400">
                  <Coins className="w-4 h-4 mr-1" />
                  {selectedLesson.reward} Lwei
                </span>
              </div>
            </div>
          </div>

          <div className="mb-4 sm:mb-6">
            <p className="text-gray-300 mb-4 sm:mb-6 text-base sm:text-lg leading-relaxed">{selectedLesson.description}</p>

            <div className="mb-4 sm:mb-6">
              <h4 className="text-white font-semibold mb-3">Topics Covered:</h4>
              <div className="flex flex-wrap gap-2">
                {selectedLesson.topics.map((topic, index) => (
                  <span
                    key={index}
                    className="bg-purple-500/20 text-purple-300 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm border border-purple-400/30"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {selectedLesson.content && (
              <div className="space-y-4 sm:space-y-6">
                <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                  <h4 className="text-white font-semibold mb-3 text-lg sm:text-xl">Overview</h4>
                  <p className="text-gray-300 leading-relaxed text-sm sm:text-base">{selectedLesson.content.overview}</p>
                </div>

                <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                  <h4 className="text-white font-semibold mb-4 text-lg sm:text-xl">Key Concepts</h4>
                  <div className="space-y-4">
                    {selectedLesson.content.keyPoints.map((point: any, index: number) => (
                      <div key={index} className="border-l-2 border-purple-400 pl-3 sm:pl-4">
                        <h5 className="text-purple-300 font-semibold mb-2 text-sm sm:text-base">{point.title}</h5>
                        <p className="text-gray-300 mb-2 leading-relaxed text-sm sm:text-base">{point.explanation}</p>
                        <div className="bg-gray-800/50 p-2 sm:p-3 rounded-lg">
                          <p className="text-cyan-300 text-xs sm:text-sm">
                            <span className="font-semibold">Example: </span>
                            {point.example}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                  <h4 className="text-white font-semibold mb-3 text-lg sm:text-xl">Practical Application</h4>
                  <p className="text-gray-300 leading-relaxed text-sm sm:text-base">{selectedLesson.content.practicalApplication}</p>
                </div>

                {selectedLesson.content.quiz && (
                  <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                    <h4 className="text-white font-semibold mb-4 text-lg sm:text-xl">Knowledge Check</h4>
                    {selectedLesson.content.quiz.map((q: any, index: number) => (
                      <div key={index} className="mb-4">
                        <p className="text-gray-300 mb-3 font-medium text-sm sm:text-base">{q.question}</p>
                        <div className="space-y-2">
                          {q.options.map((option: string, optIndex: number) => (
                            <div
                              key={optIndex}
                              className={`p-2 sm:p-3 rounded-lg border cursor-pointer transition-colors text-sm sm:text-base ${
                                optIndex === q.correct
                                  ? 'bg-green-500/20 border-green-400/50 text-green-300'
                                  : 'bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50'
                              }`}
                            >
                              {option}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              onClick={completeLesson}
              disabled={isCompletingLesson}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg shadow-purple-500/25 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {isCompletingLesson ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{selectedLesson.completed ? 'Review Lesson (+Bonus)' : 'Complete Lesson'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <button
              onClick={() => setOpenLessonModal(false)}
              disabled={isCompletingLesson}
              className="px-6 py-3 border border-white/20 text-gray-300 hover:text-white rounded-xl transition-colors hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )

  const LearningCard = ({ lesson }: { lesson: Lesson }) => (
    <div
      className={`bg-black/20 backdrop-blur-sm rounded-xl p-6 border border-white/10 transition-all duration-300 group ${
        lesson.locked
          ? 'opacity-50 cursor-not-allowed'
          : 'hover:border-purple-400/50 cursor-pointer hover:bg-black/30 hover:shadow-lg hover:shadow-purple-500/10 hover:scale-[1.02]'
      }`}
      onClick={() => !lesson.locked && startLesson(lesson)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">{lesson.title}</h3>
          <p className="text-gray-400 text-sm mb-3 leading-relaxed">{lesson.description}</p>
          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                lesson.difficulty === 'Beginner'
                  ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                  : lesson.difficulty === 'Intermediate'
                    ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/30'
                    : lesson.difficulty === 'Advanced'
                      ? 'bg-red-500/20 text-red-300 border border-red-400/30'
                      : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
              }`}
            >
              {lesson.difficulty}
            </span>
            <span className="text-xs text-gray-500 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              {lesson.duration}
            </span>
          </div>
        </div>
        <div className="ml-4">
          {lesson.locked ? (
            <div className="w-12 h-12 bg-gray-500/20 rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6 text-gray-500" />
            </div>
          ) : lesson.completed ? (
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center animate-pulse">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
          ) : (
            <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
              <Play className="w-6 h-6 text-purple-400 group-hover:text-purple-300" />
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex items-center text-purple-400">
          <Coins className="w-4 h-4 mr-1" />
          <span className="text-sm font-medium">{lesson.reward} Lwei</span>
        </div>
        {!lesson.locked && (
          <span
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
              lesson.completed
                ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border border-green-400/30'
                : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-400/30 group-hover:from-purple-500/30 group-hover:to-pink-500/30'
            }`}
          >
            {lesson.completed ? '✔ Completed' : 'Start Learning'}
          </span>
        )}
      </div>
    </div>
  )

  const StatsCard = ({
    icon: Icon,
    label,
    value,
    color = 'text-white',
    subValue = '',
  }: {
    icon: any
    label: string
    value: string | number
    color?: string
    subValue?: string
  }) => (
    <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-gray-400 text-xs sm:text-sm">{label}</p>
          <p className={`text-lg sm:text-2xl font-bold ${color} truncate`}>{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1 truncate">{subValue}</p>}
        </div>
        <Icon className={`w-6 h-6 sm:w-8 sm:h-8 ${color} flex-shrink-0 ml-2`} />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-pink-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-pulse delay-300"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl animate-pulse delay-1000"></div>
      </div>

      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
              <img
                src="/Crypto-Lwei.jpg"
                alt="CryptoLwei Logo"
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-purple-400/50 shadow-lg"
              />
              <div className="min-w-0">
                <h1 className="text-lg sm:text-2xl font-bold text-white truncate">CryptoLwei</h1>
                <p className="text-xs text-purple-300 hidden sm:block">Learn • Earn • Master DeFi</p>
              </div>
              <div className="hidden lg:flex items-center space-x-2">
                <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full font-medium border border-green-400/30">
                  ALGORAND
                </span>
                <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full font-medium border border-blue-400/30">
                  TESTNET
                </span>
                {contractsInitialized && (
                  <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full font-medium border border-purple-400/30">
                    {contractService.isReady() ? 'LIVE CONTRACTS' : 'MOCK DATA'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
              {activeAddress && (
                <div className="flex items-center space-x-1 sm:space-x-2 bg-black/30 px-2 sm:px-4 py-1 sm:py-2 rounded-lg border border-purple-400/30 backdrop-blur-sm">
                  <Coins className="w-3 h-3 sm:w-4 sm:h-4 text-purple-400" />
                  <span className="text-white font-medium text-sm sm:text-base">{userProgress.lweiTokens}</span>
                  <span className="text-purple-400 text-xs sm:text-sm hidden sm:inline">Lwei</span>
                </div>
              )}
              <button
                onClick={toggleWalletModal}
                className={`px-3 sm:px-6 py-1 sm:py-2 rounded-lg font-medium transition-colors flex items-center space-x-1 sm:space-x-2 text-sm sm:text-base ${
                  activeAddress
                    ? 'bg-green-500/20 text-green-300 border border-green-400/30'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg shadow-purple-500/25'
                }`}
              >
                <Wallet className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">{activeAddress ? 'Connected' : 'Connect Wallet'}</span>
                <span className="sm:hidden">{activeAddress ? '✔' : 'Connect'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="text-center mb-8 sm:mb-12 relative z-10">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Master DeFi on <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Algorand</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Learn decentralized finance through interactive lessons, earn Lwei tokens, and become an Algorand DeFi expert
          </p>
          {!activeAddress && (
            <button
              onClick={toggleWalletModal}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl transition-all duration-300 text-base sm:text-lg flex items-center space-x-2 mx-auto shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transform hover:scale-105"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
        </div>

        {activeAddress && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <StatsCard
              icon={TrendingUp}
              label="Learning Progress"
              value={`${Math.round((userProgress.completedLessons / userProgress.totalLessons) * 100)}%`}
              color="text-green-400"
              subValue={`${userProgress.completedLessons}/${userProgress.totalLessons} lessons`}
            />
            <StatsCard
              icon={Coins}
              label="Lwei Balance"
              value={userProgress.lweiTokens}
              color="text-purple-400"
              subValue={`${userProgress.totalEarned} total earned`}
            />
            <StatsCard icon={Award} label="Current Level" value={userProgress.level} color="text-yellow-400" subValue="Beginner Learner" />
            <StatsCard
              icon={Zap}
              label="Learning Streak"
              value={`${userProgress.streak} days`}
              color="text-cyan-400"
              subValue="Keep it up!"
            />
          </div>
        )}

        {activeAddress && (
          <div className="mb-6 sm:mb-8 bg-black/20 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-base sm:text-lg font-semibold text-white">Overall Progress</h3>
              <span className="text-xs sm:text-sm text-gray-400">
                {Math.round((userProgress.completedLessons / userProgress.totalLessons) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 sm:h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${(userProgress.completedLessons / userProgress.totalLessons) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs sm:text-sm text-gray-400 mt-2">
              <span>Beginner</span>
              <span className="hidden sm:inline">Intermediate</span>
              <span>Advanced</span>
            </div>
          </div>
        )}

        {activeAddress ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="lg:col-span-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
                <h3 className="text-xl sm:text-2xl font-bold text-white">Learning Path</h3>
                <div className="text-xs sm:text-sm text-gray-400">
                  Progress: {userProgress.completedLessons}/{userProgress.totalLessons}
                  {contractsInitialized && <span className="ml-2 text-green-400"> • {contractService.getContractStatus()}</span>}
                </div>
              </div>

              <div className="space-y-4">
                {lessons.map((lesson) => (
                  <LearningCard key={lesson.id} lesson={lesson} />
                ))}
              </div>

              <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-black/30 backdrop-blur-sm rounded-xl border border-white/10">
                <h4 className="text-base sm:text-lg font-semibold text-white mb-4">Developer Demo Functions</h4>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={toggleDemoModal}
                    className="px-3 sm:px-4 py-2 bg-purple-500/20 text-purple-300 border border-purple-400/30 rounded-lg hover:bg-purple-500/30 transition-colors text-xs sm:text-sm"
                  >
                    Transactions Demo
                  </button>
                  <button
                    onClick={toggleAppCallsModal}
                    className="px-3 sm:px-4 py-2 bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-lg hover:bg-blue-500/30 transition-colors text-xs sm:text-sm"
                  >
                    Smart Contract Demo
                  </button>
                  <button
                    onClick={handleNftDemo}
                    className="px-3 sm:px-4 py-2 bg-pink-500/20 text-pink-300 border border-pink-400/30 rounded-lg hover:bg-pink-500/30 transition-colors text-xs sm:text-sm"
                  >
                    NFT Achievement Demo
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                <h4 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-yellow-400" />
                  Achievements
                </h4>
                <div className="space-y-3">
                  {achievements.map((achievement) => {
                    const IconComponent = achievement.icon
                    const isUnlocked = getAchievementStatus(achievement, userProgress)
                    return (
                      <div
                        key={achievement.id}
                        className={`flex items-center p-3 rounded-lg transition-all duration-300 ${
                          isUnlocked
                            ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-400/40 shadow-lg'
                            : 'bg-gray-500/10 border border-gray-600/30'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                            isUnlocked ? 'bg-green-500/30' : 'bg-gray-500/30'
                          }`}
                        >
                          <IconComponent className={`w-5 h-5 ${isUnlocked ? 'text-green-400' : 'text-gray-500'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium text-sm ${isUnlocked ? 'text-white' : 'text-gray-400'}`}>
                            {achievement.title}
                            {isUnlocked && <span className="ml-2 text-green-400">✔</span>}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{achievement.description}</p>
                        </div>
                        {isUnlocked && (
                          <div className="ml-2 flex-shrink-0">
                            <Gift className="w-5 h-5 text-yellow-400 animate-pulse" />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                <h4 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-cyan-400" />
                  Leaderboard
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-2 rounded bg-yellow-500/10 border border-yellow-400/30">
                    <span className="text-white font-medium text-sm">🥇 AlgoDev247</span>
                    <span className="text-yellow-400 font-medium text-sm">892 Lwei</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded bg-gray-500/10 border border-gray-600/30">
                    <span className="text-white font-medium text-sm">🥈 DeFiMaster</span>
                    <span className="text-gray-300 text-sm">751 Lwei</span>
                  </div>
                  <div className="flex justify-between items-center p-2 rounded bg-purple-500/10 border border-purple-400/30">
                    <span className="text-white font-medium text-sm">🥉 You</span>
                    <span className="text-purple-400 font-medium text-sm">{userProgress.lweiTokens} Lwei</span>
                  </div>
                </div>
              </div>

              <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-white/10">
                <h4 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <Gift className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-purple-400" />
                  Earn These Exclusive NFTs
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col items-center">
                    <img src="/Beginner_NFT.png" alt="Beginner Tier NFT" className="w-full h-auto max-w-[150px] rounded-lg mb-2" />
                    <span className="text-xs text-gray-400 text-center">Beginner Tier</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <img src="/Intermediate_NFT.png" alt="Intermediate Tier NFT" className="w-full h-auto max-w-[150px] rounded-lg mb-2" />
                    <span className="text-xs text-gray-400 text-center">Intermediate Tier</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <img src="/Advanced_NFT.png" alt="Advanced Tier NFT" className="w-full h-auto max-w-[150px] rounded-lg mb-2" />
                    <span className="text-xs text-gray-400 text-center">Advanced Tier</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <img src="/Expert_NFT.png" alt="Expert Tier NFT" className="w-full h-auto max-w-[150px] rounded-lg mb-2" />
                    <span className="text-xs text-gray-400 text-center">Expert Tier</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 sm:py-16 relative z-10 px-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-purple-400/30">
              <Wallet className="w-10 h-10 sm:w-12 sm:h-12 text-purple-400" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">Connect Your Wallet to Start Learning</h3>
            <p className="text-gray-400 mb-6 sm:mb-8 max-w-md mx-auto text-sm sm:text-base">
              Connect your Algorand wallet to access interactive DeFi lessons and start earning Lwei tokens
            </p>
          </div>
        )}
      </div>

      <ConnectWallet openModal={openWalletModal} closeModal={toggleWalletModal} />
      <Transact openModal={openDemoModal} setModalState={setOpenDemoModal} />
      <AppCalls openModal={appCallsDemoModal} setAppCallsModalState={setAppCallsDemoModal} />
      <NFTMint openModal={openNFTModal} setModalState={setOpenNFTModal} userProgress={userProgress} />

      <LessonModal />

      {showSuccess && lastCompletedLesson && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 pointer-events-none">
          <div className="bg-gradient-to-r from-green-500/90 to-emerald-500/90 backdrop-blur-md rounded-2xl p-6 sm:p-8 max-w-sm sm:max-w-md w-full border border-green-400/30 shadow-2xl pointer-events-auto">
            <div className="text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Lesson Completed!</h3>
              <p className="text-green-100 mb-4 text-sm sm:text-base">{lastCompletedLesson.title}</p>
              <div className="flex items-center justify-center space-x-2 bg-white/20 rounded-lg py-2 sm:py-3 px-3 sm:px-4">
                <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300" />
                <span className="text-lg sm:text-xl font-bold text-white">+{lastCompletedLesson.reward} Lwei</span>
              </div>
              <p className="text-xs sm:text-sm text-green-100 mt-3">Status: {contractService.getContractStatus()}</p>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETELY STATIC Achievement Modal - NO ANIMATIONS */}
      {showAchievementUnlock && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gradient-to-r from-yellow-500/90 to-orange-500/90 backdrop-blur-md rounded-2xl p-6 sm:p-8 max-w-sm sm:max-w-md w-full border border-yellow-400/30 shadow-2xl pointer-events-auto">
            <div className="text-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Achievement Unlocked!</h3>
              <div className="flex items-center justify-center space-x-2 mb-3">
                <showAchievementUnlock.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                <p className="text-lg sm:text-xl font-semibold text-white">{showAchievementUnlock.title}</p>
              </div>
              <p className="text-yellow-100 text-sm sm:text-base mb-4">{showAchievementUnlock.description}</p>

              {/* Static stars - completely static */}
              <div className="flex items-center justify-center space-x-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 fill-current" />
                ))}
              </div>

              {/* Manual dismiss button */}
              <button
                onClick={() => setShowAchievementUnlock(null)}
                className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-xl transition-colors font-medium"
              >
                Continue Learning
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home

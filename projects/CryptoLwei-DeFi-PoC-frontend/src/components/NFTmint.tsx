import { AlgorandClient } from '@algorandfoundation/algokit-utils'
import { useWallet } from '@txnlab/use-wallet-react'
import { sha512_256 } from 'js-sha512'
import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { getAlgodConfigFromViteEnvironment } from '../utils/network/getAlgoClientConfigs'

interface NFTMintInterface {
  openModal: boolean
  setModalState: (value: boolean) => void
  userProgress: {
    completedLessons: number
    lweiTokens: number
  }
}

interface TierInfo {
  tier: number
  name: string
  description: string
  unitName: string
  requiredLessons: number
  metadataUrl: string
  color: string
}

const NFTMint = ({ openModal, setModalState, userProgress }: NFTMintInterface) => {
  const [loading, setLoading] = useState<boolean>(false)
  const [selectedTier, setSelectedTier] = useState<TierInfo | null>(null)
  const [mintedAssetId, setMintedAssetId] = useState<number | null>(null)

  const algodConfig = getAlgodConfigFromViteEnvironment()
  const algorand = AlgorandClient.fromConfig({ algodConfig })

  const { enqueueSnackbar } = useSnackbar()
  const { transactionSigner, activeAddress } = useWallet()

  // Define achievement tiers with embedded Pinata metadata URLs
  const achievementTiers: TierInfo[] = [
    {
      tier: 1,
      name: 'Algorand Foundation',
      description: 'Completed fundamental lessons on Algorand blockchain and smart contracts',
      unitName: 'LWBEG',
      requiredLessons: 2,
      metadataUrl: 'https://gateway.pinata.cloud/ipfs/bafkreihozjblk4xru2hlnmee3gjrwfzejzhhhswgi7q7bytsi7kbmkrxfa',
      color: 'from-green-500 to-emerald-500',
    },
    {
      tier: 2,
      name: 'DeFi Explorer',
      description: 'Mastered DeFi fundamentals and Algorand Standard Assets',
      unitName: 'LWINT',
      requiredLessons: 4,
      metadataUrl: 'https://gateway.pinata.cloud/ipfs/bafkreieulw5weozmhqemjusy7fihq42vkqfg3nd4hngw6obgwbbaqr7obu',
      color: 'from-yellow-500 to-orange-500',
    },
    {
      tier: 3,
      name: 'Protocol Master',
      description: 'Advanced DeFi strategist with deep knowledge of AMM trading and yield optimization',
      unitName: 'LWADV',
      requiredLessons: 6,
      metadataUrl: 'https://gateway.pinata.cloud/ipfs/bafkreiaeujho2xixwfvipkzstevbbtuyedsi2zojkjxd25csntm5qjh5rm',
      color: 'from-red-500 to-pink-500',
    },
    {
      tier: 4,
      name: 'Algorand Grandmaster',
      description: 'Elite Algorand DeFi expert with comprehensive mastery of all modules',
      unitName: 'LWEXP',
      requiredLessons: 12,
      metadataUrl: 'https://gateway.pinata.cloud/ipfs/bafkreiegyzpd2mfonmxwgqp7yktra64f77uklnvhwfubcqhopafgsfp2dq',
      color: 'from-purple-500 to-indigo-500',
    },
  ]

  // Get available tiers based on user progress
  const getAvailableTiers = () => {
    return achievementTiers.filter((tier) => userProgress.completedLessons >= tier.requiredLessons)
  }

  const handleMintNFT = async () => {
    if (!selectedTier || !transactionSigner || !activeAddress) {
      enqueueSnackbar('Please select a tier and connect your wallet', { variant: 'warning' })
      return
    }

    setLoading(true)

    try {
      enqueueSnackbar('Minting your achievement NFT...', { variant: 'info' })

      // Calculate metadata hash
      const metadataHash = new Uint8Array(Buffer.from(sha512_256.digest(selectedTier.metadataUrl)))

      // Create the NFT
      const createNFTResult = await algorand.send.assetCreate({
        sender: activeAddress,
        signer: transactionSigner,
        total: 1,
        decimals: 0,
        assetName: `CryptoLwei ${selectedTier.name}`,
        unitName: selectedTier.unitName,
        url: selectedTier.metadataUrl,
        metadataHash: metadataHash,
        defaultFrozen: false,
      })

      const assetId = Number(createNFTResult.confirmation.assetIndex)
      setMintedAssetId(assetId)

      // MODIFIED: Consolidated the snackbar messages into a single, comprehensive one
      enqueueSnackbar(`Achievement NFT minted successfully! Asset ID: ${assetId}. View on PeraExplorer.`, {
        variant: 'success',
        autoHideDuration: 10000, // Increased duration to give the user time to click the link
        action: (key) => (
          <a
            href={`https://testnet.explorer.perawallet.app/asset/${assetId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline text-white"
            onClick={() => {
              enqueueSnackbar('Opening Pera Explorer...', { variant: 'info' })
            }}
          >
            View NFT
          </a>
        ),
      })

      // MODIFIED: Remove the 5-second delay to avoid closing the modal while the user is interacting with the snackbar
      setModalState(false)
    } catch (error) {
      console.error('NFT minting error:', error)
      enqueueSnackbar('Failed to mint NFT. Please try again.', { variant: 'error' })
    }

    setLoading(false)
  }

  const availableTiers = getAvailableTiers()

  return (
    <dialog id="nft_mint_modal" className={`modal ${openModal ? 'modal-open' : ''}`}>
      <div className="modal-box bg-gradient-to-br from-purple-900 via-black to-pink-900 border border-purple-400/30 text-white max-w-2xl">
        <h3 className="font-bold text-2xl mb-6 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Mint Your Achievement NFT
        </h3>

        <div className="mb-6">
          <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 border border-white/10 mb-4">
            <h4 className="text-lg font-semibold text-white mb-2">Your Progress</h4>
            <p className="text-gray-300">
              Completed Lessons: <span className="text-purple-400 font-bold">{userProgress.completedLessons}</span>
            </p>
            <p className="text-gray-300">
              Lwei Tokens: <span className="text-purple-400 font-bold">{userProgress.lweiTokens}</span>
            </p>
          </div>
        </div>

        {availableTiers.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 mb-4">Complete more lessons to unlock achievement NFTs!</p>
            <div className="text-sm text-gray-500">
              <p>• 2 lessons = Beginner NFT</p>
              <p>• 4 lessons = Intermediate NFT</p>
              <p>• 6 lessons = Advanced NFT</p>
              <p>• 12 lessons = Expert NFT</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white mb-4">Select Achievement Tier to Mint:</h4>

            {availableTiers.map((tier) => (
              <div
                key={tier.tier}
                className={`cursor-pointer transition-all duration-300 rounded-xl p-4 border-2 ${
                  selectedTier?.tier === tier.tier
                    ? 'border-purple-400 bg-purple-500/20'
                    : 'border-white/20 bg-black/20 hover:border-purple-400/50 hover:bg-black/30'
                }`}
                onClick={() => setSelectedTier(tier)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 bg-gradient-to-r ${tier.color} rounded-lg flex items-center justify-center`}>
                        <span className="text-white font-bold text-sm">{tier.tier}</span>
                      </div>
                      <h5 className="text-xl font-bold text-white">{tier.name}</h5>
                      <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full font-medium border border-purple-400/30">
                        {tier.unitName}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm mb-2">{tier.description}</p>
                    <p className="text-purple-400 text-xs">Required: {tier.requiredLessons} lessons completed</p>
                  </div>
                  <div className="ml-4">
                    {selectedTier?.tier === tier.tier && (
                      <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {mintedAssetId && (
          <div className="mt-6 p-4 bg-green-500/20 rounded-xl border border-green-400/30 text-green-300">
            <p className="text-sm font-semibold mb-2">NFT Minted Successfully!</p>
            <p className="text-xs">
              View your NFT on PeraExplorer:
              <a
                href={`https://testnet.explorer.perawallet.app/asset/${mintedAssetId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 font-bold underline hover:text-green-200 transition-colors"
              >
                Asset ID: {mintedAssetId}
              </a>
            </p>
          </div>
        )}

        <div className="modal-action mt-8">
          <button className="btn bg-gray-600 hover:bg-gray-700 text-white border-0" onClick={() => setModalState(false)}>
            Close
          </button>

          {availableTiers.length > 0 && (
            <button
              className={`btn ${
                selectedTier && !loading
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0'
                  : 'btn-disabled'
              }`}
              onClick={handleMintNFT}
              disabled={!selectedTier || loading}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Minting NFT...
                </>
              ) : (
                'Mint Achievement NFT'
              )}
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}

export default NFTMint

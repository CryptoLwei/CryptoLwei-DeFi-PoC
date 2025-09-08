// src/services/contractService.ts
import * as algokit from '@algorandfoundation/algokit-utils'
import { LearningProgressClient } from '../contracts/LearningProgress'
import { LweiTokenClient } from '../contracts/LweiToken'
import { getAlgodConfigFromViteEnvironment } from '../utils/network/getAlgoClientConfigs'

// TestNet App IDs from our deployed contracts
const LEARNING_PROGRESS_APP_ID = 745478252
const LWEI_TOKEN_APP_ID = 745478015

export class ContractService {
  private algodClient: any
  private learningProgressClient: LearningProgressClient | null = null
  private lweiTokenClient: LweiTokenClient | null = null

  constructor() {
    try {
      const algodConfig = getAlgodConfigFromViteEnvironment()
      this.algodClient = algokit.getAlgoClient(algodConfig)
      console.log('AlgoClient initialized successfully')
    } catch (error) {
      console.error('Failed to initialize AlgoClient:', error)
    }
  }

  async initializeClients(signer: any, userAddress: string) {
    try {
      console.log('Attempting to initialize contract clients...')
      console.log('User address:', userAddress)
      console.log('Learning Progress App ID:', LEARNING_PROGRESS_APP_ID)
      console.log('Lwei Token App ID:', LWEI_TOKEN_APP_ID)

      // Initialize Learning Progress contract client
      this.learningProgressClient = new LearningProgressClient(
        {
          resolveBy: 'id',
          id: LEARNING_PROGRESS_APP_ID,
          sender: { signer, addr: userAddress },
        },
        this.algodClient,
      )

      // Initialize Lwei Token contract client
      this.lweiTokenClient = new LweiTokenClient(
        {
          resolveBy: 'id',
          id: LWEI_TOKEN_APP_ID,
          sender: { signer, addr: userAddress },
        },
        this.algodClient,
      )

      console.log('Contract clients initialized successfully')

      // Test connection by calling a simple method
      await this.testConnection()

      return true
    } catch (error) {
      console.error('Failed to initialize contract clients:', error)
      console.log('Falling back to mock data for PoC demonstration')
      return false
    }
  }

  async testConnection() {
    try {
      if (this.learningProgressClient && this.lweiTokenClient) {
        // Test both contracts
        console.log('Testing contract connections...')

        // Test Learning Progress contract
        const globalStats = await this.learningProgressClient.getGlobalStats()
        console.log('Learning Progress contract connected. Global stats:', globalStats)

        // Test Lwei Token contract
        const reward = await this.lweiTokenClient.getRewardAmount({ lessonId: BigInt(1) })
        console.log('Lwei Token contract connected. Lesson 1 reward:', reward)

        return true
      }
    } catch (error) {
      console.error('Contract connection test failed:', error)
      return false
    }
  }

  async completeLesson(lessonId: number): Promise<number> {
    console.log(`Attempting to complete lesson ${lessonId}...`)

    try {
      if (this.learningProgressClient) {
        console.log('Calling smart contract to complete lesson...')

        // Call the real smart contract
        const result = await this.learningProgressClient.completeLesson({
          lessonId: BigInt(lessonId),
        })

        const rewardAmount = Number(result.return_value)
        console.log(`Smart contract returned reward: ${rewardAmount} Lwei`)

        return rewardAmount
      } else {
        throw new Error('Learning Progress contract not initialized')
      }
    } catch (error) {
      console.error('Smart contract call failed:', error)
      console.log('Using fallback mock data for PoC demonstration')

      // Fallback to mock data so the PoC still works
      const mockReward = lessonId <= 2 ? 25 : lessonId <= 4 ? 40 : 75
      console.log(`Fallback reward: ${mockReward} Lwei`)
      return mockReward
    }
  }

  async getStudentStats(studentAddress: string): Promise<{ completedLessons: number; totalEarned: number; level: number }> {
    try {
      if (this.learningProgressClient) {
        console.log('Fetching student stats from smart contract...')

        const result = await this.learningProgressClient.getStudentStats({
          studentAddress: studentAddress,
        })

        return {
          completedLessons: Number(result.return_value[0]),
          totalEarned: Number(result.return_value[1]),
          level: Number(result.return_value[2]),
        }
      } else {
        throw new Error('Learning Progress contract not initialized')
      }
    } catch (error) {
      console.error('Failed to fetch student stats:', error)
      console.log('Using mock data for PoC demonstration')

      // Return mock data as fallback
      return {
        completedLessons: 0,
        totalEarned: 0,
        level: 1,
      }
    }
  }

  async getLessonReward(lessonId: number): Promise<number> {
    try {
      if (this.lweiTokenClient) {
        console.log(`Getting reward for lesson ${lessonId} from smart contract...`)

        const result = await this.lweiTokenClient.getRewardAmount({
          lessonId: BigInt(lessonId),
        })

        const reward = Number(result.return_value)
        console.log(`Smart contract reward for lesson ${lessonId}: ${reward} Lwei`)
        return reward
      } else {
        throw new Error('Lwei Token contract not initialized')
      }
    } catch (error) {
      console.error('Failed to get lesson reward:', error)

      // Fallback to mock data
      const mockReward = lessonId <= 2 ? 25 : lessonId <= 4 ? 40 : 75
      console.log(`Fallback reward: ${mockReward} Lwei`)
      return mockReward
    }
  }

  async registerStudent(): Promise<boolean> {
    try {
      if (this.learningProgressClient) {
        console.log('Registering student on smart contract...')

        const result = await this.learningProgressClient.registerStudent()
        console.log('Student registration result:', result.return_value)

        return Boolean(result.return_value)
      } else {
        throw new Error('Learning Progress contract not initialized')
      }
    } catch (error) {
      console.error('Failed to register student:', error)
      return false
    }
  }

  isReady(): boolean {
    return this.learningProgressClient !== null && this.lweiTokenClient !== null
  }

  getContractStatus(): string {
    if (this.isReady()) {
      return 'Connected to TestNet contracts'
    } else if (this.algodClient) {
      return 'Using mock data (contracts not connected)'
    } else {
      return 'AlgoClient not initialized'
    }
  }
}

export const contractService = new ContractService()

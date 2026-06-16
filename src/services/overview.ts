import Taro from '@tarojs/taro'

export interface Overview {
  service: string
  environment: string
  message: string
  timestamp: string
}

interface ApiEnvelope<T> {
  data?: T
  error?: {
    code: string
    message: string
  }
}

const API_BASE_URL = 'http://localhost:8080'

export async function getOverview(): Promise<Overview> {
  const response = await Taro.request<ApiEnvelope<Overview>>({
    url: `${API_BASE_URL}/api/v1/overview`,
    method: 'GET'
  })

  if (response.statusCode < 200 || response.statusCode >= 300 || !response.data.data) {
    throw new Error(response.data.error?.message || 'Failed to load overview')
  }

  return response.data.data
}

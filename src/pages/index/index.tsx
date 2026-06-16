import { useEffect, useState } from 'react'
import Button from '@nutui/nutui-react-taro/dist/es/packages/button'
import Cell from '@nutui/nutui-react-taro/dist/es/packages/cell'
import Tag from '@nutui/nutui-react-taro/dist/es/packages/tag'
import { Text, View } from '@tarojs/components'

import { StatusPill } from '../../components/StatusPill'
import { getOverview, type Overview } from '../../services/overview'

import './index.scss'

export default function Index() {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadOverview() {
    setLoading(true)
    setError('')

    try {
      const data = await getOverview()
      setOverview(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown request error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadOverview()
  }, [])

  return (
    <View className='home min-h-screen'>
      <View className='home__hero'>
        <Tag type='success'>Taro + React + NutUI</Tag>
        <Text className='home__title tracking-tight'>Spring Slumber</Text>
        <Text className='home__subtitle text-white'>
          A calm mini program shell wired for the Go backend template.
        </Text>
      </View>

      <View className='home__panel shadow-meadow'>
        <StatusPill label='Backend' value={overview?.service || 'spring-slumber-server'} />
        <StatusPill label='Environment' value={overview?.environment || 'development'} />

        <Cell
          title='API status'
          description={error || overview?.message || 'Loading backend overview...'}
        />

        <Button block type='primary' loading={loading} onClick={loadOverview}>
          Refresh Overview
        </Button>
      </View>
    </View>
  )
}

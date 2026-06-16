import { Text, View } from '@tarojs/components'

import './StatusPill.scss'

interface StatusPillProps {
  label: string
  value: string
}

export function StatusPill({ label, value }: StatusPillProps) {
  return (
    <View className='status-pill'>
      <Text className='status-pill__label'>{label}</Text>
      <Text className='status-pill__value'>{value}</Text>
    </View>
  )
}

import { PropsWithChildren } from 'react'
import ConfigProvider from '@nutui/nutui-react-taro/dist/es/packages/configprovider'

import './app.scss'

export default function App({ children }: PropsWithChildren) {
  return (
    <ConfigProvider
      theme={{
        nutuiBrandColor: '#7A8F58',
        nutuiBrandColorStart: '#7A8F58',
        nutuiBrandColorEnd: '#B7A27B'
      }}
    >
      {children}
    </ConfigProvider>
  )
}

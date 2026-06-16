import path from 'node:path'
import { defineConfig, type UserConfigExport } from '@tarojs/cli'
import { UnifiedViteWeappTailwindcssPlugin } from 'weapp-tailwindcss/vite'

import devConfig from './dev'
import prodConfig from './prod'

type ConfigMerge = (...configs: Array<object | null | undefined>) => object

export default defineConfig<'vite'>(async (merge: ConfigMerge) => {
  const baseConfig: UserConfigExport<'vite'> = {
    projectName: 'spring-slumber-miniprogram',
    date: '2026-04-28',
    designWidth: 375,
    deviceRatio: {
      375: 2,
      640: 2.34 / 2,
      750: 1,
      828: 1.81 / 2
    },
    sourceRoot: 'src',
    outputRoot: `dist/${process.env.TARO_ENV || 'weapp'}`,
    framework: 'react',
    compiler: 'vite',
    plugins: ['@tarojs/plugin-framework-react', '@tarojs/plugin-platform-weapp'],
    modifyViteConfig(viteConfig: {
      plugins?: unknown[]
      resolve?: {
        alias?: Record<string, string> | Array<{ find: string; replacement: string }>
      }
    }) {
      const taroReactPath = path
        .resolve(__dirname, '..', 'node_modules', '@tarojs', 'react', 'dist', 'react.esm.js')
        .replace(/\\/g, '/')

      viteConfig.resolve ||= {}

      if (Array.isArray(viteConfig.resolve.alias)) {
        viteConfig.resolve.alias.unshift({
          find: '@tarojs/react',
          replacement: taroReactPath
        })
        return
      }

      viteConfig.resolve.alias = {
        ...viteConfig.resolve.alias,
        '@tarojs/react': taroReactPath
      }

      viteConfig.plugins ||= []
      viteConfig.plugins.push(
        UnifiedViteWeappTailwindcssPlugin({
          rem2rpx: true
        })
      )
    },
    mini: {
      postcss: {
        tailwindcss: {
          enable: true,
          config: {
            config: path.resolve(__dirname, '..', 'tailwind.config.ts')
          }
        },
        autoprefixer: {
          enable: true,
          config: {}
        },
        './config/postcss-weapp-tailwindcss.cjs': {
          enable: true,
          config: {}
        },
        pxtransform: {
          enable: true,
          config: {}
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: 'module',
            generateScopedName: '[name]__[local]___[hash:base64:5]'
          }
        }
      }
    }
  }

  if (process.env.NODE_ENV === 'production') {
    return merge({}, baseConfig, prodConfig) as UserConfigExport<'vite'>
  }

  return merge({}, baseConfig, devConfig) as UserConfigExport<'vite'>
})

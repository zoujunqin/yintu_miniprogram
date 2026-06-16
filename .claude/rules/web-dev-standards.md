---
paths:
  - "apps/spring-slumber-web/**"
---

## 1. 项目基本信息
- 项目名称：有声表情包后台管理
- 技术栈：TypeScript + Next.js 16.2 + React 19.2 + Vite + Ant Design 6.3 + Zustand 5 + TanStack React Query 5  + SCSS + Tailwind CSS 4
- 包管理：npm
- 沟通语言：中文

## 2. 目录结构
```
src/
├── app/
│   ├── layout.tsx              # 根布局（字体、主题初始化脚本、HTML 结构）
│   ├── page.tsx                # 入口页（重定向到 [locale]）
│   ├── globals.css             # Tailwind 入口 + CSS 自定义属性 + 全局样式
│   ├── [locale]/
│   │   ├── layout.tsx          # 语言感知布局（AntdRegistry、AppProviders）
│   │   └── page.tsx            # 语言感知页面
│   └── api/                    # App Router API 路由
│       └── overview/route.ts
├── components/
│   ├── providers/              # React Context 提供者
│   ├── dashboard/              # 总览面板相关组件
│   └── app-shell.tsx           # 应用壳（侧栏 + 头部 + 内容区）
├── hooks/                      # 自定义 React Hooks
├── i18n/                       # 国际化配置与翻译字典
├── store/                      # Zustand 状态管理
└── types/                      # TypeScript 类型定义
```

## 3. 目录读写权限
- 允许修改：app/、components/、api/、hooks/、store/、types/、utils/
- 禁止修改：项目根配置文件（除非明确指令）
- 禁止删除：现有常量、类型、工具函数
- static/public：仅允许新增，不允许修改/删除原有资源

## 4. TypeScript 强制规范
- 所有文件必须使用 .ts / .tsx 后缀，禁止使用 .js / .jsx
- 必须为所有变量、函数、入参、返回值定义类型
- 禁止使用 any、unknown 类型（除非特殊场景）
- 接口/类型统一使用 type 定义，统一存放 types/ 目录
- 禁止隐式 any、隐式返回值
- 服务端/客户端组件严格区分，添加 'use client' 标识
- 类型必须可复用、可扩展
- 所有的函数必须添加功能说明

## 5. React 19.2 开发规范
- 仅使用函数式组件 + Hooks，禁止类组件
- 组件使用大驼峰 PascalCase
- 页面/文件使用短横线 kebab-case
- Props 必须定义接口，必填/可选明确
- 禁止过度嵌套，组件单一职责
- 客户端组件必须顶部声明 'use client'
- 服务端组件禁止使用 Hooks
- 组件顶部必须添加组件说明
- 尽量是用文档流实现布局，少用定位

## 6. Next.js 16.2 规范
- 统一使用 App Router 结构
- 页面组件统一放在 app/ 目录
- 服务端获取数据优先使用服务端组件
- 客户端交互使用 useEffect / React Query
- 路由跳转使用 next/navigation
- 图片优化使用 next/image
- 禁止手动操作 document/window

## 7. Ant Design 6.3 规范
- UI 组件优先使用 Ant Design 6.3
- 表单使用 Form + Form.Item
- 表格使用 Table + 分页 + 筛选 + 排序
- 弹窗使用 Modal，禁止自定义原生弹窗
- 主题配置统一在 config 中管理
- 组件尺寸统一：middle
- 禁止覆盖原生样式，必须使用 className / 主题变量

## 8. Zustand 状态管理规范
- 全局状态统一使用 Zustand 5
- 按模块拆分 store
- 禁止在组件内直接定义全局状态
- 状态必须包含：名称、类型、初始值、更新方法
- 禁止异步逻辑直接写在 store 中

## 9. TanStack React Query 5 规范
- 数据请求统一使用 useQuery
- 数据提交/更新使用 useMutation
- 统一处理：loading、error、success
- 开启 staleTime、cache 配置
- 禁止原生 fetch/axios 直接写在组件内
- 所有接口必须封装在 api/ 目录

## 10. 样式规范（Tailwind CSS + SCSS）
- 优先使用 Tailwind CSS 4 实现样式
- 复杂样式使用 SCSS 单独管理
- 禁止内联样式 style={{}}
- 类名使用 kebab-case
- 响应式使用 Tailwind 内置断点
- 全局样式统一存放 styles/ 目录
- 禁止使用 !important 强制覆盖

## 11. API / 接口规范
- 所有接口统一封装在 src/api/ 目录
- 统一响应格式：{ code: number, message: string, data: T }
- 统一错误处理、提示、状态码判断
- 分页参数统一：page、pageSize
- 增删改查接口命名规范：list、get、create、update、delete
- 必须做参数校验

## 12. 业务核心规范（后台管理）
- 表情包管理：列表、上传、编辑、下架、删除、预览
- 音频管理：GIF 与音频绑定、播放校验、时长限制
- 用户管理：列表、状态、权限、搜索
- 订单/会员管理：状态同步、日志记录
- 数据统计：图表、导出、筛选
- 所有操作必须添加二次确认
- 所有列表必须支持：搜索、筛选、分页、排序
- 上传文件必须做格式、大小校验

## 13. 代码风格统一规范
- 缩进：2 空格
- 引号：单引号
- 语句末尾必须加分号
- 行长度不超过 120 字符
- 文件编码：UTF-8
- 换行符：LF
- 禁止多余空行、无用代码、未使用变量
- 禁止 console.log 提交到代码库
- 函数必须添加注释说明用途
- import引入的模块按分类排序

## 14. 命名规范
- 组件：大驼峰 UserList
- 页面：kebab-case emoji-manage
- 函数：小驼峰 getUserList
- 常量：全大写 USER_STATUS
- 接口/类型：前缀 I IUserInfo
- 样式类名：kebab-case card-item

## 15. 禁止行为（绝对不能做）
- 禁止修改 ESLint、Prettier、TS 配置
- 禁止删除现有业务逻辑
- 禁止擅自新增第三方大型库
- 禁止硬编码域名、路径、状态值
- 禁止使用 any 类型
- 禁止在服务端组件使用客户端 API
- 禁止直接操作 DOM
- 禁止未校验直接提交表单
- 禁止接口无 loading、无错误处理

## 16. 开发命令
- 安装依赖：pnpm install
- 启动开发：pnpm dev
- 构建生产：pnpm build
- 代码校验：pnpm lint
- 代码格式化：pnpm format

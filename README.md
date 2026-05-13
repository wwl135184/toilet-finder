---
ai-generated: true
ai-tool: "kiro"
ai-date: "2026-05-13 11:17:54"
---

# 急急找厕所 🚽

一款基于 uni-app 开发的公共厕所查找小程序，帮助用户快速定位附近的公共厕所，支持地图展示、关键词搜索和导航功能。

## 功能特性

- **地图模式** - 在地图上直观展示附近公共厕所的位置，支持标记点击查看详情
- **搜索功能** - 支持按地址搜索（如"五四广场"），自动地理编码后搜索附近厕所
- **自动定位** - 进入应用自动获取当前位置，展示 2000 米范围内的公共厕所
- **详情页面** - 查看厕所地址、开放时间、联系电话等信息
- **一键导航** - 调用系统地图导航到目标厕所
- **搜索历史** - 自动保存最近 10 条搜索记录，支持快速搜索
- **标签筛选** - 支持 24 小时、无障碍、第三卫生间等标签展示

## 技术栈

| 技术 | 说明 |
|------|------|
| [uni-app](https://uniapp.dcloud.net.cn/) | 跨平台应用框架 |
| Vue 3 | 前端框架 |
| Vite | 构建工具 |
| TypeScript | 类型支持 |
| 腾讯地图 API | 地图服务与 POI 搜索 |

## 支持平台

- 微信小程序（主要适配）
- H5
- 支付宝小程序
- 百度小程序
- 其他 uni-app 支持的平台

## 项目结构

```
src/
├── pages/
│   ├── index/index.vue      # 首页（地图 + 附近厕所列表）
│   ├── search/search.vue    # 搜索页（关键词/地址搜索）
│   └── detail/detail.vue    # 详情页（厕所信息 + 导航）
├── utils/
│   └── tencent-map.js       # 腾讯地图 API 封装
├── static/                  # 静态资源
├── pages.json               # 页面路由配置
├── manifest.json            # 应用配置
└── App.vue                  # 根组件
```

## 快速开始

### 环境要求

- Node.js >= 16
- pnpm（推荐）或 npm

### 安装依赖

```bash
pnpm install
```

### 配置腾讯地图 Key

1. 前往 [腾讯地图开放平台](https://lbs.qq.com/dev/console/application/mine) 注册并创建应用
2. 创建 Key 时勾选 **「Web 服务 API」**
3. 打开 `src/utils/tencent-map.js`，替换 `TENCENT_MAP_KEY` 为你的 Key

```javascript
const TENCENT_MAP_KEY = '你的 KEY'
```

> 详细配置说明请参考 [API_KEY_CONFIG.md](./API_KEY_CONFIG.md)

### 开发运行

```bash
# H5
pnpm dev:h5

# 微信小程序
pnpm dev:mp-weixin
```

微信小程序需要使用 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) 打开 `dist/dev/mp-weixin` 目录。

### 构建发布

```bash
# H5
pnpm build:h5

# 微信小程序
pnpm build:mp-weixin
```

## API 说明

项目使用以下腾讯地图 API：

| API | 用途 |
|-----|------|
| `place/v1/search` | 搜索周边公共厕所 |
| `place/v1/suggestion` | 地址解析（地理编码） |
| `place/v1/detail` | 获取厕所详情 |

## 注意事项

- 微信小程序需要用户授权定位权限才能正常使用
- 腾讯地图基础版每日 10 万次免费调用额度
- 定位失败时会使用默认位置（青岛市）

## License

MIT

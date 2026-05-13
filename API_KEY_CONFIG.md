# 腾讯地图 API Key 配置说明

## 问题现象
- 错误码 `113` - "此功能未被授权"
- 搜索失败，提示 API 权限错误

## 解决步骤

### 1. 登录腾讯地图开放平台
访问：https://lbs.qq.com/dev/console/application/mine

### 2. 创建/编辑应用
1. 进入「我的应用」
2. 点击「创建应用」或编辑现有应用
3. 应用名称：随意填写（如：厕所 finder）

### 3. 配置 Key
**重要！** 选择正确的服务类型：

- ✅ 勾选 **「Web 服务 API」**
- 白名单设置：选择 **「全平台」** 或留空（开发阶段）
- 如果设置白名单，微信小程序需要添加：`_WXAPP`

### 4. 复制 Key
创建成功后，复制你的 Key（32 位字符串）

### 5. 替换项目中的 Key
打开文件：`src/utils/tencent-map.js`

找到这一行：
```javascript
const TENCENT_MAP_KEY = 'GJPBZ-B2764-K2KUT-F7W7T-6WBP6-GAFAV'
```

替换为你的 Key：
```javascript
const TENCENT_MAP_KEY = '你的 KEY'
```

### 6. 重新编译
保存后项目会自动重新编译，然后在微信开发者工具中刷新

---

## 常见问题

### Q: 还是报错 113
A: 检查以下几点：
1. Key 是否启用了「Web 服务 API」
2. 白名单是否限制了请求来源
3. Key 是否已过期或被禁用

### Q: 配额用完了怎么办
A: 
- 基础版：每日 10 万次免费调用
- 查看配额：https://lbs.qq.com/dev/console/quota
- 不够用可以申请企业认证提升配额

### Q: 在哪里查看调用情况
A: 
- 控制台 → 应用管理 → 查看调用量统计
- 可以看到每日调用次数、失败次数等

---

## 已配置的 API

本项目使用以下腾讯地图 API：

| API | 用途 | 文档 |
|-----|------|------|
| place/v1/search | 搜索周边厕所 | https://lbs.qq.com/dev/console/documentation/place-search |
| place/v1/detail | 获取厕所详情 | https://lbs.qq.com/dev/console/documentation/place-detail |

---

## 测试是否成功

1. 打开小程序
2. 进入搜索页
3. 如果能看到厕所列表，说明配置成功 ✅
4. 如果还是报错，检查控制台错误信息

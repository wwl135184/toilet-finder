<template>
  <view class="container">
    <!-- 搜索头部 - 固定 -->
    <view class="header-fixed">
      <view class="search-header">
        <view class="search-bar">
          <text class="search-icon">🔍</text>
          <input 
            class="search-input"
            v-model="keyword"
            placeholder="搜索厕所名称或地址"
            placeholder-class="placeholder"
            @confirm="search"
          />
          <view class="clear-btn" v-if="keyword" @click.stop="clearSearch">
            <text>✕</text>
          </view>
        </view>
        <view class="search-action" @click="search">
          <text class="search-text">搜索</text>
        </view>
      </view>

      <!-- 筛选条件 - 固定 -->
      <!-- <view class="filters-wrapper">
        <scroll-view 
          class="filters" 
          scroll-x 
          show-scrollbar="false"
        >
          <view class="filter-wrapper">
            <view 
              class="filter-item"
              :class="{ active: filterType === 'all' }"
              @click="selectFilter('all')"
            >
              全部
            </view>
            <view 
              class="filter-item"
              :class="{ active: filterType === '24h' }"
              @click="selectFilter('24h')"
            >
              24 小时
            </view>
            <view 
              class="filter-item"
              :class="{ active: filterType === 'accessible' }"
              @click="selectFilter('accessible')"
            >
              无障碍
            </view>
            <view 
              class="filter-item"
              :class="{ active: filterType === 'third' }"
              @click="selectFilter('third')"
            >
              第三卫生间
            </view>
          </view>
        </scroll-view>
      </view> -->
    </view>

    <!-- 位置信息提示 -->
    <view class="location-info" v-if="locationName">
      <text class="location-icon">📍</text>
      <text class="location-text">{{ locationName }}</text>
      <text class="location-count">{{ toilets.length }} 个</text>
    </view>

    <!-- 结果统计 - 固定 -->
    <view class="result-summary" v-if="!loading && toilets.length > 0">
      <text class="summary-text">找到 {{ filteredToilets.length }} 个厕所</text>
    </view>

    <!-- 搜索结果列表 - 滚动区域 -->
    <scroll-view 
      scroll-y 
      class="result-list"
      enhanced
      show-scrollbar="false"
    >
      <view class="list-content">
        <view 
          v-for="(toilet, index) in filteredToilets" 
          :key="toilet.id + '_' + index"
          class="toilet-item"
          hover-class="item-hover"
          :hover-stay-time="150"
          @click="goToDetail(toilet)"
        >
          <view class="toilet-main">
            <view class="toilet-header">
              <text class="toilet-name">{{ toilet.name }}</text>
              <view class="distance-badge">{{ formatDistance(toilet.distance) }}</view>
            </view>
            <text class="toilet-address">📍 {{ toilet.address }}</text>
            <view class="toilet-tags" v-if="toilet.tags && toilet.tags.length > 0">
              <text 
                v-for="tag in toilet.tags" 
                :key="tag"
                class="tag"
                :class="getTagClass(tag)"
              >{{ tag }}</text>
            </view>
          </view>
          <view class="toilet-action">
            <text class="arrow">›</text>
          </view>
        </view>

        <!-- 空状态 -->
        <view v-if="!loading && filteredToilets.length === 0" class="empty">
          <text class="empty-icon">🔍</text>
          <text class="empty-title">
            {{ keyword ? '未找到相关厕所' : '搜索附近的厕所' }}
          </text>
          <text class="empty-hint" v-if="keyword">
            试试其他关键词或移除筛选条件
          </text>
        </view>

        <!-- 加载状态 -->
        <view v-if="loading" class="loading">
          <view class="loading-spinner"></view>
          <text class="loading-text">搜索中...</text>
        </view>

        <!-- 底部垫高 -->
        <view class="bottom-safe"></view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { geocodeAddress, searchNearby, searchByText } from '@/utils/tencent-map.js'

export default {
  data() {
    return {
      keyword: '',
      filterType: 'all',
      latitude: "",
      longitude: "",
      toilets: [],
      loading: false,
      // 当前位置信息
      locationName: '当前位置',
      // 搜索历史
      searchHistory: []
    }
  },
  computed: {
    filteredToilets() {
      let result = this.toilets

      if (this.filterType === '24h') {
        result = result.filter(t => t.tags && t.tags.includes('24 小时'))
      } else if (this.filterType === 'accessible') {
        result = result.filter(t => t.tags && t.tags.includes('无障碍'))
      } else if (this.filterType === 'third') {
        result = result.filter(t => t.tags && t.tags.includes('第三卫生间'))
      }

      return result
    }
  },
  onLoad() {
    this.loadSearchHistory()
    this.getLocation()
  },
  methods: {
    // 获取当前位置
    getLocation() {
      uni.showLoading({ title: '定位中...', mask: true })
      
      uni.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.latitude = res.latitude
          this.longitude = res.longitude
          this.locationName = '当前位置'
          this.searchNearby()
        },
        fail: () => {
          // 定位失败使用默认位置（青岛）
          this.latitude = 36.0671
          this.longitude = 120.3826
          this.locationName = '青岛市'
          this.searchNearby()
          uni.showToast({
            title: '定位失败，使用默认位置',
            icon: 'none'
          })
        },
        complete: () => {
          uni.hideLoading()
        }
      })
    },

    // 搜索附近厕所
    async searchNearby() {
      this.loading = true
      
      try {
        const result = await searchNearby({
          latitude: this.latitude,
          longitude: this.longitude,
          keyword: '公共厕所',
          radius: 2000,
          page_size: 30,
        })
        
        this.toilets = result.toilets || []
      } catch (error) {
        console.error('加载失败', error)
        let msg = '加载失败'
        if (error.statusCode === 113 || (error.data && error.data.status === 113)) {
          msg = 'API 权限错误'
        }
        uni.showToast({
          title: msg,
          icon: 'none',
          duration: 3000
        })
        this.toilets = []
      } finally {
        this.loading = false
      }
    },

    // 搜索（支持地址和关键词）
    async search() {
      if (!this.keyword.trim()) {
        // 清空关键词，回到当前位置
        this.locationName = '当前位置'
        await this.searchNearby()
        return
      }

      this.loading = true
      
      try {
        // 先尝试将输入作为地址解析
        try {
          const geoResult = await geocodeAddress(this.keyword)
          
          // 地址解析成功，搜索该位置附近
          this.latitude = geoResult.latitude
          this.longitude = geoResult.longitude
          this.locationName = geoResult.formattedAddress || geoResult.address || this.keyword
          
          await this.searchNearby()
          
          // 保存搜索历史
          this.saveSearchHistory(this.keyword)
          
        } catch (geoError) {
          // 地址解析失败，按关键词搜索
          console.log('地址解析失败，使用关键词搜索')
          
          const results = await searchByText({
            keyword: this.keyword,
            latitude: this.latitude,
            longitude: this.longitude,
            radius: 5000, // 扩大搜索范围
            page_size: 20,
          })
          
          this.toilets = results || []
          this.locationName = `"${this.keyword}" 附近`
          
          // 保存搜索历史
          this.saveSearchHistory(this.keyword)
        }
      } catch (error) {
        console.error('搜索失败', error)
        let msg = '搜索失败'
        if (error.statusCode === 113 || (error.data && error.data.status === 113)) {
          msg = 'API 权限错误，请检查 Key 配置'
        }
        uni.showToast({
          title: msg,
          icon: 'none',
          duration: 3000
        })
      } finally {
        this.loading = false
      }
    },

    // 清除搜索
    clearSearch() {
      this.keyword = ''
      this.locationName = '当前位置'
      this.searchNearby()
    },

    // 保存搜索历史
    saveSearchHistory(keyword) {
      // 移除重复的
      this.searchHistory = this.searchHistory.filter(k => k !== keyword)
      // 添加到开头
      this.searchHistory.unshift(keyword)
      // 只保留最近 10 条
      if (this.searchHistory.length > 10) {
        this.searchHistory = this.searchHistory.slice(0, 10)
      }
      // 保存到本地
      uni.setStorageSync('searchHistory', this.searchHistory)
    },

    // 加载搜索历史
    loadSearchHistory() {
      this.searchHistory = uni.getStorageSync('searchHistory') || []
    },

    // 选择历史搜索词
    selectHistory(keyword) {
      this.keyword = keyword
      this.search()
    },

    // 清除搜索历史
    clearHistory() {
      uni.showModal({
        title: '确认清除',
        content: '确定要清除搜索历史吗？',
        success: (res) => {
          if (res.confirm) {
            this.searchHistory = []
            uni.removeStorageSync('searchHistory')
          }
        }
      })
    },

    selectFilter(type) {
      this.filterType = type
    },

    goToDetail(toilet) {
      uni.navigateTo({
        url: `/pages/detail/detail?id=${encodeURIComponent(JSON.stringify(toilet))}`
      })
    },

    getTagClass(tag) {
      const tagMap = {
        '24 小时': 'tag-24h',
        '无障碍': 'tag-accessible',
        '第三卫生间': 'tag-third'
      }
      return tagMap[tag] || ''
    },

    formatDistance(distance) {
      if (!distance || distance === 0) {
        return '<100m'
      }
      if (distance >= 1000) {
        return (distance / 1000).toFixed(1) + 'km'
      }
      return Math.round(distance) + 'm'
    }
  }
}
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f6f8;
  overflow: hidden;
}

/* 头部固定区域 */
.header-fixed {
  flex-shrink: 0;
  background: #ffffff;
}

.search-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 40rpx;
  padding: 0 24rpx;
  height: 72rpx;
}

.search-icon {
  font-size: 32rpx;
  margin-right: 12rpx;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  background: transparent;
}

.placeholder {
  color: #999;
}

.clear-btn {
  width: 44rpx;
  height: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e0e0e0;
  border-radius: 50%;
  margin-left: 12rpx;
  flex-shrink: 0;
}

.clear-btn text {
  font-size: 22rpx;
  color: #666;
}

.search-action {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  padding: 0 28rpx;
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  border-radius: 36rpx;
  flex-shrink: 0;
}

.search-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffffff;
}

/* 位置信息提示 */
.location-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx 24rpx;
  background: #e8f4ff;
  margin: 20rpx 24rpx;
  border-radius: 16rpx;
}

.location-icon {
  font-size: 32rpx;
}

.location-text {
  flex: 1;
  font-size: 26rpx;
  color: #007AFF;
  font-weight: 500;
}

.location-count {
  font-size: 24rpx;
  color: #999;
}

/* 筛选条件 */
.filters-wrapper {
  padding: 16rpx 24rpx;
  border-top: 1rpx solid #f0f0f0;
}

.filters {
  white-space: nowrap;
}

.filter-wrapper {
  display: flex;
  gap: 12rpx;
}

.filter-item {
  padding: 12rpx 24rpx;
  background: #f8f9fa;
  border-radius: 32rpx;
  font-size: 26rpx;
  color: #666;
  font-weight: 500;
}

.filter-item.active {
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  color: #ffffff;
}

/* 结果统计 */
.result-summary {
  flex-shrink: 0;
  padding: 16rpx 24rpx;
  background: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  border-bottom: 1rpx solid #f0f0f0;
}

.summary-text {
  font-size: 24rpx;
  color: #999;
}

/* 列表区域 */
.result-list {
  flex: 1;
  overflow: hidden;
}

.list-content {
  padding: 20rpx 24rpx;
}

.toilet-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.item-hover {
  background: #f8f9fa;
}

.toilet-main {
  flex: 1;
  min-width: 0;
}

.toilet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.toilet-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 16rpx;
}

.distance-badge {
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 600;
  padding: 6rpx 16rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.toilet-address {
  font-size: 26rpx;
  color: #666;
  display: block;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toilet-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
}

.tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-weight: 500;
}

.tag-24h {
  background: linear-gradient(135deg, #FF9500 0%, #FF6B00 100%);
  color: #ffffff;
}

.tag-accessible {
  background: linear-gradient(135deg, #34C759 0%, #248A3D 100%);
  color: #ffffff;
}

.tag-third {
  background: linear-gradient(135deg, #5856D6 0%, #3D3BA8 100%);
  color: #ffffff;
}

.toilet-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56rpx;
  height: 56rpx;
  background: #f8f9fa;
  border-radius: 50%;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.arrow {
  font-size: 32rpx;
  color: #999;
}

/* 空状态 */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 40rpx;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
  opacity: 0.5;
}

.empty-title {
  font-size: 28rpx;
  color: #666;
  font-weight: 500;
  margin-bottom: 10rpx;
}

.empty-hint {
  font-size: 24rpx;
  color: #999;
}

/* 加载状态 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
}

.loading-spinner {
  width: 44rpx;
  height: 44rpx;
  border: 3rpx solid #f0f0f0;
  border-top-color: #007AFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16rpx;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 26rpx;
  color: #999;
}

/* 底部垫高 */
.bottom-safe {
  height: 40rpx;
}
</style>

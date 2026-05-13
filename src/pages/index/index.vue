<template>
  <view class="container">
    <!-- 地图容器 -->
    <map
      id="map"
      class="map"
      :latitude="latitude"
      :longitude="longitude"
      :scale="15"
      :markers="markers"
      :show-location="true"
      @markertap="onMarkerTap"
      @regionchange="onRegionChange"
    ></map>

    <!-- 顶部搜索栏 -->
    <view class="search-bar" @click="goToSearch">
      <view class="search-input-wrapper">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索厕所或地址</text>
      </view>
    </view>

    <!-- 底部厕所列表 -->
    <view class="toilet-list-panel">
      <view class="panel-header">
        <view class="header-left">
          <text class="panel-title">附近厕所</text>
          <text class="distance-info">{{ toilets.length }} 个</text>
        </view>
        <view class="header-right">
          <text class="refresh-btn" @click="relocate">🔄</text>
        </view>
      </view>
      
      <scroll-view 
        scroll-y 
        class="toilet-list"
        enhanced
        show-scrollbar
      >
        <view 
          v-for="(toilet, index) in toilets" 
          :key="toilet.id"
          class="toilet-item"
          hover-class="item-hover"
          :hover-stay-time="150"
          @click="goToDetail(toilet)"
        >
          <view class="toilet-main">
            <view class="toilet-header">
              <text class="toilet-name">{{ toilet.name }}</text>
              <view class="distance-badge">{{ toilet.distance }}m</view>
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

        <!-- 加载状态 -->
        <view v-if="loading" class="loading">
          <view class="loading-spinner"></view>
          <text class="loading-text">加载中...</text>
        </view>

        <!-- 空状态 -->
        <view v-if="!loading && toilets.length === 0" class="empty">
          <text class="empty-icon">🚽</text>
          <text class="empty-text">附近暂无厕所</text>
          <text class="empty-hint">试试移动地图或重新定位</text>
        </view>
      </scroll-view>
    </view>

    <!-- 定位按钮 -->
    <view class="locate-btn" @click="relocate">
      <text class="locate-icon">📍</text>
    </view>
  </view>
</template>

<script>
import { searchNearby } from '@/utils/tencent-map.js'

export default {
  data() {
    return {
      latitude: "",
      longitude: "",
      markers: [],
      toilets: [],
      loading: false
    }
  },
  onLoad() {
    this.getLocation()
  },
  methods: {
    getLocation() {
      uni.showLoading({ title: '定位中...', mask: true })
      
      uni.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.latitude = res.latitude
          this.longitude = res.longitude
          this.searchNearbyToilets()
        },
        fail: (err) => {
          console.error('定位失败', err)
          // uni.showToast({
          //   title: '定位失败',
          //   icon: 'none'
          // })
          this.searchNearbyToilets()
        },
        complete: () => {
          uni.hideLoading()
        }
      })
    },

    relocate() {
      uni.showLoading({ title: '刷新中...', mask: true })
      this.getLocation()
    },

    async searchNearbyToilets() {
      this.loading = true
      
      try {
        const result = await searchNearby({
          latitude: this.latitude,
          longitude: this.longitude,
          keyword: '公共厕所',
          radius: 2000,
          page_size: 30
        })
        
        this.toilets = result.toilets.map((toilet, index) => ({
          ...toilet,
          _id: `${toilet.id}_${index}`
        }))
        
        this.markers = this.toilets.map((toilet, index) => ({
          id: index,
          latitude: toilet.latitude,
          longitude: toilet.longitude,
          title: toilet.name,
          callout: {
            content: toilet.name,
            display: 'ALWAYS',
            padding: 10,
            borderRadius: 5,
            bgColor: '#FFFFFF',
            fontSize: 12
          },
          label: {
            content: `${toilet.distance}m`,
            color: '#007AFF',
            fontSize: 11,
            x: 0,
            y: -30
          }
        }))
      } catch (error) {
        console.error('搜索失败', error)
        uni.showToast({
          title: '搜索失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },

    onMarkerTap(e) {
      const markerId = e.detail.markerId
      const toilet = this.toilets[markerId]
      if (toilet) {
        this.goToDetail(toilet)
      }
    },

    onRegionChange(e) {
      if (e.type === 'end' && e.cause === 'drag') {
        uni.showToast({
          title: '地图移动中',
          icon: 'none',
          duration: 1500
        })
      }
    },

    goToDetail(toilet) {
      uni.navigateTo({
        url: `/pages/detail/detail?id=${encodeURIComponent(JSON.stringify(toilet))}`
      })
    },

    goToSearch() {
      uni.switchTab({
        url: '/pages/search/search'
      })
    },

    getTagClass(tag) {
      const tagMap = {
        '24 小时': 'tag-24h',
        '无障碍': 'tag-accessible',
        '第三卫生间': 'tag-third'
      }
      return tagMap[tag] || ''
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
}

.map {
  flex: 1;
  width: 100%;
}

/* 顶部搜索栏 */
.search-bar {
  position: absolute;
  top: 20rpx;
  left: 30rpx;
  right: 30rpx;
  z-index: 10;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  background: #ffffff;
  border-radius: 50rpx;
  padding: 24rpx 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.search-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.search-placeholder {
  font-size: 28rpx;
  color: #999;
}

/* 底部列表面板 */
.toilet-list-panel {
  background: #ffffff;
  border-radius: 32rpx 32rpx 0 0;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  max-height: 55vh;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.panel-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}

.distance-info {
  font-size: 26rpx;
  color: #999;
}

.header-right {
  display: flex;
  align-items: center;
}

.refresh-btn {
  font-size: 36rpx;
  padding: 12rpx;
}

.toilet-list {
  flex: 1;
  overflow-y: auto;
}

/* 列表项 */
.toilet-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.toilet-item:last-child {
  border-bottom: none;
}

.item-hover {
  background: #f8f9fa;
  border-radius: 16rpx;
}

.toilet-main {
  flex: 1;
}

.toilet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.toilet-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  flex: 1;
}

.distance-badge {
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  margin-left: 16rpx;
}

.toilet-address {
  font-size: 26rpx;
  color: #666;
  display: block;
  margin-bottom: 16rpx;
  line-height: 1.5;
}

.toilet-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tag {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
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
  width: 60rpx;
  height: 60rpx;
  background: #f8f9fa;
  border-radius: 50%;
  margin-left: 20rpx;
}

.arrow {
  font-size: 36rpx;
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
  width: 48rpx;
  height: 48rpx;
  border: 4rpx solid #f0f0f0;
  border-top-color: #007AFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20rpx;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 28rpx;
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
  font-size: 120rpx;
  margin-bottom: 24rpx;
  opacity: 0.6;
}

.empty-text {
  font-size: 30rpx;
  color: #666;
  font-weight: 500;
  margin-bottom: 12rpx;
}

.empty-hint {
  font-size: 26rpx;
  color: #999;
}

/* 定位按钮 */
.locate-btn {
  position: absolute;
  right: 30rpx;
  bottom: 58vh;
  width: 88rpx;
  height: 88rpx;
  background: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 24rpx rgba(0, 0, 0, 0.12);
  z-index: 9;
}

.locate-icon {
  font-size: 44rpx;
}
</style>

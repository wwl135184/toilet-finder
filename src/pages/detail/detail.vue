<template>
  <view class="container">
    <!-- 顶部地图区域 -->
    <view class="header-section">
      <map
        class="mini-map"
        :latitude="toilet.latitude"
        :longitude="toilet.longitude"
        :scale="16"
        :markers="markers"
        :show-location="false"
      ></map>
      <view class="distance-overlay">
        <view class="distance-content">
          <text class="distance-value">{{ toilet.distance }}</text>
          <text class="distance-unit">米</text>
        </view>
      </view>
    </view>

    <!-- 主要内容 -->
    <scroll-view class="content-section" scroll-y enhanced>
      <!-- 名称卡片 -->
      <view class="name-card">
        <text class="toilet-name">{{ toilet.name }}</text>
        <view class="tags-row" v-if="toilet.tags && toilet.tags.length > 0">
          <text 
            v-for="tag in toilet.tags" 
            :key="tag"
            class="tag"
            :class="getTagClass(tag)"
          >{{ tag }}</text>
        </view>
      </view>

      <!-- 信息列表 -->
      <view class="info-list">
        <view class="info-item">
          <view class="info-icon-wrapper">
            <text class="info-icon">📍</text>
          </view>
          <view class="info-content">
            <text class="info-label">地址</text>
            <text class="info-value">{{ toilet.address || '暂无' }}</text>
          </view>
        </view>
        
        <view class="info-item" v-if="toilet.openTime">
          <view class="info-icon-wrapper">
            <text class="info-icon">🕐</text>
          </view>
          <view class="info-content">
            <text class="info-label">开放时间</text>
            <text class="info-value">{{ toilet.openTime }}</text>
          </view>
        </view>
        
        <view class="info-item" v-if="toilet.tel">
          <view class="info-icon-wrapper">
            <text class="info-icon">📞</text>
          </view>
          <view class="info-content">
            <text class="info-label">联系电话</text>
            <text class="info-value">{{ toilet.tel }}</text>
          </view>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-section">
        <view class="btn btn-primary" @click="navigate" hover-class="btn-hover" :hover-stay-time="150">
          <text class="btn-icon">🧭</text>
          <text class="btn-text">导航到这里</text>
        </view>
        <view 
          class="btn btn-secondary" 
          @click="call"
          :class="{ 'btn-disabled': !toilet.tel }"
          hover-class="btn-hover"
          :hover-stay-time="150"
        >
          <text class="btn-icon">📞</text>
          <text class="btn-text">联系电话</text>
        </view>
      </view>
      
      <!-- 底部安全区 -->
      <view class="safe-area"></view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      toilet: {
        id: '',
        name: '',
        address: '',
        latitude: 0,
        longitude: 0,
        distance: 0,
        rating: 0,
        openTime: '',
        tags: [],
        tel: ''
      },
      markers: []
    }
  },
  onLoad(options) {
    if (options.id) {
      try {
        this.toilet = JSON.parse(decodeURIComponent(options.id))
        // 初始化地图标记
        this.markers = [{
          id: 0,
          latitude: this.toilet.latitude,
          longitude: this.toilet.longitude,
          title: this.toilet.name,
          iconPath: '/static/marker.png',
          width: 36,
          height: 36
        }]
      } catch (e) {
        console.error('解析数据失败', e)
      }
    }
  },
  methods: {
    navigate() {
      uni.openLocation({
        latitude: this.toilet.latitude,
        longitude: this.toilet.longitude,
        name: this.toilet.name,
        address: this.toilet.address,
        scale: 16
      })
    },

    call() {
      if (this.toilet.tel) {
        uni.makePhoneCall({
          phoneNumber: this.toilet.tel
        })
      } else {
        uni.showToast({
          title: '暂无联系电话',
          icon: 'none'
        })
      }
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
  overflow: hidden;
}

/* 顶部地图区域 */
.header-section {
  position: relative;
  height: 320rpx;
  flex-shrink: 0;
  background: #e0e0e0;
}

.mini-map {
  width: 100%;
  height: 100%;
}

.distance-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80rpx;
  background: linear-gradient(to bottom, transparent, rgba(0,0,0,0.7));
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 12rpx;
}

.distance-content {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}

.distance-value {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.3);
}

.distance-unit {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.9);
}

/* 内容区域 */
.content-section {
  flex: 1;
  margin-top: -40rpx;
  border-radius: 32rpx 32rpx 0 0;
  background: #ffffff;
  padding: 60rpx 32rpx 32rpx;
  box-sizing: border-box;
}

/* 名称卡片 */
.name-card {
  padding-bottom: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.toilet-name {
  font-size: 38rpx;
  font-weight: 700;
  color: #333;
  display: block;
  line-height: 1.4;
  word-break: break-all;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tag {
  font-size: 22rpx;
  padding: 8rpx 20rpx;
  border-radius: 12rpx;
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

/* 信息列表 */
.info-list {
  padding: 32rpx 0;
}

.info-item {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.info-item:last-child {
  border-bottom: none;
}

.info-icon-wrapper {
  width: 64rpx;
  height: 64rpx;
  background: #f8f9fa;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  flex-shrink: 0;
}

.info-icon {
  font-size: 32rpx;
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-label {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-bottom: 8rpx;
}

.info-value {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  word-break: break-all;
}

/* 操作按钮 */
.action-section {
  display: flex;
  gap: 20rpx;
  padding-top: 24rpx;
}

.btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.btn-hover {
  opacity: 0.85;
  transform: scale(0.98);
}

.btn-primary {
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  color: #ffffff;
  box-shadow: 0 6rpx 20rpx rgba(0, 122, 255, 0.3);
}

.btn-secondary {
  background: #f8f9fa;
  color: #333;
  border: 2rpx solid #e0e0e0;
}

.btn-disabled {
  opacity: 0.5;
}

.btn-icon {
  font-size: 32rpx;
}

.btn-text {
  color: inherit;
  white-space: nowrap;
}

/* 底部安全区 */
.safe-area {
  height: env(safe-area-inset-bottom);
}
</style>

/**
 * 腾讯地图 API 封装
 * 
 * 使用前需要在 manifest.json 中配置腾讯地图 AppKey
 * 申请地址：https://lbs.qq.com/dev/console/application/mine
 */

// 腾讯地图 AppKey（请替换为你自己的 Key）
const TENCENT_MAP_KEY = 'GJPBZ-B2764-K2KUT-F7W7T-6WBP6-GAFAV'

/**
 * 地址解析（地理编码）- 将地址转换为经纬度
 * @param {String} address 地址（如：青岛市五四广场）
 */
export function geocodeAddress(address) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: 'https://apis.map.qq.com/ws/place/v1/suggestion',
      data: {
        key: TENCENT_MAP_KEY,
        keyword: address,
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.status === 0) {
          resolve({
            latitude: res.data.data[0].location.lat,
            longitude: res.data.data[0].location.lng,
            address: res.data.data[0].address,
            formattedAddress: res.data.data[0].title,
          })
        } else {
          reject(new Error(res.data.message || '地址解析失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 搜索周边 POI（兴趣点）
 * @param {Object} options
 * @param {Number} options.latitude 纬度
 * @param {Number} options.longitude 经度
 * @param {String} options.keyword 搜索关键词（如：公共厕所）
 * @param {Number} options.radius 搜索半径（米），默认 1000
 * @param {Number} options.page_size 每页数量，默认 10
 * @param {Number} options.page_index 页码，默认 1
 */
export function searchNearby(options) {
  const {
    latitude,
    longitude,
    keyword = '公共厕所',
    radius = 1000,
    page_size = 30,
    page_index = 1
  } = options

  return new Promise((resolve, reject) => {
    uni.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        key: TENCENT_MAP_KEY,
        boundary: `nearby(${latitude},${longitude},${radius})`,
        keyword: keyword,
        page_size: page_size,
        page_index: page_index
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.status === 0) {
          const toilets = res.data.data.map(item => ({
            id: item.id,
            name: item.title,
            address: item.address,
            latitude: item.location.lat,
            longitude: item.location.lng,
            distance: Math.round(item._distance),
            tags: parseTags(item.tag),
            tel: item.tel,
            rating: item.rating || 0
          }))
          resolve({
            toilets: toilets,
            total: res.data.count
          })
        } else {
          reject(new Error(res.data.message || '搜索失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 关键词搜索
 * @param {Object} options
 * @param {String} options.keyword 搜索关键词
 * @param {Number} options.latitude 纬度（可选，用于排序）
 * @param {Number} options.longitude 经度（可选，用于排序）
 * @param {Number} options.region 城市名称（如：青岛市）
 */
export function searchByText(options) {
  const {
    latitude,
    longitude,
    keyword = '公共厕所',
    radius = 1000,
    page_size = 30,
    page_index = 1
  } = options

  return new Promise((resolve, reject) => {
    uni.request({
      url: 'https://apis.map.qq.com/ws/place/v1/search',
      data: {
        key: TENCENT_MAP_KEY,
        boundary: `nearby(${latitude},${longitude},${radius})`,
        keyword: keyword,
        page_size: page_size,
        page_index: page_index,
        filter: "category=公共厕所",
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.status === 0) {
          const results = res.data.data.map(item => ({
            id: item.id,
            name: item.title,
            address: item.address,
            latitude: item.location.lat,
            longitude: item.location.lng,
            distance: item._distance ? Math.round(item._distance) : 0,
            tags: parseTags(item.tag),
            tel: item.tel,
            rating: item.rating || 0
          }))
          resolve(results)
        } else {
          reject(new Error(res.data.message || '搜索失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 获取地点详情
 * @param {String} id 地点 ID
 */
export function getPlaceDetail(id) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: 'https://apis.map.qq.com/ws/place/v1/detail',
      data: {
        key: TENCENT_MAP_KEY,
        id: id
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.status === 0) {
          const item = res.data.data
          resolve({
            id: item.id,
            name: item.title,
            address: item.address,
            latitude: item.location.lat,
            longitude: item.location.lng,
            tags: parseTags(item.tag),
            tel: item.tel,
            rating: item.rating || 0,
            openTime: parseOpenTime(item.open_time),
            photos: item.photo_urls || []
          })
        } else {
          reject(new Error(res.data.message || '获取详情失败'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 解析标签
 * @param {String} tagStr 标签字符串
 */
function parseTags(tagStr) {
  if (!tagStr) return []
  
  const tags = []
  const tagMap = {
    '公共厕所': '公共厕所',
    '卫生间': '卫生间',
    '洗手间': '洗手间',
    '无障碍': '无障碍',
    '第三卫生间': '第三卫生间',
    '24': '24 小时'
  }

  Object.keys(tagMap).forEach(key => {
    if (tagStr.includes(key)) {
      tags.push(tagMap[key])
    }
  })

  return tags
}

/**
 * 解析开放时间
 * @param {String} openTimeStr 开放时间字符串
 */
function parseOpenTime(openTimeStr) {
  if (!openTimeStr) return ''
  
  if (openTimeStr.includes('00:00-24:00') || openTimeStr.includes('全天')) {
    return '24 小时'
  }
  
  return openTimeStr
}

/**
 * 计算两点之间的距离（单位：米）
 * @param {Number} lat1 纬度 1
 * @param {Number} lng1 经度 1
 * @param {Number} lat2 纬度 2
 * @param {Number} lng2 经度 2
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const EARTH_RADIUS = 6378137 // 地球半径（米）
  
  const radLat1 = lat1 * Math.PI / 180
  const radLat2 = lat2 * Math.PI / 180
  const a = radLat1 - radLat2
  const b = (lng1 * Math.PI / 180) - (lng2 * Math.PI / 180)
  
  const s = 2 * Math.asin(Math.sqrt(
    Math.pow(Math.sin(a / 2), 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)
  )) * EARTH_RADIUS
  
  return Math.round(s)
}

export default {
  geocodeAddress,
  searchNearby,
  searchByText,
  getPlaceDetail,
  calculateDistance
}

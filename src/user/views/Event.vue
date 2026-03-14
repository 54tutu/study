<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getEventList, addEvent } from '../../api/event'
import Navbar from '../../components/Navbar.vue'

const store = useStore()
const router = useRouter()

// 跳转到首页
const goToHome = () => {
  router.push('/user/home')
}

// 退出登录
const handleLogout = () => {
  store.dispatch('logout')
  showToast('退出成功')
  router.push('/user/login')
}

// 事件列表
const eventList = ref([])
// 上报事件表单
const reportForm = ref({
  title: '',
  content: '',
  type: 1,
  location: '',
  images: [],
  videos: []
})
// 地图选择对话框
const mapDialogVisible = ref(false)
// 地图实例
let map = null
// 标记实例
let marker = null
// 搜索关键词
const searchKeyword = ref('')
// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入事件标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入事件内容', trigger: 'blur' }],
  location: [{ required: true, message: '请输入事件位置', trigger: 'blur' }]
}
// 上报对话框
const reportDialogVisible = ref(false)
// 文件输入框引用
const imageInput = ref(null)
const videoInput = ref(null)

// 加载事件列表
const loadEventList = () => {
  getEventList(1, 10, null, null)
    .then(response => {
      console.log('获取事件列表成功:', response)
      eventList.value = response.eventList || []
    })
    .catch(error => {
      console.error('获取事件列表失败:', error)
      showToast('获取事件列表失败')
    })
}

// 打开上报事件对话框
const openReportDialog = () => {
  reportForm.value = {
    title: '',
    content: '',
    type: 1,
    location: '',
    images: [],
    videos: []
  }
  reportDialogVisible.value = true
}

// 触发图片选择
const triggerImageUpload = () => {
  imageInput.value.click()
}

// 触发视频选择
const triggerVideoUpload = () => {
  videoInput.value.click()
}

// 处理图片选择
const handleImageChange = (e) => {
  const files = e.target.files
  if (files.length > 0) {
    // 检查图片数量限制
    if (reportForm.value.images.length + files.length > 3) {
      showToast('最多只能上传3张图片')
      return
    }
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      // 检查图片类型
      if (!file.type.startsWith('image/')) {
        showToast('请上传图片文件')
        continue
      }
      
      // 检查图片大小限制（5MB）
      if (file.size > 5 * 1024 * 1024) {
        showToast('图片大小不能超过5MB')
        continue
      }
      
      const reader = new FileReader()
      reader.onload = (e) => {
        reportForm.value.images.push({
          file: file,
          url: e.target.result
        })
      }
      reader.readAsDataURL(file)
    }
  }
}

// 处理视频选择
const handleVideoChange = (e) => {
  const files = e.target.files
  if (files.length > 0) {
    // 检查视频数量限制
    if (reportForm.value.videos.length + files.length > 1) {
      showToast('最多只能上传1个视频')
      return
    }
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      // 检查视频大小限制（20MB）
      if (file.size > 20 * 1024 * 1024) {
        showToast('视频大小不能超过20MB')
        continue
      }
      
      const reader = new FileReader()
      reader.onload = (e) => {
        reportForm.value.videos.push({
          file: file,
          url: e.target.result
        })
      }
      reader.readAsDataURL(file)
    }
  }
}

// 删除图片
const removeImage = (index) => {
  reportForm.value.images.splice(index, 1)
}

// 删除视频
const removeVideo = (index) => {
  reportForm.value.videos.splice(index, 1)
}

// 检查高德地图API是否加载完成
const checkAMapLoaded = () => {
  return typeof AMap !== 'undefined'
}

// 打开地图选择对话框
const openMapDialog = () => {
  mapDialogVisible.value = true
  // 等待DOM更新后初始化地图
  setTimeout(() => {
    if (checkAMapLoaded()) {
      initMap()
    } else {
      console.error('高德地图API未加载完成')
      // 尝试重新加载地图API
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.src = 'https://webapi.amap.com/maps?v=2.0&key=0c9e2a8f0b3f6f2d0a1b4c5d6e7f8g9h'
      script.onload = initMap
      document.head.appendChild(script)
    }
  }, 300) // 增加延迟时间，确保DOM完全渲染
}

// 销毁地图实例
const destroyMap = () => {
  if (map) {
    // 移除地图事件监听
    map.off('click')
    map.off('complete')
    map.off('error')
    // 清空地图实例
    map.destroy()
    map = null
    marker = null
    console.log('地图实例已销毁')
  }
}

// 初始化地图
const initMap = () => {
  // 先销毁旧的地图实例
  destroyMap()
  
  try {
    // 检查容器元素是否存在
    const container = document.getElementById('mapContainer')
    if (!container) {
      console.error('地图容器元素不存在')
      return
    }
    
    // 清空容器内容
    container.innerHTML = ''
    
    // 创建地图实例
    map = new AMap.Map('mapContainer', {
      zoom: 15,
      center: [116.397428, 39.90923], // 默认北京
      resizeEnable: true,
      lang: 'zh_cn'
    })
    
    // 地图加载完成事件
    map.on('complete', function() {
      console.log('地图加载完成')
      // 地图加载完成后添加控件
      addMapControls()
    })
    
    // 地图加载失败事件
    map.on('error', function(e) {
      console.error('地图加载失败:', e)
    })
    
    // 添加地图控件函数
    const addMapControls = () => {
      // 添加比例尺控件
      AMap.plugin(['AMap.Scale', 'AMap.ToolBar'], function() {
        // 添加比例尺控件
        map.addControl(new AMap.Scale())
        // 添加缩放控件
        map.addControl(new AMap.ToolBar())
        console.log('地图控件添加完成')
      })
    }
    
    // 添加点击事件，选择位置
    map.on('click', function(e) {
      const lnglat = e.lnglat
      console.log('地图点击位置:', lnglat)
      
      // 移除旧标记
      if (marker) {
        map.remove(marker)
      }
      
      // 创建新标记
      marker = new AMap.Marker({
        position: lnglat,
        title: '事件位置',
        draggable: true
      })
      marker.setMap(map)
      
      // 逆地理编码，获取地址信息
      AMap.plugin('AMap.Geocoder', function() {
        const geocoder = new AMap.Geocoder({})
        geocoder.getAddress(lnglat, function(status, result) {
          if (status === 'complete' && result.regeocode) {
            const address = result.regeocode.formattedAddress
            reportForm.value.location = address
            console.log('获取地址成功:', address)
          } else {
            console.error('获取地址失败:', status)
          }
        })
      })
    })
    
    // 获取当前位置
    AMap.plugin('AMap.Geolocation', function() {
      const geolocation = new AMap.Geolocation({
        enableHighAccuracy: true,
        timeout: 10000,
        buttonPosition: 'RB'
      })
      
      geolocation.getCurrentPosition(function(status, result) {
        if (status === 'complete' && result.position) {
          const position = result.position
          map.setCenter(position)
          map.setZoom(17)
          console.log('定位成功:', position)
        } else {
          console.error('定位失败:', status)
        }
      })
      
      map.addControl(geolocation)
    })
  } catch (error) {
    console.error('地图初始化失败:', error)
  }
}

// 确认地图选择
const confirmMapSelection = () => {
  mapDialogVisible.value = false
  // 销毁地图实例
  destroyMap()
}

// 取消地图选择
const cancelMapSelection = () => {
  mapDialogVisible.value = false
  // 销毁地图实例
  destroyMap()
}

// 搜索地址
const searchAddress = () => {
  if (!searchKeyword.value) {
    showToast('请输入搜索关键词')
    return
  }
  
  if (!map) {
    showToast('地图未初始化')
    return
  }
  
  console.log('开始搜索地址:', searchKeyword.value)
  
  // 检查AMap是否存在
  if (typeof AMap === 'undefined') {
    console.error('高德地图API未加载')
    showToast('地图API未加载，请刷新页面重试')
    return
  }
  
  // 调用高德地图搜索服务
  AMap.plugin('AMap.PlaceSearch', function() {
    console.log('PlaceSearch服务加载完成')
    
    try {
      const placeSearch = new AMap.PlaceSearch({
        pageSize: 5,
        pageIndex: 1,
        city: '全国',
        map: map,
        extensions: 'base'
      })
      
      console.log('创建搜索实例成功')
      
      // 执行搜索
      placeSearch.search(searchKeyword.value, function(status, result) {
        console.log('搜索结果:', status, result)
        
        if (status === 'complete') {
          if (result.pois && result.pois.length > 0) {
            const poi = result.pois[0]
            const lnglat = poi.location
            
            if (lnglat) {
              // 移动地图到搜索结果位置
              map.setCenter(lnglat)
              map.setZoom(16)
              
              // 移除旧标记
              if (marker) {
                map.remove(marker)
              }
              
              // 创建新标记
              marker = new AMap.Marker({
                position: lnglat,
                title: poi.name,
                draggable: true
              })
              marker.setMap(map)
              
              // 更新地址信息
              reportForm.value.location = poi.address || poi.name || poi.location.toString()
              console.log('搜索成功:', poi)
              showToast('搜索成功')
            } else {
              console.error('搜索结果无坐标信息')
              showToast('搜索结果无坐标信息')
            }
          } else {
            console.error('搜索结果为空')
            showToast('未找到相关地址')
          }
        } else {
          console.error('搜索失败:', status, result)
          showToast(`搜索失败: ${status}`)
        }
      })
    } catch (error) {
      console.error('搜索实例创建失败:', error)
      showToast('搜索服务初始化失败')
    }
  })
}

// 提交事件上报
const submitReport = () => {
  if (!reportForm.value.title) {
    showToast('请输入事件标题')
    return
  }
  if (!reportForm.value.content) {
    showToast('请输入事件内容')
    return
  }
  if (!reportForm.value.location) {
    showToast('请输入事件位置')
    return
  }
  
  // 准备事件数据
  const eventData = {
    title: reportForm.value.title,
    content: reportForm.value.content,
    type: reportForm.value.type,
    status: 1, // 默认为待审核状态
    location: reportForm.value.location,
    images: JSON.stringify(reportForm.value.images.map(img => img.url)),
    videos: JSON.stringify(reportForm.value.videos.map(video => video.url)),
    userId: store.getters.getUser.id
  }
  
  // 提交事件
  addEvent(eventData)
    .then(response => {
      console.log('事件上报成功:', response)
      showToast('上报成功')
      reportDialogVisible.value = false
      loadEventList()
    })
    .catch(error => {
      console.error('事件上报失败:', error)
      showToast('上报失败，请重试')
    })
}

// 获取事件类型名称
const getEventType = (type) => {
  const types = {
    1: '环境问题',
    2: '安全问题',
    3: '公共设施',
    4: '其他'
  }
  return types[type] || '未知'
}

// 获取事件状态名称
const getEventStatus = (status) => {
  const statuses = {
    1: '待审核',
    2: '处理中',
    3: '已处理',
    4: '已归档'
  }
  return statuses[status] || '未知'
}

onMounted(() => {
  // 检查登录状态
  if (!store.getters.getLoggedIn) {
    showToast('请先登录')
    router.push('/user/login')
    return
  }
  // 加载事件列表
  loadEventList()
})
</script>

<template>
  <div class="event-container">
    <!-- 顶部导航栏 -->
    <Navbar title="事件管理" :showHomeBtn="true" :showReportBtn="true" @report="openReportDialog" />

    
    <div class="content">
      <!-- 事件列表 -->
      <div class="event-list">
        <div class="event-item" v-for="event in eventList" :key="event.id">
          <div class="event-header">
            <h3>{{ event.title }}</h3>
            <span class="event-type">{{ getEventType(event.type) }}</span>
          </div>
          <p class="event-content">{{ event.content }}</p>
          <div class="event-info">
            <span class="event-location">{{ event.location }}</span>
            <span class="event-status">{{ getEventStatus(event.status) }}</span>
          </div>
          <span class="event-time">{{ event.createTime }}</span>
        </div>
        <div v-if="eventList.length === 0" class="empty">
          暂无事件记录
        </div>
      </div>
    </div>
    
    <!-- 上报事件对话框 -->
    <div class="report-dialog" v-if="reportDialogVisible">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3>上报事件</h3>
          <button class="close-btn" @click="reportDialogVisible = false">×</button>
        </div>
        <div class="dialog-body">
          <div class="form-item">
            <label>事件标题</label>
            <input v-model="reportForm.title" type="text" placeholder="请输入事件标题" />
          </div>
          <div class="form-item">
            <label>事件内容</label>
            <textarea v-model="reportForm.content" placeholder="请输入事件内容" rows="4" />
          </div>
          <div class="form-item">
            <label>事件类型</label>
            <select v-model="reportForm.type">
              <option value="1">环境问题</option>
              <option value="2">安全问题</option>
              <option value="3">公共设施</option>
              <option value="4">其他</option>
            </select>
          </div>
          <div class="form-item">
            <label>事件位置</label>
            <div class="location-input">
              <input v-model="reportForm.location" type="text" placeholder="请输入事件位置" />
              <button class="map-btn" @click="openMapDialog">选择位置</button>
            </div>
          </div>
          <div class="form-item">
            <label>上传图片</label>
            <div class="upload-area">
              <button class="upload-btn" @click="triggerImageUpload">选择图片</button>
              <input type="file" ref="imageInput" multiple accept="image/*" style="display: none" @change="handleImageChange" />
              <div class="file-list" v-if="reportForm.images.length > 0">
                <div class="file-item" v-for="(image, index) in reportForm.images" :key="index">
                  <img :src="image.url" alt="图片预览" class="file-preview" />
                  <button class="remove-btn" @click="removeImage(index)">×</button>
                </div>
              </div>
            </div>
          </div>
          <div class="form-item">
            <label>上传视频</label>
            <div class="upload-area">
              <button class="upload-btn" @click="triggerVideoUpload">选择视频</button>
              <input type="file" ref="videoInput" multiple accept="video/*" style="display: none" @change="handleVideoChange" />
              <div class="file-list" v-if="reportForm.videos.length > 0">
                <div class="file-item" v-for="(video, index) in reportForm.videos" :key="index">
                  <video :src="video.url" class="file-preview" controls></video>
                  <button class="remove-btn" @click="removeVideo(index)">×</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="cancel-btn" @click="reportDialogVisible = false">取消</button>
          <button class="submit-btn" @click="submitReport">提交</button>
        </div>
      </div>
    </div>
    
    <!-- 地图选择对话框 -->
    <div class="map-dialog" v-if="mapDialogVisible">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3>选择事件位置</h3>
          <button class="close-btn" @click="mapDialogVisible = false">×</button>
        </div>
        <div class="dialog-body">
          <div class="search-box">
            <input type="text" v-model="searchKeyword" placeholder="请输入地址进行搜索" class="search-input" />
            <button class="search-btn" @click="searchAddress">搜索</button>
          </div>
          <div id="mapContainer" style="width: 100%; height: 400px;"></div>
          <p class="tip">点击地图选择事件位置，或使用定位按钮获取当前位置</p>
        </div>
        <div class="dialog-footer">
          <button class="cancel-btn" @click="cancelMapSelection">取消</button>
          <button class="confirm-btn" @click="confirmMapSelection">确认选择</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.event-container {
  min-height: 100vh;
  background-color: var(--background-light);
  padding-bottom: 20px;
  width: 100%;
  box-sizing: border-box;
}

/* 确保导航栏与内容区域宽度一致 */
.event-container .navbar {
  max-width: 800px;
  margin: 0 auto;
}

.content {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

.event-list {
  padding: 0;
}

.event-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.event-header h3 {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.event-type {
  font-size: 12px;
  color: var(--primary-color);
  background-color: rgba(255, 122, 69, 0.1);
  padding: 2px 8px;
  border-radius: 10px;
  font-family: var(--font-family);
}

.event-content {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  line-height: 1.4;
  font-family: var(--font-family);
}

.event-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.event-location {
  font-size: 13px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.event-status {
  font-size: 13px;
  color: var(--success-color);
  font-family: var(--font-family);
}

.event-time {
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.empty {
  text-align: center;
  padding: 40px 0;
  color: var(--text-muted);
  font-size: 14px;
  font-family: var(--font-family);
}

.report-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.dialog-content {
  background-color: #fff;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.dialog-header h3 {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.close-btn {
  font-size: 20px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.dialog-body {
  padding: 16px;
}

.form-item {
  margin-bottom: 16px;
}

.form-item label {
  display: block;
  font-size: 14px;
  color: var(--text-primary);
  margin-bottom: 8px;
  font-family: var(--font-family);
}

.form-item input,
.form-item textarea,
.form-item select {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 14px;
  font-family: var(--font-family);
  color: var(--text-primary);
  background-color: var(--background-light);
}

.form-item textarea {
  resize: none;
}

.location-input {
  position: relative;
  display: flex;
  gap: 8px;
}

.location-input input {
  flex: 1;
}

.map-btn {
  padding: 0 16px;
  background-color: var(--primary-color);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}

.upload-area {
  border: 1px dashed var(--border-color);
  border-radius: 4px;
  padding: 20px;
  text-align: center;
}

.upload-btn {
  padding: 8px 16px;
  background-color: rgba(255, 122, 69, 0.1);
  color: var(--primary-color);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.file-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.file-item {
  position: relative;
  width: 100px;
  height: 100px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.file-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 20px;
  height: 20px;
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  border: none;
  border-radius: 50%;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid #e4e7ed;
  gap: 10px;
}

.cancel-btn {
  padding: 8px 16px;
  background-color: var(--background-light);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  font-family: var(--font-family);
}

.submit-btn {
  padding: 8px 16px;
  background-color: var(--primary-color);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  font-family: var(--font-family);
}

.confirm-btn {
  padding: 8px 16px;
  background-color: var(--primary-color);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  font-family: var(--font-family);
}

.map-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.map-dialog .dialog-content {
  width: 95%;
  max-width: 600px;
  max-height: 90vh;
}

#mapContainer {
  width: 100%;
  height: 400px;
  border-radius: 4px;
  overflow: hidden;
}

.search-box {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 14px;
  font-family: var(--font-family);
  color: var(--text-primary);
  background-color: var(--background-light);
}

.search-btn {
  padding: 0 16px;
  background-color: var(--primary-color);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
  font-family: var(--font-family);
}

.tip {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  font-family: var(--font-family);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .map-dialog .dialog-content {
    width: 98%;
  }
  
  #mapContainer {
    height: 350px;
  }
}
</style>
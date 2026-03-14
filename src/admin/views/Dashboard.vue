<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import AdminLayout from '../components/AdminLayout.vue'
import { getEventTypeDistribution, getEventStatusDistribution } from '../../api/event'
import { getDashboardStatistics, getCommunityDistribution } from '../../api/dashboard'

// 引入中国地图数据（金鸡样式）
import chinaMap from '../../assets/china.json'
echarts.registerMap('china', chinaMap)

const store = useStore()

// 统计数据
const statistics = ref({
  userCount: 1234,
  eventCount: 567,
  notificationCount: 89,
  communityCount: 12
})

// 事件类型分布
const eventTypeData = ref([
  { name: '环境问题', value: 30 },
  { name: '安全问题', value: 20 },
  { name: '公共设施', value: 40 },
  { name: '其他', value: 10 }
])

// 事件状态分布
const eventStatusData = ref([
  { name: '待审核', value: 100 },
  { name: '处理中', value: 200 },
  { name: '已处理', value: 250 },
  { name: '已归档', value: 17 }
])

// 社区分布数据
const communityDistributionData = ref([])

// 从后端获取事件类型分布数据
const loadEventTypeDistribution = async () => {
  try {
    const response = await getEventTypeDistribution()
    eventTypeData.value = response.data
    // 重新初始化图表
    initCharts()
  } catch (error) {
    console.error('获取事件类型分布失败:', error)
    ElMessage.error('获取事件类型分布失败')
  }
}

// 从后端获取事件状态分布数据
const loadEventStatusDistribution = async () => {
  try {
    const response = await getEventStatusDistribution()
    eventStatusData.value = response.data
    // 重新初始化图表
    initCharts()
  } catch (error) {
    console.error('获取事件状态分布失败:', error)
    ElMessage.error('获取事件状态分布失败')
  }
}

// 从后端获取仪表盘统计数据
const loadDashboardStatistics = async () => {
  try {
    console.log('开始获取仪表盘统计数据...')
    const response = await getDashboardStatistics()
    console.log('获取仪表盘统计数据成功，响应:', response)
    statistics.value = response.data
    console.log('更新后的统计数据:', statistics.value)
  } catch (error) {
    console.error('获取仪表盘统计数据失败:', error)
    console.error('错误详情:', error.response)
    ElMessage.error('获取仪表盘统计数据失败')
  }
}

// 从后端获取社区分布数据
const loadCommunityDistribution = async () => {
  try {
    console.log('开始获取社区分布数据...')
    const response = await getCommunityDistribution()
    console.log('获取社区分布数据成功，响应:', response)
    communityDistributionData.value = response.data
    console.log('更新后的社区分布数据:', communityDistributionData.value)
    // 重新初始化地图
    initCommunityMap()
  } catch (error) {
    console.error('获取社区分布数据失败:', error)
    console.error('错误详情:', error.response)
    ElMessage.error('获取社区分布数据失败')
  }
}

// 初始化图表
const initCharts = () => {
  // 事件类型分布图表
  const typeChart = echarts.init(document.getElementById('typeChart'))
  typeChart.setOption({
    title: {
      text: '事件类型分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '事件类型',
        type: 'pie',
        radius: '50%',
        data: eventTypeData.value,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  })

  // 事件状态分布图表
  const statusChart = echarts.init(document.getElementById('statusChart'))
  statusChart.setOption({
    title: {
      text: '事件状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: eventStatusData.value.map(item => item.name)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数量',
        type: 'bar',
        data: eventStatusData.value.map(item => item.value),
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  })

  // 响应式调整
  window.addEventListener('resize', () => {
    typeChart.resize()
    statusChart.resize()
    if (mapChart) {
      mapChart.resize()
    }
  })
}

// 初始化社区分布图表（横向柱状图）
let mapChart = null
const initCommunityMap = () => {
  // 使用nextTick确保DOM元素已经渲染
  nextTick(() => {
    const mapContainer = document.getElementById('communityMap')
    if (!mapContainer) {
      console.error('Map container not found')
      return
    }
    
    mapChart = echarts.init(mapContainer)
    
    // 准备数据，按人口数量排序
    const sortedData = [...communityDistributionData.value].sort((a, b) => b.value[2] - a.value[2])
    
    mapChart.setOption({
      title: {
        text: '社区人口分布',
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: function(params) {
          const data = params[0]
          const community = communityDistributionData.value.find(c => c.name === data.name)
          if (community) {
            return `社区名称: ${community.name}<br/>人口数量: ${community.value[2]}<br/>地址: ${community.address || '未知'}`
          }
          return data.name
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: '人口数量'
      },
      yAxis: {
        type: 'category',
        data: sortedData.map(item => item.name),
        name: '社区名称'
      },
      series: [
        {
          name: '人口数量',
          type: 'bar',
          data: sortedData.map(item => item.value[2]),
          itemStyle: {
            color: function(params) {
              // 使用渐变色
              const colors = ['#409EFF', '#69c0ff', '#91d5ff', '#b7eb8f', '#52c41a']
              return colors[params.dataIndex % colors.length]
            }
          },
          label: {
            show: true,
            position: 'right',
            formatter: '{c}'
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    })
  })
}

onMounted(() => {
  // 加载仪表盘统计数据
  loadDashboardStatistics()
  // 加载事件类型分布数据
  loadEventTypeDistribution()
  // 加载事件状态分布数据
  loadEventStatusDistribution()
  // 加载社区分布数据
  loadCommunityDistribution()
  // 初始化图表
  initCharts()
})
</script>

<template>
  <AdminLayout>
    <div class="dashboard-content">
      <div class="statistics">
        <el-card shadow="hover" v-for="(value, key) in statistics" :key="key" class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ value }}</div>
            <div class="stat-label">{{ {
              userCount: '居民数量',
              eventCount: '事件数量',
              notificationCount: '通知数量',
              communityCount: '社区数量'
            }[key] }}</div>
          </div>
        </el-card>
      </div>
      
      <div class="charts">
        <el-card shadow="hover" class="chart-card">
          <div id="typeChart" style="width: 100%; height: 300px;"></div>
        </el-card>
        <el-card shadow="hover" class="chart-card">
          <div id="statusChart" style="width: 100%; height: 300px;"></div>
        </el-card>
      </div>
      
      <div class="map-container">
        <el-card shadow="hover" class="map-card">
          <div id="communityMap" style="width: 100%; height: 500px;"></div>
        </el-card>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.dashboard-content {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.statistics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.stat-content {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 10px;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.025em;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-family: 'Inter', sans-serif;
  font-weight: 500;
}

.charts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.chart-card {
  transition: all 0.3s;
  min-height: 350px;
}

.chart-card:hover {
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.map-container {
  margin-top: 20px;
}

.map-card {
  transition: all 0.3s;
  min-height: 550px;
}

.map-card:hover {
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

/* 确保页面容器始终保持稳定结构 */
.dashboard-content {
  display: flex;
  flex-direction: column;
  min-height: 80vh;
}
</style>
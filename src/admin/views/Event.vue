<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElPagination, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker, ElUpload, ElImage } from 'element-plus'
import AdminLayout from '../components/AdminLayout.vue'
import { getEventList, deleteEvent as deleteEventApi, auditEvent as auditEventApi, handleEvent } from '../../api/event'

const store = useStore()

// 事件列表
const eventList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 搜索关键词
const keyword = ref('')
// 状态筛选
const statusFilter = ref('')
// 类型筛选
const typeFilter = ref('')
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('处理事件')
// 表单数据
const form = ref({
  id: '',
  handleContent: '',
  status: 3
})
// 当前选中的事件
const selectedEvent = ref({})
// 表单验证规则
const rules = {
  handleContent: [{ required: true, message: '请输入处理内容', trigger: 'blur' }]
}

// 加载事件列表
const loadEventList = async () => {
  try {
    const response = await getEventList(
      currentPage.value,
      pageSize.value,
      statusFilter.value ? parseInt(statusFilter.value) : undefined,
      typeFilter.value ? parseInt(typeFilter.value) : undefined
    )
    eventList.value = response.eventList
    total.value = response.total
  } catch (error) {
    ElMessage.error('获取事件列表失败')
    console.error('获取事件列表失败:', error)
  }
}

// 打开处理事件对话框
const openHandleDialog = (event) => {
  dialogTitle.value = '处理事件'
  selectedEvent.value = event
  form.value = {
    id: event.id,
    handleContent: event.handleContent || '',
    status: event.status
  }
  dialogVisible.value = true
}

// 保存事件处理
const saveEventHandle = async () => {
  try {
    // 检查用户是否登录
    if (!store.state.isLoggedIn || !store.state.user.id) {
      ElMessage.error('请先登录')
      return
    }
    
    await handleEvent(
      form.value.id,
      store.state.user.id, // 处理人ID
      form.value.handleContent,
      form.value.status
    )
    ElMessage.success('处理成功')
    dialogVisible.value = false
    loadEventList()
  } catch (error) {
    ElMessage.error('处理失败')
    console.error('处理失败:', error)
  }
}

// 审核事件
const auditEvent = async (event, status) => {
  ElMessageBox.confirm(`确定要${status === 2 ? '通过' : '拒绝'}该事件吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await auditEventApi(event.id, status)
      ElMessage.success('审核成功')
      loadEventList()
    } catch (error) {
      ElMessage.error('审核失败')
      console.error('审核失败:', error)
    }
  }).catch(() => {
    // 取消审核
  })
}

// 删除事件
const deleteEvent = async (event) => {
  ElMessageBox.confirm('确定要删除该事件吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteEventApi(event.id)
      ElMessage.success('删除成功')
      loadEventList()
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('删除失败:', error)
    }
  }).catch(() => {
    // 取消删除
  })
}

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size
  loadEventList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadEventList()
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

// 解析图片数据
const parseImages = (images) => {
  try {
    return JSON.parse(images || '[]')
  } catch (error) {
    return []
  }
}

onMounted(() => {
  // 加载事件列表
  loadEventList()
})
</script>

<template>
  <AdminLayout>
    <div class="event-container">
      <div class="header">
        <h2>事件管理</h2>
        <div class="header-actions">
          <el-input v-model="keyword" placeholder="搜索事件标题" style="width: 300px; margin-right: 10px" />
          <el-select v-model="statusFilter" placeholder="状态" style="width: 120px; margin-right: 10px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="1" />
            <el-option label="处理中" value="2" />
            <el-option label="已处理" value="3" />
            <el-option label="已归档" value="4" />
          </el-select>
          <el-select v-model="typeFilter" placeholder="类型" style="width: 120px; margin-right: 10px">
            <el-option label="全部" value="" />
            <el-option label="环境问题" value="1" />
            <el-option label="安全问题" value="2" />
            <el-option label="公共设施" value="3" />
            <el-option label="其他" value="4" />
          </el-select>
        </div>
      </div>
      
      <el-table :data="eventList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="事件标题" />
        <el-table-column prop="type" label="事件类型" width="120">
          <template #default="scope">
            {{ getEventType(scope.row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="事件状态" width="120">
          <template #default="scope">
            {{ getEventStatus(scope.row.status) }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="事件位置" />
        <el-table-column label="图片" width="150">
          <template #default="scope">
            <div class="image-preview">
              <el-image
                v-for="(image, index) in parseImages(scope.row.images)"
                :key="index"
                :src="image"
                fit="cover"
                style="width: 40px; height: 40px; margin-right: 5px; cursor: pointer"
                :preview-src-list="parseImages(scope.row.images)"
              />
              <span v-if="parseImages(scope.row.images).length === 0">无图片</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button v-if="scope.row.status === 1" type="primary" size="small" @click="auditEvent(scope.row, 2)">通过</el-button>
            <el-button v-if="scope.row.status === 1" type="danger" size="small" @click="auditEvent(scope.row, 4)">拒绝</el-button>
            <el-button v-else type="primary" size="small" @click="openHandleDialog(scope.row)">处理</el-button>
            <el-button type="danger" size="small" @click="deleteEvent(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
        <el-form :model="form" :rules="rules" label-width="100px">
          <el-form-item label="事件图片">
            <div class="dialog-image-preview">
              <el-image
                v-for="(image, index) in parseImages(selectedEvent?.images || '')"
                :key="index"
                :src="image"
                fit="cover"
                style="width: 80px; height: 80px; margin-right: 10px; margin-bottom: 10px"
                :preview-src-list="parseImages(selectedEvent?.images || '')"
              />
              <span v-if="parseImages(selectedEvent?.images || '').length === 0">无图片</span>
            </div>
          </el-form-item>
          <el-form-item label="处理内容" prop="handleContent">
            <el-input v-model="form.handleContent" type="textarea" placeholder="请输入处理内容" />
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select v-model="form.status" placeholder="请选择状态">
              <el-option label="处理中" :value="2" />
              <el-option label="已处理" :value="3" />
              <el-option label="已归档" :value="4" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveEventHandle">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </AdminLayout>
</template>

<style scoped>
.event-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h2 {
  font-size: 20px;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.header-actions {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 确保表格在无数据时也保持稳定高度 */
.el-table {
  min-height: 400px;
}

/* 确保页面容器始终保持稳定结构 */
.event-container {
  display: flex;
  flex-direction: column;
  min-height: 80vh;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}

.image-preview {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.dialog-image-preview {
  display: flex;
  flex-wrap: wrap;
  margin-top: 5px;
}
</style>
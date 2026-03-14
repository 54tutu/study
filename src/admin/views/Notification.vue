<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElPagination, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElDatePicker } from 'element-plus'
import AdminLayout from '../components/AdminLayout.vue'

const store = useStore()

// 公告列表
const notificationList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 搜索关键词
const keyword = ref('')
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
// 表单数据
const form = ref({
  id: '',
  title: '',
  content: '',
  type: 1,
  status: 1
})
// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }]
}

// 加载公告列表
const loadNotificationList = () => {
  // 模拟数据
  notificationList.value = [
    {
      id: 1,
      title: '社区停水通知',
      content: '因管道维修，本社区将于明天上午9:00-12:00停水，请各位居民做好储水准备。',
      type: 1,
      status: 1,
      createTime: '2026-01-01 00:00:00',
      updateTime: '2026-01-01 00:00:00'
    },
    {
      id: 2,
      title: '垃圾分类宣传',
      content: '为了创建更美好的社区环境，我们将从下月开始实施垃圾分类，请各位居民积极配合。',
      type: 2,
      status: 1,
      createTime: '2026-01-02 00:00:00',
      updateTime: '2026-01-02 00:00:00'
    },
    {
      id: 3,
      title: '社区活动通知',
      content: '本周六下午2:00将在社区广场举办新年联欢会，欢迎各位居民参加。',
      type: 3,
      status: 1,
      createTime: '2026-01-03 00:00:00',
      updateTime: '2026-01-03 00:00:00'
    }
  ]
  total.value = notificationList.value.length
}

// 打开添加公告对话框
const openAddDialog = () => {
  dialogTitle.value = '添加公告'
  form.value = {
    id: '',
    title: '',
    content: '',
    type: 1,
    status: 1
  }
  dialogVisible.value = true
}

// 打开编辑公告对话框
const openEditDialog = (notification) => {
  dialogTitle.value = '编辑公告'
  form.value = { ...notification }
  dialogVisible.value = true
}

// 保存公告
const saveNotification = () => {
  // 模拟保存
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadNotificationList()
}

// 删除公告
const deleteNotification = (notification) => {
  ElMessageBox.confirm('确定要删除该公告吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟删除
    ElMessage.success('删除成功')
    loadNotificationList()
  }).catch(() => {
    // 取消删除
  })
}

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size
  loadNotificationList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadNotificationList()
}

// 获取公告类型名称
const getNotificationType = (type) => {
  const types = {
    1: '通知',
    2: '宣传',
    3: '活动'
  }
  return types[type] || '未知'
}

// 获取公告状态名称
const getNotificationStatus = (status) => {
  return status === 1 ? '启用' : '禁用'
}

onMounted(() => {
  // 加载公告列表
  loadNotificationList()
})
</script>

<template>
  <AdminLayout>
    <div class="notification-container">
      <div class="header">
        <h2>公告管理</h2>
        <div class="header-actions">
          <el-input v-model="keyword" placeholder="搜索公告标题" style="width: 300px; margin-right: 10px" />
          <el-button type="primary" @click="openAddDialog">添加公告</el-button>
        </div>
      </div>
      
      <el-table :data="notificationList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="公告标题" />
        <el-table-column prop="type" label="公告类型" width="120">
          <template #default="scope">
            {{ getNotificationType(scope.row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            {{ getNotificationStatus(scope.row.status) }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteNotification(scope.row)">删除</el-button>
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
          <el-form-item label="公告标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入公告标题" />
          </el-form-item>
          <el-form-item label="公告内容" prop="content">
            <el-input v-model="form.content" type="textarea" rows="5" placeholder="请输入公告内容" />
          </el-form-item>
          <el-form-item label="公告类型">
            <el-select v-model="form.type" placeholder="请选择公告类型">
              <el-option label="通知" value="1" />
              <el-option label="宣传" value="2" />
              <el-option label="活动" value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status" placeholder="请选择状态">
              <el-option label="启用" value="1" />
              <el-option label="禁用" value="0" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveNotification">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </AdminLayout>
</template>

<style scoped>
.notification-container {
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
  color: #303133;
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
.notification-container {
  display: flex;
  flex-direction: column;
  min-height: 80vh;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
</style>
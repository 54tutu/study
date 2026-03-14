<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElPagination, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption } from 'element-plus'
import AdminLayout from '../components/AdminLayout.vue'
import { getNoticeList, deleteNotice, addNotice, editNotice } from '../../api/notice'

const store = useStore()

// 公告列表
const noticeList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('添加公告')
// 表单数据
const form = ref({
  id: '',
  title: '',
  content: '',
  status: 1
})
// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }]
}

// 加载公告列表
const loadNoticeList = async () => {
  try {
    const response = await getNoticeList(currentPage.value, pageSize.value)
    noticeList.value = response.noticeList
    total.value = response.total
  } catch (error) {
    ElMessage.error('获取公告列表失败')
    console.error('获取公告列表失败:', error)
  }
}

// 打开添加公告对话框
const openAddDialog = () => {
  dialogTitle.value = '添加公告'
  form.value = {
    id: '',
    title: '',
    content: '',
    status: 1
  }
  dialogVisible.value = true
}

// 打开编辑公告对话框
const openEditDialog = (notice) => {
  dialogTitle.value = '编辑公告'
  form.value = { ...notice }
  dialogVisible.value = true
}

// 保存公告
const saveNotice = async () => {
  try {
    if (form.value.id) {
      // 编辑公告
      await editNotice(form.value)
      ElMessage.success('编辑成功')
    } else {
      // 添加公告
      form.value.createUserId = store.state.user.id
      await addNotice(form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadNoticeList()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('保存失败:', error)
  }
}

// 删除公告
const deleteNoticeItem = (notice) => {
  ElMessageBox.confirm('确定要删除该公告吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteNotice(notice.id)
      ElMessage.success('删除成功')
      loadNoticeList()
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
  loadNoticeList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadNoticeList()
}

// 获取公告状态名称
const getNoticeStatus = (status) => {
  const statuses = {
    1: '已发布',
    2: '草稿'
  }
  return statuses[status] || '未知'
}

onMounted(() => {
  // 加载公告列表
  loadNoticeList()
})
</script>

<template>
  <AdminLayout>
    <div class="notice-container">
      <div class="header">
        <h2>公告管理</h2>
        <div class="header-actions">
          <el-button type="primary" @click="openAddDialog">添加公告</el-button>
        </div>
      </div>
      
      <el-table :data="noticeList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="公告标题" />
        <el-table-column prop="content" label="公告内容" min-width="300">
          <template #default="scope">
            <span>{{ scope.row.content.length > 50 ? scope.row.content.substring(0, 50) + '...' : scope.row.content }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            {{ getNoticeStatus(scope.row.status) }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteNoticeItem(scope.row)">删除</el-button>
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
          <el-form-item label="状态">
            <el-select v-model="form.status" placeholder="请选择状态">
              <el-option label="已发布" :value="1" />
              <el-option label="草稿" :value="2" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveNotice">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </AdminLayout>
</template>

<style scoped>
.notice-container {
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
.notice-container {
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

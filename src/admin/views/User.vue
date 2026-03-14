<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElPagination, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElSelect, ElOption } from 'element-plus'
import AdminLayout from '../components/AdminLayout.vue'
import { getUserList, addUser, editUser, deleteUser as deleteUserApi } from '../../api/user'

const store = useStore()

// 用户列表
const userList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 搜索关键词
const keyword = ref('')
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('添加用户')

// 表单数据
const form = ref({
  id: '',
  username: '',
  password: '',
  name: '',
  phone: '',
  email: '',
  role: 2,
  status: 1
})
// 表单验证规则
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}

// 加载用户列表
const loadUserList = async () => {
  try {
    const response = await getUserList(currentPage.value, pageSize.value, keyword.value)
    userList.value = response.userList
    total.value = response.total
  } catch (error) {
    ElMessage.error('获取用户列表失败')
    console.error('获取用户列表失败:', error)
  }
}

// 打开添加用户对话框
const openAddDialog = () => {
  dialogTitle.value = '添加用户'
  form.value = {
    id: '',
    username: '',
    password: '',
    name: '',
    phone: '',
    email: '',
    role: 2,
    status: 1
  }
  dialogVisible.value = true
}

// 打开编辑用户对话框
const openEditDialog = (user) => {
  dialogTitle.value = '编辑用户'
  form.value = { ...user }
  dialogVisible.value = true
}

// 保存用户
const saveUser = async () => {
  try {
    if (form.value.id) {
      // 编辑用户
      await editUser(form.value)
      ElMessage.success('编辑成功')
    } else {
      // 添加用户
      await addUser(form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadUserList()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('保存失败:', error)
  }
}

// 删除用户
const deleteUser = (user) => {
  ElMessageBox.confirm('确定要删除该用户吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteUserApi(user.id)
      ElMessage.success('删除成功')
      loadUserList()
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
  loadUserList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadUserList()
}

onMounted(() => {
  // 加载用户列表
  loadUserList()
})
</script>

<template>
  <AdminLayout>
    <div class="user-container">
      <div class="header">
        <h2>用户管理</h2>
        <div class="header-actions">
          <el-input v-model="keyword" placeholder="搜索用户名或姓名" style="width: 300px; margin-right: 10px" />
          <el-button type="primary" @click="openAddDialog">添加用户</el-button>
        </div>
      </div>
      
      <el-table :data="userList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="scope">
            {{ scope.row.role === 1 ? '管理员' : '居民' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            {{ scope.row.status === 1 ? '启用' : '禁用' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteUser(scope.row)">删除</el-button>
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
      
      <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
        <el-form :model="form" :rules="rules" label-width="100px">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="form.password" type="password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item label="姓名" prop="name">
            <el-input v-model="form.name" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="form.email" placeholder="请输入邮箱" />
          </el-form-item>
          <el-form-item label="角色">
            <el-select v-model="form.role" placeholder="请选择角色">
              <el-option label="管理员" value="1" />
              <el-option label="居民" value="2" />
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
            <el-button type="primary" @click="saveUser">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </AdminLayout>
</template>

<style scoped>
.user-container {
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
.user-container {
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
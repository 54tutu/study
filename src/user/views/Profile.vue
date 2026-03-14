<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const store = useStore()
const router = useRouter()

// 跳转到首页
const goToHome = () => {
  router.push('/user/home')
}

// 个人信息
const userInfo = ref({})
// 修改密码表单
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})
// 修改密码对话框
const passwordDialogVisible = ref(false)

// 加载个人信息
const loadUserInfo = () => {
  // 从store中获取用户信息
  userInfo.value = store.getters.getUser
}

// 打开修改密码对话框
const openPasswordDialog = () => {
  passwordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  }
  passwordDialogVisible.value = true
}

// 提交修改密码
const submitPassword = () => {
  if (!passwordForm.value.oldPassword) {
    showToast('请输入旧密码')
    return
  }
  if (!passwordForm.value.newPassword) {
    showToast('请输入新密码')
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    showToast('两次输入的密码不一致')
    return
  }
  
  // 模拟提交
  showToast('密码修改成功')
  passwordDialogVisible.value = false
}

// 退出登录
const logout = () => {
  store.dispatch('logout')
  showToast('退出登录成功')
  router.push('/user/login')
}

onMounted(() => {
  // 检查登录状态
  if (!store.getters.getLoggedIn) {
    showToast('请先登录')
    router.push('/user/login')
    return
  }
  // 加载个人信息
  loadUserInfo()
})
</script>

<template>
  <div class="profile-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-left">
        <button class="home-btn" @click="goToHome">首页</button>
        <h1>个人中心</h1>
      </div>
      <div class="user-info">
        <span>{{ store.getters.getUser.name }}</span>
        <button class="logout-btn" @click="logout">退出</button>
      </div>
    </div>
    
    <div class="content">
      <!-- 个人信息卡片 -->
      <div class="profile-card">
        <div class="avatar">
          <span>{{ userInfo.name ? userInfo.name.charAt(0) : '用' }}</span>
        </div>
        <div class="user-info">
          <h2>{{ userInfo.name || '未设置' }}</h2>
          <p>{{ userInfo.username || '未设置' }}</p>
        </div>
      </div>
      
      <!-- 功能列表 -->
      <div class="function-list">
        <div class="function-item">
          <span class="function-icon">📞</span>
          <span class="function-name">手机号</span>
          <span class="function-value">{{ userInfo.phone || '未设置' }}</span>
        </div>
        <div class="function-item">
          <span class="function-icon">📧</span>
          <span class="function-name">邮箱</span>
          <span class="function-value">{{ userInfo.email || '未设置' }}</span>
        </div>
        <div class="function-item" @click="openPasswordDialog">
          <span class="function-icon">🔒</span>
          <span class="function-name">修改密码</span>
          <span class="function-arrow">›</span>
        </div>
        <div class="function-item" @click="logout">
          <span class="function-icon">🚪</span>
          <span class="function-name">退出登录</span>
          <span class="function-arrow">›</span>
        </div>
      </div>
    </div>
    
    <!-- 修改密码对话框 -->
    <div class="password-dialog" v-if="passwordDialogVisible">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3>修改密码</h3>
          <button class="close-btn" @click="passwordDialogVisible = false">×</button>
        </div>
        <div class="dialog-body">
          <div class="form-item">
            <label>旧密码</label>
            <input v-model="passwordForm.oldPassword" type="password" placeholder="请输入旧密码" />
          </div>
          <div class="form-item">
            <label>新密码</label>
            <input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" />
          </div>
          <div class="form-item">
            <label>确认密码</label>
            <input v-model="passwordForm.confirmPassword" type="password" placeholder="请确认新密码" />
          </div>
        </div>
        <div class="dialog-footer">
          <button class="cancel-btn" @click="passwordDialogVisible = false">取消</button>
          <button class="submit-btn" @click="submitPassword">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-container {
  min-height: 100vh;
  background-color: var(--background-light);
  padding-bottom: 20px;
  width: 100%;
}

.content {
  max-width: 800px;
  margin: 0 auto;
  padding: 16px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: var(--primary-color);
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  box-sizing: border-box;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.home-btn {
  padding: 4px 10px;
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.home-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.header h1 {
  font-size: 18px;
  font-weight: bold;
  font-family: var(--font-family);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  font-family: var(--font-family);
}

.logout-btn {
  padding: 4px 10px;
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.logout-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

.profile-card {
  display: flex;
  align-items: center;
  background-color: #fff;
  padding: 20px;
  margin: 0 0 16px 0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(255, 122, 69, 0.1);
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  font-weight: bold;
  margin-right: 16px;
}

.user-info h2 {
  font-size: 18px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 4px;
  font-family: var(--font-family);
}

.user-info p {
  font-size: 14px;
  color: var(--text-secondary);
  font-family: var(--font-family);
}

.function-list {
  background-color: #fff;
  margin: 0;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(255, 122, 69, 0.1);
}

.function-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
}

.function-item:last-child {
  border-bottom: none;
}

.function-icon {
  font-size: 20px;
  margin-right: 12px;
}

.function-name {
  flex: 1;
  font-size: 14px;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.function-value {
  font-size: 14px;
  color: var(--text-secondary);
  margin-right: 8px;
  font-family: var(--font-family);
}

.function-arrow {
  font-size: 18px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.password-dialog {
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
  max-width: 400px;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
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

.form-item input {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 14px;
  font-family: var(--font-family);
  color: var(--text-primary);
  background-color: var(--background-light);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px;
  border-top: 1px solid var(--border-color);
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
</style>
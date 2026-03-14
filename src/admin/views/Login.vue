<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import { login } from '../../api/user'

const router = useRouter()
const store = useStore()

const username = ref('')
const password = ref('')
const loading = ref(false)

const handleLogin = async () => {
  if (!username.value) {
    ElMessage.error('请输入用户名')
    return
  }
  if (!password.value) {
    ElMessage.error('请输入密码')
    return
  }
  
  console.log('开始登录，用户名:', username.value, '密码:', password.value)
  loading.value = true
  try {
    console.log('发送登录请求...')
    const response = await login(username.value, password.value)
    console.log('登录请求成功，响应:', response)
    store.dispatch('login', { user: response.user, token: response.token })
    ElMessage.success('登录成功')
    router.push('/admin/dashboard')
  } catch (error) {
    ElMessage.error('登录失败，请检查用户名和密码')
    console.error('登录失败:', error)
    console.error('错误详情:', error.response)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-form">
      <h2>智服暖万家系统平台 - 管理端</h2>
      <el-form :model="{ username, password }" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="username" placeholder="请输入用户名" style="width: 100%" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="password" type="password" placeholder="请输入密码" style="width: 100%" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" :loading="loading" style="width: 100%; height: 40px; font-size: 16px">
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #f8f9fa;
  overflow: hidden;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  position: relative;
  background-image: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.login-form {
  width: 90%;
  max-width: 500px;
  padding: 50px;
  background-color: var(--background-light);
  border-radius: 16px;
  box-shadow: var(--shadow-heavy);
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.login-form:hover {
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  transform: translateY(-8px);
  border-color: var(--primary-color);
}

.login-form h2 {
  text-align: center;
  margin-bottom: 40px;
  color: var(--primary-color);
  font-size: 28px;
  font-weight: 700;
  word-wrap: break-word;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.025em;
}

/* 表单样式优化 */
.el-form-item {
  margin-bottom: 25px;
  width: 100%;
  box-sizing: border-box;
}

.el-form-item__label {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-secondary);
  word-wrap: break-word;
  font-family: 'Inter', sans-serif;
}

.el-input {
  height: 48px;
  font-size: 16px;
  width: 100%;
  box-sizing: border-box;
}

.el-input__wrapper {
  border-radius: 8px;
  box-shadow: var(--shadow-light);
  width: 100%;
  box-sizing: border-box;
  background-color: var(--background-light) !important;
  border: 1px solid var(--border-color) !important;
}

.el-input__wrapper.is-focus {
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1) !important;
  border-color: var(--primary-color) !important;
}

.el-input__inner {
  color: var(--text-primary) !important;
  font-family: 'Inter', sans-serif;
}

.el-button--primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 600;
  transition: all 0.3s ease;
  width: 100%;
  box-sizing: border-box;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.el-button--primary:hover {
  background-color: var(--primary-hover);
  border-color: var(--primary-hover);
  box-shadow: var(--shadow-medium);
  color: white;
  transform: translateY(-1px);
}

/* 响应式设计 - 针对14寸笔记本电脑 */
@media screen and (min-width: 1024px) and (max-width: 1440px) {
  .login-form {
    width: 90%;
    max-width: 600px;
    padding: 60px;
  }
  
  .login-form h2 {
    font-size: 32px;
  }
  
  .el-form-item {
    margin-bottom: 30px;
  }
  
  .el-input {
    height: 52px;
    font-size: 18px;
  }
  
  .el-button--primary {
    height: 52px;
    font-size: 20px;
  }
}

/* 针对1366x768分辨率的14寸笔记本 */
@media screen and (width: 1366px) and (height: 768px) {
  .login-form {
    width: 95%;
    max-width: 650px;
    padding: 55px;
  }
}

/* 针对1920x1080分辨率的14寸笔记本 */
@media screen and (width: 1920px) and (height: 1080px) {
  .login-form {
    width: 85%;
    max-width: 700px;
    padding: 65px;
  }
  
  .login-form h2 {
    font-size: 36px;
  }
}

/* 针对浏览器缩放的响应式设计 */
@media screen and (max-width: 1023px) {
  .login-form {
    width: 95%;
    max-width: 480px;
    padding: 40px;
  }
}

@media screen and (max-width: 767px) {
  .login-form {
    width: 98%;
    max-width: 400px;
    padding: 35px;
  }
  
  .login-form h2 {
    font-size: 24px;
    margin-bottom: 30px;
  }
  
  .el-form-item {
    margin-bottom: 20px;
  }
  
  .el-input {
    height: 44px;
    font-size: 14px;
  }
  
  .el-button--primary {
    height: 44px;
    font-size: 16px;
  }
}

/* 额外的动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.login-form {
  animation: fadeIn 0.8s ease-out;
}

/* 全局样式重置，确保无边距 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  overflow: hidden;
  min-height: 100vh;
  min-width: 100vw;
  overflow-x: hidden;
  background-color: var(--background-dark);
}

/* 确保在任何缩放级别下都保持居中 */
@media screen and (any-pointer: fine) {
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
  }
}

/* 针对不同屏幕比例的适配 */
@media screen and (aspect-ratio: 16/9) {
  .login-form {
    max-width: 550px;
  }
}

@media screen and (aspect-ratio: 16/10) {
  .login-form {
    max-width: 520px;
  }
}

@media screen and (aspect-ratio: 4/3) {
  .login-form {
    max-width: 480px;
  }
}

/* 确保表单内部元素不会导致水平溢出 */
.el-form {
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
}

/* 防止输入框内容导致水平溢出 */
.el-input__inner {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 加载动画 */
.el-button--loading .el-icon-loading {
  color: white !important;
}
</style>
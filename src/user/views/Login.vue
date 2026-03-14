<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { showToast } from 'vant'
import { login as apiLogin, register as apiRegister } from '../../api/user'
import { getCommunityList, getBuildingList } from '../../api/community'

const router = useRouter()
const store = useStore()

// 切换登录/注册模式
const isLoginMode = ref(true)
const loading = ref(false)

// 登录表单
const loginForm = ref({
  username: 'user',
  password: '123456'
})

// 注册表单
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  name: '',
  phone: '',
  email: '',
  communityId: '',
  buildingId: '',
  unit: '',
  floor: '',
  room: ''
})

// 社区和楼栋列表
const communities = ref([])
const buildings = ref([])

// 加载社区列表
const loadCommunities = async () => {
  try {
    const response = await getCommunityList(1, 100, '', '', '')
    communities.value = response.communityList
  } catch (error) {
    console.error('获取社区列表失败:', error)
    showToast('获取社区列表失败')
  }
}

// 加载楼栋列表
const loadBuildings = async (communityId) => {
  try {
    if (communityId) {
      const response = await getBuildingList(communityId)
      buildings.value = response.buildingList
    } else {
      buildings.value = []
    }
  } catch (error) {
    console.error('获取楼栋列表失败:', error)
    showToast('获取楼栋列表失败')
  }
}

// 处理登录
const handleLogin = () => {
  if (!loginForm.value.username) {
    showToast('请输入用户名')
    return
  }
  if (!loginForm.value.password) {
    showToast('请输入密码')
    return
  }
  
  loading.value = true
  // 真实登录请求
  apiLogin(loginForm.value.username, loginForm.value.password)
    .then(response => {
      console.log('登录成功，响应:', response)
      store.dispatch('login', { user: response.user, token: response.token })
      showToast('登录成功')
      router.push('/user/home')
    })
    .catch(error => {
      console.error('登录失败:', error)
      console.error('错误详情:', error.response)
      showToast('登录失败，请检查用户名和密码')
    })
    .finally(() => {
      loading.value = false
    })
}

// 处理注册
const handleRegister = () => {
  // 表单验证
  if (!registerForm.value.username) {
    showToast('请输入用户名')
    return
  }
  if (!registerForm.value.password) {
    showToast('请输入密码')
    return
  }
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    showToast('两次输入的密码不一致')
    return
  }
  if (!registerForm.value.name) {
    showToast('请输入姓名')
    return
  }
  if (!registerForm.value.phone) {
    showToast('请输入手机号')
    return
  }
  if (!registerForm.value.communityId) {
    showToast('请选择社区')
    return
  }
  if (!registerForm.value.buildingId) {
    showToast('请选择楼栋')
    return
  }
  if (!registerForm.value.unit) {
    showToast('请输入单元')
    return
  }
  if (!registerForm.value.floor) {
    showToast('请输入楼层')
    return
  }
  if (!registerForm.value.room) {
    showToast('请输入房号')
    return
  }
  
  loading.value = true
  // 真实注册请求
  apiRegister(registerForm.value)
    .then(response => {
      console.log('注册成功，响应:', response)
      store.dispatch('login', { user: response.user, token: response.token })
      showToast('注册成功')
      router.push('/user/home')
    })
    .catch(error => {
      console.error('注册失败:', error)
      console.error('错误详情:', error.response)
      showToast('注册失败，请稍后重试')
    })
    .finally(() => {
      loading.value = false
    })
}

// 切换模式
const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value
}

onMounted(() => {
  // 加载社区列表
  loadCommunities()
})
</script>

<template>
  <div class="login-container">
    <div class="login-form">
      <h2>智服暖万家系统平台</h2>
      
      <!-- 登录模式 -->
      <div v-if="isLoginMode">
        <div class="form-item">
          <input v-model="loginForm.username" type="text" placeholder="请输入用户名" />
        </div>
        <div class="form-item">
          <input v-model="loginForm.password" type="password" placeholder="请输入密码" />
        </div>
        <button class="login-btn" @click="handleLogin" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
        <div class="mode-toggle">
          <span>还没有账号？</span>
          <a href="javascript:void(0)" @click="toggleMode">立即注册</a>
        </div>
      </div>
      
      <!-- 注册模式 -->
      <div v-else>
        <div class="form-item">
          <input v-model="registerForm.username" type="text" placeholder="请输入用户名" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.password" type="password" placeholder="请输入密码" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.confirmPassword" type="password" placeholder="请确认密码" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.name" type="text" placeholder="请输入姓名" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.phone" type="tel" placeholder="请输入手机号" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.email" type="email" placeholder="请输入邮箱" />
        </div>
        <div class="form-item">
          <select v-model="registerForm.communityId" @change="loadBuildings(registerForm.communityId)" placeholder="请选择社区">
            <option value="">请选择社区</option>
            <option v-for="community in communities" :key="community.id" :value="community.id">{{ community.name }}</option>
          </select>
        </div>
        <div class="form-item">
          <select v-model="registerForm.buildingId" placeholder="请选择楼栋">
            <option value="">请选择楼栋</option>
            <option v-for="building in buildings" :key="building.id" :value="building.id">{{ building.name }}</option>
          </select>
        </div>
        <div class="form-item">
          <input v-model="registerForm.unit" type="number" placeholder="请输入单元" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.floor" type="number" placeholder="请输入楼层" />
        </div>
        <div class="form-item">
          <input v-model="registerForm.room" type="text" placeholder="请输入房号" />
        </div>
        <button class="login-btn" @click="handleRegister" :disabled="loading">
          {{ loading ? '注册中...' : '注册' }}
        </button>
        <div class="mode-toggle">
          <span>已有账号？</span>
          <a href="javascript:void(0)" @click="toggleMode">立即登录</a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 20px;
  position: relative;
  background-image: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.login-form {
  width: 100%;
  max-width: 400px;
  padding: 40px 30px;
  background-color: var(--background-light);
  border-radius: 12px;
  box-shadow: var(--shadow-heavy);
  position: relative;
  z-index: 2;
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.login-form:hover {
  box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.15);
  border-color: var(--primary-color);
  transform: translateY(-5px);
}

.login-form h2 {
  text-align: center;
  margin-bottom: 30px;
  color: var(--primary-color);
  font-size: 24px;
  font-weight: 700;
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.025em;
}

.form-item {
  margin-bottom: 24px;
}

.form-item input {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s ease;
  background-color: var(--background-light);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.form-item input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.login-btn {
  width: 100%;
  padding: 14px;
  background-color: var(--primary-color);
  color: white;
  border: 1px solid var(--primary-color);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.login-btn:hover {
  background-color: var(--primary-hover);
  border-color: var(--primary-hover);
  box-shadow: var(--shadow-medium);
  transform: translateY(-2px);
}

.login-btn:disabled {
  background-color: #e9ecef;
  color: #6c757d;
  border-color: #dee2e6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 加载动画 */
.login-btn:disabled::after {
  content: '';
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #dee2e6;
  border-radius: 50%;
  border-top-color: var(--primary-color);
  animation: spin 1s ease-in-out infinite;
  margin-left: 8px;
  vertical-align: middle;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 切换模式链接 */
.mode-toggle {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
  font-family: 'Inter', sans-serif;
}

.mode-toggle a {
  color: var(--primary-color);
  text-decoration: none;
  margin-left: 5px;
  font-weight: 500;
  transition: color 0.3s ease;
}

.mode-toggle a:hover {
  color: var(--primary-hover);
  text-decoration: underline;
}

/* 选择框样式 */
.form-item select {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s ease;
  background-color: var(--background-light);
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
  background-size: 16px;
}

.form-item select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-form {
    padding: 30px 20px;
  }
  
  .login-form h2 {
    font-size: 20px;
    margin-bottom: 20px;
  }
  
  .form-item {
    margin-bottom: 20px;
  }
  
  .form-item input,
  .form-item select {
    padding: 12px 14px;
    font-size: 14px;
  }
  
  .login-btn {
    padding: 12px;
    font-size: 15px;
  }
}
</style>
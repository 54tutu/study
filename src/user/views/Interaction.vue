<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { ElMessage, ElPagination, ElCard, ElButton, ElInput, ElDialog, ElForm, ElFormItem, ElSelect, ElOption, ElAvatar, ElIcon, ElRadio, ElRadioGroup } from 'element-plus'
import { Star, ChatDotRound, More, Warning } from '@element-plus/icons-vue'
import { showToast } from 'vant'
import { getInteractionList, addInteraction, likeInteraction as apiLikeInteraction, addComment as apiAddComment, getCommentList } from '../../api/interaction'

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

// 互动列表
const interactionList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 搜索关键词
const keyword = ref('')
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('发布动态')
// 表单数据
const form = ref({
  id: '',
  content: '',
  type: 1
})
// 表单验证规则
const rules = {
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

// 举报相关
const reportVisible = ref(false)
const currentReportInteraction = ref(null)
const reportReason = ref('')
const reportOtherReason = ref('')
const reportRules = {
  reason: [{ required: true, message: '请选择举报原因', trigger: 'change' }]
}

// 举报原因选项
const reportReasons = [
  { label: '侵犯权益', value: '侵犯权益' },
  { label: '色情低俗', value: '色情低俗' },
  { label: '违法犯罪', value: '违法犯罪' },
  { label: '政治敏感', value: '政治敏感' },
  { label: '违规营销', value: '违规营销' },
  { label: '不实信息', value: '不实信息' },
  { label: '网络暴力', value: '网络暴力' },
  { label: '其他原因', value: '其他原因' }
]

// 加载互动列表
const loadInteractionList = () => {
  getInteractionList(currentPage.value, pageSize.value, keyword.value)
    .then(response => {
      console.log('获取互动列表成功:', response)
      // 转换数据格式，添加用户信息和评论列表
      interactionList.value = (response.interactionList || []).map(interaction => ({
        ...interaction,
        // 暂时使用固定的用户信息，后续会从后端获取
        userName: interaction.userName || '用户' + interaction.userId,
        userAvatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
        commentList: [],
        showComments: false, // 评论显示状态，默认折叠
        showAllComments: false, // 是否显示全部评论，默认只显示前 3 条
        isLiked: interaction.isLiked || false // 点赞状态，默认为 false
      }))
      total.value = response.total || 0
      // 加载保存的评论显示状态
      loadCommentState()
    })
    .catch(error => {
      console.error('获取互动列表失败:', error)
      ElMessage.error('获取互动列表失败')
      interactionList.value = []
      total.value = 0
    })
}

// 打开发布动态对话框
const openAddDialog = () => {
  dialogTitle.value = '发布动态'
  form.value = {
    id: '',
    content: '',
    type: 1
  }
  dialogVisible.value = true
}

// 保存互动
const saveInteraction = () => {
  const interactionData = {
    userId: store.getters.getUser.id,
    content: form.value.content,
    type: form.value.type,
    likes: 0,
    comments: 0
  }
  
  addInteraction(interactionData)
    .then(response => {
      console.log('发布互动成功:', response)
      ElMessage.success('发布成功')
      dialogVisible.value = false
      loadInteractionList()
    })
    .catch(error => {
      console.error('发布互动失败:', error)
      ElMessage.error('发布失败，请重试')
    })
}

// 点赞/取消点赞
const likeInteraction = (interaction) => {
  apiLikeInteraction(interaction.id)
    .then(response => {
      console.log('点赞操作成功:', response)
      // 切换点赞状态
      interaction.isLiked = !interaction.isLiked
      // 根据切换后的状态更新点赞数
      if (interaction.isLiked) {
        interaction.likes = (interaction.likes || 0) + 1
        ElMessage.success('点赞成功')
      } else {
        interaction.likes = Math.max(0, (interaction.likes || 0) - 1)
        ElMessage.info('已取消点赞')
      }
    })
    .catch(error => {
      console.error('点赞操作失败:', error)
      ElMessage.error('操作失败，请重试')
    })
}

// 打开举报对话框
const openReportDialog = (interaction) => {
  currentReportInteraction.value = interaction
  reportReason.value = ''
  reportOtherReason.value = ''
  reportVisible.value = true
}

// 提交举报
const submitReport = () => {
  if (!reportReason.value) {
    ElMessage.error('请选择举报原因')
    return
  }
  if (reportReason.value === '其他原因' && !reportOtherReason.value) {
    ElMessage.error('请输入具体举报原因')
    return
  }
  
  const reportData = {
    interactionId: currentReportInteraction.value.id,
    userId: store.getters.getUser.id,
    reason: reportReason.value,
    otherReason: reportReason.value === '其他原因' ? reportOtherReason.value : ''
  }
  
  // 暂时使用模拟的举报成功逻辑，后续需要后端提供 reportInteraction API
  console.log('提交举报数据:', reportData)
  
  // 模拟 API 调用成功
  setTimeout(() => {
    console.log('举报成功')
    ElMessage.success('举报成功，感谢您的反馈')
    reportVisible.value = false
  }, 500)
  
  // 后端 API 可用后，替换为以下代码：
  // reportInteraction(reportData)
  //   .then(response => {
  //     console.log('举报成功:', response)
  //     ElMessage.success('举报成功，感谢您的反馈')
  //     reportVisible.value = false
  //   })
  //   .catch(error => {
  //     console.error('举报失败:', error)
  //     ElMessage.error('举报失败，请重试')
  //   })
}

// 加载评论列表   
const loadComments = (interaction) => {
  console.log('加载评论列表:', interaction.id)
  getCommentList(interaction.id)
    .then(response => {
      console.log('获取评论列表成功:', response)
      // 使用 response.comments，因为后端返回的字段名是 comments
      if (response.comments) {
        console.log('评论数据:', response.comments)
        interaction.commentList = response.comments.map(comment => ({
          ...comment,
          // 暂时使用固定的用户信息，后续会从后端获取
          userName: comment.userName || '用户' + comment.userId,
          userAvatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'
        }))
        // 按时间逆序排序（最新的评论显示在前面）
        interaction.commentList.sort((a, b) => {
          const timeA = new Date(a.createTime).getTime()
          const timeB = new Date(b.createTime).getTime()
          return timeB - timeA
        })
        console.log('处理后的评论数据:', interaction.commentList)
      } else {
        console.error('评论数据格式不正确:', response)
        interaction.commentList = []
      }
    })
    .catch(error => {
      console.error('获取评论列表失败:', error)
      ElMessage.error('获取评论列表失败')
      interaction.commentList = []
    })
}

// 切换评论显示状态
const toggleComments = (interaction) => {
  interaction.showComments = !interaction.showComments
  console.log('切换评论状态:', interaction.id, interaction.showComments)
  // 保存评论显示状态到 localStorage
  saveCommentState()
  // 如果展开评论，加载评论列表
  if (interaction.showComments) {
    loadComments(interaction)
  }
}

// 切换是否显示全部评论
const toggleAllComments = (interaction) => {
  interaction.showAllComments = !interaction.showAllComments
  console.log('切换全部评论显示状态:', interaction.id, interaction.showAllComments)
  // 保存评论显示状态到 localStorage
  saveCommentState()
}

// 保存评论显示状态到 localStorage
const saveCommentState = () => {
  const commentStates = {};
  interactionList.value.forEach(interaction => {
    // 使用 content 作为备用标识，确保即使 id 变化也能找到对应项
    const key = interaction.id || interaction.content.substring(0, 50);
    commentStates[key] = interaction.showComments;
  });
  console.log('保存评论状态:', commentStates)
  localStorage.setItem('commentStates', JSON.stringify(commentStates));
  console.log('localStorage 存储成功:', localStorage.getItem('commentStates'))
}

// 从 localStorage 加载评论显示状态
const loadCommentState = () => {
  console.log('开始加载评论状态')
  const savedStates = localStorage.getItem('commentStates');
  console.log('localStorage 中的状态:', savedStates)
  if (savedStates) {
    try {
      const commentStates = JSON.parse(savedStates);
      console.log('解析后的状态:', commentStates)
      console.log('当前互动列表:', interactionList.value.map(item => item.id))
      interactionList.value.forEach(interaction => {
        // 优先使用 id 匹配，其次使用 content 匹配
        const key = interaction.id || interaction.content.substring(0, 50);
        console.log('检查互动项:', key, commentStates.hasOwnProperty(key))
        if (commentStates.hasOwnProperty(key)) {
          interaction.showComments = commentStates[key];
          console.log('恢复状态:', key, interaction.showComments)
        }
      });
    } catch (error) {
      console.error('加载评论状态失败:', error);
    }
  } else {
    console.log('localStorage 中无保存的状态')
  }
}

// 评论
const commentVisible = ref(false)
const currentInteraction = ref(null)
const commentContent = ref('')

const openCommentDialog = (interaction) => {
  currentInteraction.value = interaction
  commentVisible.value = true
  commentContent.value = ''
}

const saveComment = () => {
  if (!commentContent.value) {
    ElMessage.error('请输入评论内容')
    return
  }
  
  const commentData = {
    interactionId: currentInteraction.value.id,
    userId: store.getters.getUser.id,
    content: commentContent.value
  }
  
  apiAddComment(commentData)
    .then(response => {
      console.log('评论成功:', response)
      const newComment = {
        id: response.id,
        userId: store.getters.getUser.id,
        userName: store.getters.getUser.name || '我',
        userAvatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
        content: commentContent.value,
        createTime: new Date().toLocaleString()
      }
      currentInteraction.value.commentList.push(newComment)
      currentInteraction.value.comments++
      commentVisible.value = false
      ElMessage.success('评论成功')
    })
    .catch(error => {
      console.error('评论失败:', error)
      ElMessage.error('评论失败，请重试')
    })
}

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size
  loadInteractionList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadInteractionList()
}

// 获取互动类型名称
const getInteractionType = (type) => {
  const types = {
    1: '分享',
    2: '求助',
    3: '其他'
  }
  return types[type] || '未知'
}

onMounted(() => {
  // 加载互动列表
  loadInteractionList()
})
</script>

<template>
  <div class="interaction-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-left">
        <button class="home-btn" @click="goToHome">首页</button>
        <h1>智服暖万家系统平台</h1>
      </div>
      <div class="user-info">
        <span>{{ store.getters.getUser.name }}</span>
        <button class="logout-btn" @click="handleLogout">退出</button>
      </div>
    </div>
    
    <div class="content">
      <div class="page-header">
        <h2>社区互动</h2>
        <div class="header-actions">
          <el-input v-model="keyword" placeholder="搜索内容" style="width: 300px; margin-right: 10px" />
          <el-button type="primary" @click="openAddDialog">发布动态</el-button>
        </div>
      </div>
      
      <div class="interaction-list">
        <el-card v-for="interaction in interactionList" :key="interaction.id" class="interaction-card">
          <div class="interaction-header">
            <el-avatar :src="interaction.userAvatar" size="48" />
            <div class="user-info">
              <div class="user-name">{{ interaction.userName }}</div>
              <div class="interaction-meta">
                <span class="interaction-type">{{ getInteractionType(interaction.type) }}</span>
                <span class="create-time">{{ interaction.createTime }}</span>
              </div>
            </div>
          </div>
          
          <div class="interaction-content">
            {{ interaction.content }}
          </div>
          
          <div class="interaction-footer">
            <div class="interaction-actions">
              <el-button 
                type="link" 
                @click="likeInteraction(interaction)" 
                class="action-button"
                :class="{ 'liked': interaction.isLiked }"
              >
                <el-icon :class="{ 'liked-icon': interaction.isLiked }">
                  <Star />
                </el-icon>
                <span>{{ interaction.likes }}</span>
              </el-button>
              <el-button type="link" @click="openCommentDialog(interaction)" class="action-button">
                <el-icon><ChatDotRound /></el-icon>
                <span>{{ interaction.comments }}</span>
              </el-button>
              <el-button type="link" @click="toggleComments(interaction)" class="action-button">
                <el-icon><More /></el-icon>
              </el-button>
              <!-- 举报按钮 -->
              <el-button 
                type="link" 
                @click="openReportDialog(interaction)" 
                class="action-button report-button"
              >
                <el-icon class="report-icon">
                  <Warning />
                </el-icon>
                <span>举报</span>
              </el-button>
            </div>
          </div>
          
          <div v-if="interaction.commentList.length > 0 && interaction.showComments" class="comment-list">
            <div class="comment-item" v-for="comment in (interaction.showAllComments ? interaction.commentList : interaction.commentList.slice(0, 3))" :key="comment.id">
              <div class="comment-header">
                <img :src="comment.userAvatar" class="comment-avatar" />
                <div class="comment-info">
                  <div class="comment-author">{{ comment.userName }}</div>
                  <div class="comment-time">{{ comment.createTime }}</div>
                </div>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
            </div>
            <div v-if="interaction.commentList.length > 3" class="comment-more">
              <button class="more-btn" @click="toggleAllComments(interaction)">
                {{ interaction.showAllComments ? '收起' : '查看更多' }}
              </button>
            </div>
          </div>
        </el-card>
        <div v-if="interactionList.length === 0" class="empty-interaction">
          <div class="empty-icon">🤝</div>
          <div class="empty-text">暂无互动内容</div>
          <div class="empty-subtext">快来发布第一条动态吧！</div>
        </div>
      </div>
      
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
    </div>
    
    <!-- 发布动态对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" label-width="100px">
        <el-form-item label="动态类型">
          <el-select v-model="form.type" placeholder="请选择类型">
            <el-option label="分享" :value="1" />
            <el-option label="求助" :value="2" />
            <el-option label="其他" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" rows="4" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveInteraction">发布</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 评论对话框 -->
    <el-dialog v-model="commentVisible" title="发表评论" width="500px">
      <el-form :model="{ comment: commentContent }" label-width="100px">
        <el-form-item label="评论内容">
          <el-input v-model="commentContent" type="textarea" rows="4" placeholder="请输入评论内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="commentVisible = false">取消</el-button>
          <el-button type="primary" @click="saveComment">发表</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 举报对话框 -->
    <el-dialog v-model="reportVisible" title="举报该内容" width="500px">
      <el-form :model="{ reason: reportReason, otherReason: reportOtherReason }" label-width="100px">
        <el-form-item label="举报原因" prop="reason">
          <el-radio-group v-model="reportReason">
            <div v-for="reason in reportReasons" :key="reason.value" class="report-option">
              <el-radio :label="reason.value">{{ reason.label }}</el-radio>
              <el-input 
                v-if="reason.value === '其他原因' && reportReason === '其他原因'" 
                v-model="reportOtherReason" 
                placeholder="请输入具体原因" 
                style="width: 200px; margin-left: 10px"
              />
            </div>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reportVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReport">确认举报</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.interaction-container {
  min-height: 100vh;
  background-color: var(--background-light);
  padding-bottom: 20px;
  width: 100%;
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
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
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

.content {
  padding: 16px;
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 20px;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.header-actions {
  display: flex;
  align-items: center;
}

.interaction-list {
  margin-bottom: 20px;
}

.interaction-card {
  margin-bottom: 20px;
  transition: all 0.3s;
}

.interaction-card:hover {
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-5px);
}

.interaction-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.user-info {
  margin-left: 15px;
  flex: 1;
}

.user-name {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 5px;
  font-family: var(--font-family);
}

.interaction-meta {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.interaction-type {
  background-color: rgba(255, 122, 69, 0.1);
  color: var(--primary-color);
  padding: 2px 8px;
  border-radius: 10px;
  margin-right: 10px;
  font-family: var(--font-family);
}

.interaction-content {
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-secondary);
  margin-bottom: 15px;
  word-break: break-word;
  font-family: var(--font-family);
}

.interaction-footer {
  border-top: 1px solid var(--border-color);
  padding-top: 10px;
  margin-top: 10px;
}

.interaction-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.action-button {
  margin-right: 20px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

.action-button:hover {
  color: var(--primary-color);
}

/* 已点赞状态样式 - 星星变黄 */
.action-button.liked {
  color: #FFD700;
}

.action-button.liked:hover {
  color: #FFD700;
}

.liked-icon {
  color: #FFD700;
  fill: #FFD700;
}

/* 举报按钮样式 */
.report-button {
  color: #F56C6C;
}

.report-button:hover {
  color: #F56C6C;
}

.report-icon {
  color: #F56C6C;
}

/* 举报选项样式 */
.report-option {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.comment-list {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}

.comment-item {
  margin-bottom: 15px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.comment-header {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.comment-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  margin-right: 10px;
}

.comment-info {
  flex: 1;
}

.comment-author {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  font-family: var(--font-family);
}

.comment-time {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
  font-family: var(--font-family);
}

.comment-content {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.4;
  font-family: var(--font-family);
}

.comment-more {
  text-align: center;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #ebeef5;
}

.more-btn {
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: 14px;
  cursor: pointer;
  padding: 4px 12px;
  border-radius: 4px;
  transition: all 0.3s;
  font-family: var(--font-family);
}

.more-btn:hover {
  background-color: rgba(255, 122, 69, 0.1);
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}

.empty-interaction {
  text-align: center;
  padding: 60px 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 8px;
  font-family: var(--font-family);
}

.empty-subtext {
  font-size: 14px;
  color: var(--text-muted);
  font-family: var(--font-family);
}

@media screen and (max-width: 768px) {
  .content {
    padding: 10px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .header-actions {
    margin-top: 10px;
    width: 100%;
  }
  
  .header-actions .el-input {
    flex: 1;
  }
  
  .interaction-actions {
    flex-wrap: wrap;
  }
  
  .action-button {
    margin-right: 10px;
    margin-bottom: 5px;
  }
}
</style>
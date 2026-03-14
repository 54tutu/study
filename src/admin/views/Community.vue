<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox, ElPagination, ElTable, ElTableColumn, ElButton, ElDialog, ElForm, ElFormItem, ElInput, ElInputNumber, ElSelect, ElOption } from 'element-plus'
import AdminLayout from '../components/AdminLayout.vue'
import { getCommunityList, addCommunity, editCommunity, deleteCommunity as deleteCommunityApi } from '../../api/community'

const store = useStore()

// 社区列表
const communityList = ref([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 搜索关键词
const keyword = ref('')
// 省市区筛选
const provinceFilter = ref('')
const cityFilter = ref('')
// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('添加社区')
// 表单数据
const form = ref({
  id: '',
  name: '',
  address: '',
  province: '',
  city: '',
  population: 0,
  description: '',
  buildings: [
    {
      name: '',
      unitCount: 1,
      floorCount: 1
    }
  ]
})
// 表单验证规则
const rules = {
  name: [{ required: true, message: '请输入社区名称', trigger: 'blur' }],
  address: [{ required: true, message: '请输入社区地址', trigger: 'blur' }],
  province: [{ required: true, message: '请选择省份', trigger: 'blur' }],
  city: [{ required: true, message: '请选择城市', trigger: 'blur' }],
  population: [{ required: true, message: '请输入人口数量', trigger: 'blur' }]
}

// 省份列表
const provinces = ref([
  { value: '北京市', label: '北京市' },
  { value: '上海市', label: '上海市' },
  { value: '广东省', label: '广东省' },
  { value: '浙江省', label: '浙江省' },
  { value: '江苏省', label: '江苏省' },
  { value: '山东省', label: '山东省' },
  { value: '河南省', label: '河南省' },
  { value: '河北省', label: '河北省' }
])

// 根据省份获取城市列表
const getCities = (province) => {
  const cityMap = {
    '北京市': [{ value: '北京市', label: '北京市' }],
    '上海市': [{ value: '上海市', label: '上海市' }],
    '广东省': [{ value: '广州市', label: '广州市' }, { value: '深圳市', label: '深圳市' }],
    '浙江省': [{ value: '杭州市', label: '杭州市' }, { value: '宁波市', label: '宁波市' }],
    '江苏省': [{ value: '南京市', label: '南京市' }, { value: '苏州市', label: '苏州市' }],
    '山东省': [{ value: '济南市', label: '济南市' }, { value: '青岛市', label: '青岛市' }],
    '河南省': [{ value: '郑州市', label: '郑州市' }, { value: '洛阳市', label: '洛阳市' }],
    '河北省': [{ value: '石家庄市', label: '石家庄市' }, { value: '唐山市', label: '唐山市' }]
  }
  return cityMap[province] || []
}

// 当前城市列表
const cities = ref([])

// 省份变化时更新城市列表
const handleProvinceChange = (province) => {
  cities.value = getCities(province)
  form.value.city = ''
}

// 添加楼栋
const addBuilding = () => {
  form.value.buildings.push({
    name: '',
    unitCount: 1,
    floorCount: 1
  })
}

// 删除楼栋
const removeBuilding = (index) => {
  form.value.buildings.splice(index, 1)
}

// 加载社区列表
const loadCommunityList = async () => {
  try {
    const response = await getCommunityList(currentPage.value, pageSize.value, keyword.value, provinceFilter.value, cityFilter.value)
    communityList.value = response.communityList
    total.value = response.total
  } catch (error) {
    console.error('获取社区列表失败:', error)
    ElMessage.error('获取社区列表失败')
  }
}

// 打开添加社区对话框
const openAddDialog = () => {
  dialogTitle.value = '添加社区'
  form.value = {
    id: '',
    name: '',
    address: '',
    province: '',
    city: '',
    population: 0,
    description: '',
    buildings: [
      {
        name: '',
        unitCount: 1,
        floorCount: 1
      }
    ]
  }
  dialogVisible.value = true
}

// 打开编辑社区对话框
const openEditDialog = (community) => {
  dialogTitle.value = '编辑社区'
  form.value = { ...community }
  dialogVisible.value = true
}

// 保存社区
const saveCommunity = async () => {
  try {
    if (form.value.id) {
      // 编辑社区
      await editCommunity(form.value)
      ElMessage.success('编辑成功')
    } else {
      // 添加社区
      await addCommunity(form.value)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadCommunityList()
  } catch (error) {
    console.error('保存社区失败:', error)
    ElMessage.error('保存社区失败')
  }
}

// 删除社区
const deleteCommunity = (community) => {
  ElMessageBox.confirm('确定要删除该社区吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteCommunityApi(community.id)
      ElMessage.success('删除成功')
      loadCommunityList()
    } catch (error) {
      console.error('删除社区失败:', error)
      ElMessage.error('删除社区失败')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 分页变化
const handleSizeChange = (size) => {
  pageSize.value = size
  loadCommunityList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  loadCommunityList()
}

onMounted(() => {
  // 加载社区列表
  loadCommunityList()
})
</script>

<template>
  <AdminLayout>
    <div class="community-container">
      <div class="header">
        <h2>社区管理</h2>
        <div class="header-actions">
          <el-input v-model="keyword" placeholder="搜索社区名称" style="width: 300px; margin-right: 10px" />
          <el-select v-model="provinceFilter" placeholder="选择省份" style="width: 150px; margin-right: 10px" @change="loadCommunityList">
            <el-option v-for="province in provinces" :key="province.value" :label="province.label" :value="province.value" />
          </el-select>
          <el-select v-model="cityFilter" placeholder="选择城市" style="width: 150px; margin-right: 10px" @change="loadCommunityList">
            <el-option v-for="city in getCities(provinceFilter)" :key="city.value" :label="city.label" :value="city.value" />
          </el-select>
          <el-button type="primary" @click="openAddDialog">添加社区</el-button>
        </div>
      </div>
      
      <el-table :data="communityList" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="社区名称" />
        <el-table-column prop="province" label="省份" width="100" />
        <el-table-column prop="city" label="城市" width="100" />
        <el-table-column prop="population" label="人口数量" width="100" />
        <el-table-column prop="address" label="社区地址" />
        <el-table-column prop="description" label="社区描述" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteCommunity(scope.row)">删除</el-button>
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
          <el-form-item label="社区名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入社区名称" />
          </el-form-item>
          <el-form-item label="省份" prop="province">
            <el-select v-model="form.province" placeholder="请选择省份" @change="handleProvinceChange">
              <el-option v-for="province in provinces" :key="province.value" :label="province.label" :value="province.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="城市" prop="city">
            <el-select v-model="form.city" placeholder="请选择城市">
              <el-option v-for="city in cities" :key="city.value" :label="city.label" :value="city.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="人口数量" prop="population">
            <el-input-number v-model="form.population" placeholder="请输入人口数量" :min="0" style="width: 100%" />
          </el-form-item>
          <el-form-item label="社区地址" prop="address">
            <el-input v-model="form.address" placeholder="请输入社区地址" />
          </el-form-item>
          <el-form-item label="社区描述">
            <el-input v-model="form.description" type="textarea" placeholder="请输入社区描述" />
          </el-form-item>
          
          <!-- 楼栋信息 -->
          <el-form-item label="楼栋信息">
            <div v-for="(building, index) in form.buildings" :key="index" class="building-item">
              <div class="building-header">
                <span>楼栋 {{ index + 1 }}</span>
                <el-button type="danger" size="small" @click="removeBuilding(index)" v-if="form.buildings.length > 1">删除</el-button>
              </div>
              <div class="building-form">
                <el-form-item :prop="`buildings.${index}.name`" :rules="[{ required: true, message: '请输入楼栋名称', trigger: 'blur' }]">
                  <el-input v-model="building.name" placeholder="请输入楼栋名称" />
                </el-form-item>
                <el-form-item :prop="`buildings.${index}.unitCount`" :rules="[{ required: true, message: '请输入单元数', trigger: 'blur' }]">
                  <el-input-number v-model="building.unitCount" placeholder="请输入单元数" :min="1" style="width: 100%" />
                </el-form-item>
                <el-form-item :prop="`buildings.${index}.floorCount`" :rules="[{ required: true, message: '请输入楼层数', trigger: 'blur' }]">
                  <el-input-number v-model="building.floorCount" placeholder="请输入楼层数" :min="1" style="width: 100%" />
                </el-form-item>
              </div>
            </div>
            <el-button type="primary" size="small" @click="addBuilding">添加楼栋</el-button>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveCommunity">确定</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </AdminLayout>
</template>

<style scoped>
.community-container {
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
.community-container {
  display: flex;
  flex-direction: column;
  min-height: 80vh;
}

.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}

/* 楼栋表单样式 */
.building-item {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background-color: var(--background-light);
}

.building-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.building-form {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 15px;
}

@media (max-width: 768px) {
  .building-form {
    grid-template-columns: 1fr;
  }
}
</style>
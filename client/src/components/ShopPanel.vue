<template>
  <div class="shop-container">
    <el-drawer v-model="drawerVisible" title="直播带货" size="600px">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="商品列表" name="products">
          <div v-if="isHost" class="add-product">
            <el-button type="primary" @click="showAddProductDialog" :icon="Plus">
              添加商品
            </el-button>
          </div>

          <div class="products-grid">
            <el-card
              v-for="product in products"
              :key="product.id"
              class="product-card"
              :body-style="{ padding: '0' }"
            >
              <div class="product-image" @click="viewProduct(product)">
                <img v-if="product.image" :src="product.image" :alt="product.name" />
                <div v-else class="no-image">暂无图片</div>
              </div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-description">{{ product.description }}</p>
                <div class="product-meta">
                  <div class="product-price">
                    <span class="price-label">价格:</span>
                    <span class="price-value">¥{{ product.price }}</span>
                  </div>
                  <div class="product-stock">
                    <span class="stock-label">库存:</span>
                    <span class="stock-value">{{ product.stock }}</span>
                  </div>
                  <div class="product-sales">
                    <span class="sales-label">销量:</span>
                    <span class="sales-value">{{ product.sales }}</span>
                  </div>
                </div>
                <div class="product-actions">
                  <el-button
                    v-if="isHost"
                    type="primary"
                    size="small"
                    @click="editProduct(product)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    v-if="!isHost && product.stock > 0"
                    type="success"
                    size="small"
                    @click="buyProduct(product)"
                    :loading="buying"
                  >
                    购买
                  </el-button>
                  <el-button
                    v-if="product.link"
                    type="default"
                    size="small"
                    @click="openLink(product.link)"
                  >
                    查看详情
                  </el-button>
                </div>
              </div>
            </el-card>
            <el-empty v-if="products.length === 0" description="暂无商品" :image-size="60" />
          </div>
        </el-tab-pane>

        <el-tab-pane label="我的订单" name="orders">
          <div class="orders-list">
            <el-card
              v-for="order in orders"
              :key="order.id"
              class="order-card"
            >
              <div class="order-header">
                <div class="order-info">
                  <span class="order-id">订单号: #{{ order.id }}</span>
                  <el-tag :type="getStatusType(order.status)">
                    {{ getStatusText(order.status) }}
                  </el-tag>
                </div>
                <div class="order-time">{{ formatTime(order.created_at) }}</div>
              </div>
              <div class="order-body">
                <div class="product-item">
                  <img v-if="order.product_image" :src="order.product_image" class="product-thumb" />
                  <div class="product-details">
                    <h4>{{ order.product_name }}</h4>
                    <p>数量: {{ order.quantity }}</p>
                    <p class="total-price">总价: ¥{{ order.total_price }}</p>
                  </div>
                </div>
              </div>
              <div class="order-actions">
                <el-button
                  v-if="order.status === 'pending'"
                  type="primary"
                  size="small"
                  @click="payOrder(order)"
                  :loading="paying"
                >
                  支付
                </el-button>
                <el-button
                  v-if="order.status === 'shipped'"
                  type="success"
                  size="small"
                  @click="confirmReceipt(order)"
                >
                  确认收货
                </el-button>
              </div>
            </el-card>
            <el-empty v-if="orders.length === 0" description="暂无订单" :image-size="60" />
          </div>
        </el-tab-pane>

        <el-tab-pane v-if="isHost" label="销售统计" name="sales">
          <div class="sales-stats">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-card class="stat-card">
                  <div class="stat-value">¥{{ sales.total_sales || 0 }}</div>
                  <div class="stat-label">总销售额</div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card class="stat-card">
                  <div class="stat-value">{{ sales.total_orders || 0 }}</div>
                  <div class="stat-label">总订单数</div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card class="stat-card">
                  <div class="stat-value">{{ products.length }}</div>
                  <div class="stat-label">商品数量</div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <el-dialog v-model="addProductVisible" title="添加商品" width="500px">
      <el-form :model="productForm" label-width="80px">
        <el-form-item label="商品名称">
          <el-input v-model="productForm.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入商品描述"
          />
        </el-form-item>
        <el-form-item label="商品图片">
          <el-input v-model="productForm.image" placeholder="请输入图片URL" />
        </el-form-item>
        <el-form-item label="商品价格">
          <el-input-number v-model="productForm.price" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="库存数量">
          <el-input-number v-model="productForm.stock" :min="0" />
        </el-form-item>
        <el-form-item label="商品链接">
          <el-input v-model="productForm.link" placeholder="请输入商品链接" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addProductVisible = false">取消</el-button>
        <el-button type="primary" @click="submitProduct" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="buyProductVisible" title="购买商品" width="400px">
      <div class="buy-product-info">
        <div class="product-preview">
          <img v-if="selectedProduct?.image" :src="selectedProduct.image" :alt="selectedProduct?.name" />
        </div>
        <div class="product-details">
          <h3>{{ selectedProduct?.name }}</h3>
          <p>{{ selectedProduct?.description }}</p>
          <div class="buy-info">
            <div class="info-item">
              <span>价格:</span>
              <span class="price">¥{{ selectedProduct?.price }}</span>
            </div>
            <div class="info-item">
              <span>数量:</span>
              <span>{{ buyQuantity }}</span>
            </div>
            <div class="info-item total">
              <span>总价:</span>
              <span class="total-price">¥{{ (selectedProduct?.price * buyQuantity).toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="buyProductVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmBuy" :loading="buying">
          确认购买
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/user';
import axios from 'axios';

const props = defineProps({
  roomId: {
    type: String,
    required: true
  },
  isHost: {
    type: Boolean,
    default: false
  }
});

const userStore = useUserStore();

const drawerVisible = ref(false);
const activeTab = ref('products');
const products = ref([]);
const orders = ref([]);
const sales = ref({});

const addProductVisible = ref(false);
const buyProductVisible = ref(false);
const selectedProduct = ref(null);
const buyQuantity = ref(1);
const submitting = ref(false);
const buying = ref(false);
const paying = ref(false);

const productForm = ref({
  name: '',
  description: '',
  image: '',
  price: 0,
  stock: 0,
  link: ''
});

const loadProducts = async () => {
  try {
    const response = await axios.get(`/api/shop/rooms/${props.roomId}/products`);
    
    if (response.data.success) {
      products.value = response.data.data;
    }
  } catch (error) {
    console.error('加载商品失败:', error);
  }
};

const loadOrders = async () => {
  try {
    const response = await axios.get('/api/shop/my/orders', {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });
    
    if (response.data.success) {
      orders.value = response.data.data;
    }
  } catch (error) {
    console.error('加载订单失败:', error);
  }
};

const loadSales = async () => {
  if (!props.isHost) return;

  try {
    const response = await axios.get(`/api/shop/rooms/${props.roomId}/sales`);
    
    if (response.data.success) {
      sales.value = response.data.data;
    }
  } catch (error) {
    console.error('加载销售统计失败:', error);
  }
};

const showAddProductDialog = () => {
  productForm.value = {
    name: '',
    description: '',
    image: '',
    price: 0,
    stock: 0,
    link: ''
  };
  addProductVisible.value = true;
};

const submitProduct = async () => {
  if (!productForm.value.name) {
    ElMessage.warning('请输入商品名称');
    return;
  }

  submitting.value = true;
  try {
    const response = await axios.post(`/api/shop/rooms/${props.roomId}/products`, productForm.value, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('商品添加成功');
      addProductVisible.value = false;
      await loadProducts();
    } else {
      ElMessage.error(response.data.message || '添加失败');
    }
  } catch (error) {
    ElMessage.error('添加失败，请重试');
  } finally {
    submitting.value = false;
  }
};

const editProduct = (product) => {
  ElMessage.info('编辑功能待实现');
};

const buyProduct = (product) => {
  selectedProduct.value = product;
  buyQuantity.value = 1;
  buyProductVisible.value = true;
};

const confirmBuy = async () => {
  if (!selectedProduct.value) return;

  buying.value = true;
  try {
    const response = await axios.post(`/api/shop/rooms/${props.roomId}/products/${selectedProduct.value.id}/orders`, {
      quantity: buyQuantity.value
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('购买成功');
      buyProductVisible.value = false;
      await loadOrders();
      await loadProducts();
    } else {
      ElMessage.error(response.data.message || '购买失败');
    }
  } catch (error) {
    ElMessage.error('购买失败，请重试');
  } finally {
    buying.value = false;
  }
};

const viewProduct = (product) => {
  if (product.link) {
    window.open(product.link, '_blank');
  }
};

const openLink = (link) => {
  window.open(link, '_blank');
};

const payOrder = async (order) => {
  paying.value = true;
  try {
    const response = await axios.put(`/api/shop/orders/${order.id}/status`, {
      status: 'paid'
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('支付成功');
      await loadOrders();
    } else {
      ElMessage.error(response.data.message || '支付失败');
    }
  } catch (error) {
    ElMessage.error('支付失败，请重试');
  } finally {
    paying.value = false;
  }
};

const confirmReceipt = async (order) => {
  try {
    await ElMessageBox.confirm('确认已收到商品？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    const response = await axios.put(`/api/shop/orders/${order.id}/status`, {
      status: 'completed'
    }, {
      headers: {
        'Authorization': `Bearer ${userStore.token}`
      }
    });

    if (response.data.success) {
      ElMessage.success('确认成功');
      await loadOrders();
    } else {
      ElMessage.error(response.data.message || '操作失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败，请重试');
    }
  }
};

const getStatusType = (status) => {
  const statusMap = {
    'pending': 'warning',
    'paid': 'primary',
    'shipped': 'success',
    'completed': 'info',
    'cancelled': 'danger'
  };
  return statusMap[status] || 'info';
};

const getStatusText = (status) => {
  const statusMap = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  return statusMap[status] || status;
};

const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const openDrawer = () => {
  drawerVisible.value = true;
  loadProducts();
  loadOrders();
  if (props.isHost) {
    loadSales();
  }
};

defineExpose({
  openDrawer
});

onMounted(() => {
  loadProducts();
});
</script>

<style scoped>
.shop-container {
  display: inline;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 20px;
}

.add-product {
  margin-bottom: 15px;
}

.product-card {
  overflow: hidden;
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.product-image {
  height: 150px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  color: #999;
  font-size: 14px;
}

.product-info {
  padding: 15px;
}

.product-name {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: bold;
}

.product-description {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 10px;
}

.product-price,
.product-stock,
.product-sales {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.price-label,
.stock-label,
.sales-label {
  color: #999;
}

.price-value {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}

.product-actions {
  display: flex;
  gap: 10px;
}

.orders-list {
  max-height: 500px;
  overflow-y: auto;
}

.order-card {
  margin-bottom: 15px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.order-info {
  display: flex;
  gap: 15px;
  align-items: center;
}

.order-id {
  font-weight: bold;
  color: #333;
}

.order-time {
  color: #999;
  font-size: 12px;
}

.order-body {
  padding: 15px;
}

.product-item {
  display: flex;
  gap: 15px;
}

.product-thumb {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.product-details h4 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.product-details p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.total-price {
  font-weight: bold;
  color: #f56c6c;
  font-size: 16px;
}

.order-actions {
  display: flex;
  gap: 10px;
  padding: 15px;
  border-top: 1px solid #eee;
}

.sales-stats {
  padding: 20px 0;
}

.stat-card {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 10px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.buy-product-info {
  display: flex;
  gap: 20px;
}

.product-preview {
  flex: 1;
}

.product-preview img {
  width: 100%;
  border-radius: 8px;
}

.product-details {
  flex: 1;
}

.product-details h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.product-details p {
  margin: 0 0 15px 0;
  color: #666;
  line-height: 1.6;
}

.buy-info {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.info-item.total {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.info-item .price {
  font-weight: bold;
  font-size: 18px;
  color: #f56c6c;
}

.total-price {
  font-weight: bold;
  font-size: 24px;
  color: #f56c6c;
}
</style>

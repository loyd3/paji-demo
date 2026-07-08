<script setup>
import { onMounted, ref } from 'vue';
import { adminApi } from '../../api/index.js';

const orders = ref([]);
const statusMap = { '0': '待付款', '1': '生产中', '2': '已发货', '3': '已完成', '4': '已取消' };

onMounted(load);

async function load() {
  const res = await adminApi.orders();
  orders.value = res.data || [];
}

async function updateStatus(id, status) {
  await adminApi.updateOrderStatus(id, status);
  await load();
}
</script>

<template>
  <div>
    <h1 class="page-title">订单管理</h1>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>订单号</th>
            <th>商品</th>
            <th>规格</th>
            <th>数量</th>
            <th>金额</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in orders" :key="o.orderId">
            <td>{{ o.orderNo }}</td>
            <td>{{ o.productType === 'badge' ? '吧唧' : '立牌' }}</td>
            <td>{{ o.sizeId }}mm</td>
            <td>{{ o.quantity }}</td>
            <td>¥{{ o.totalPrice }}</td>
            <td><span class="badge">{{ statusMap[o.status] || o.status }}</span></td>
            <td>
              <select :value="o.status" @change="updateStatus(o.orderId, $event.target.value)">
                <option value="0">待付款</option>
                <option value="1">生产中</option>
                <option value="2">已发货</option>
                <option value="3">已完成</option>
                <option value="4">已取消</option>
              </select>
            </td>
          </tr>
          <tr v-if="!orders.length">
            <td colspan="7" class="empty">暂无订单，请先在 C 端提交</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page-title { font-size: 1.4rem; margin-bottom: 1.25rem; }
.table-wrap { overflow-x: auto; }
.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface);
  border-radius: 12px;
  overflow: hidden;
  font-size: 0.85rem;
}
.data-table th, .data-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}
.data-table th {
  background: var(--surface-2);
  color: var(--text-muted);
  font-weight: 600;
}
.badge {
  padding: 0.2rem 0.5rem;
  border-radius: 6px;
  background: rgba(167, 139, 250, 0.2);
  font-size: 0.78rem;
}
select {
  padding: 0.3rem 0.5rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
}
.empty { text-align: center; color: var(--text-muted); }
</style>

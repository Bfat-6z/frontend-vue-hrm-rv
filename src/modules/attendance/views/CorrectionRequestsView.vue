<template>
  <div class="correction-requests-page">
    <!-- Page Header -->
    <header class="page-header">
      <div class="page-header__left">
        <nav class="breadcrumb-nav">
          <span class="breadcrumb-item">
            <i class="bi bi-house"></i>
            Trang chủ
          </span>
          <i class="bi bi-chevron-right"></i>
          <span class="breadcrumb-item">Chấm công</span>
          <i class="bi bi-chevron-right"></i>
          <span class="breadcrumb-item active">Yêu cầu điều chỉnh</span>
        </nav>
        <h1 class="page-title">Yêu cầu điều chỉnh chấm công</h1>
        <p class="page-subtitle">
          Quản lý và theo dõi các yêu cầu điều chỉnh thông tin chấm công
        </p>
      </div>
      <div class="page-header__right">
        <button class="btn btn-create" @click="openRequestModal">
          <i class="bi bi-plus-lg"></i>
          <span>Tạo yêu cầu mới</span>
        </button>
      </div>
    </header>

    <!-- Stats Cards -->
    <section class="stats-section">
      <div class="stats-grid">
        <div class="stat-card stat-card--total">
          <div class="stat-card__icon">
            <i class="bi bi-collection"></i>
          </div>
          <div class="stat-card__content">
            <span class="stat-value">{{ stats.total }}</span>
            <span class="stat-label">Tổng yêu cầu</span>
          </div>
        </div>
        
        <div class="stat-card stat-card--pending">
          <div class="stat-card__icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div class="stat-card__content">
            <span class="stat-value">{{ stats.pending }}</span>
            <span class="stat-label">Chờ duyệt</span>
          </div>
        </div>
        
        <div class="stat-card stat-card--approved">
          <div class="stat-card__icon">
            <i class="bi bi-check-circle"></i>
          </div>
          <div class="stat-card__content">
            <span class="stat-value">{{ stats.approved }}</span>
            <span class="stat-label">Đã duyệt</span>
          </div>
        </div>
        
        <div class="stat-card stat-card--rejected">
          <div class="stat-card__icon">
            <i class="bi bi-x-circle"></i>
          </div>
          <div class="stat-card__content">
            <span class="stat-value">{{ stats.rejected }}</span>
            <span class="stat-label">Từ chối</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Filters Section -->
    <section class="filters-section">
      <div class="filters-card">
        <div class="filters-row">
          <!-- Search -->
          <div class="filter-group filter-group--search">
            <div class="search-input-wrapper">
              <i class="bi bi-search"></i>
              <input
                v-model="searchQuery"
                type="text"
                class="search-input"
                placeholder="Tìm kiếm theo tên nhân viên, mã NV..."
              />
              <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">
                <i class="bi bi-x"></i>
              </button>
            </div>
          </div>

          <!-- Status Filter -->
          <div class="filter-group">
            <label class="filter-label">Trạng thái</label>
            <div class="filter-tabs">
              <button
                v-for="tab in statusTabs"
                :key="tab.value"
                class="filter-tab"
                :class="{ active: selectedStatus === tab.value }"
                @click="selectedStatus = tab.value"
              >
                <i :class="tab.icon"></i>
                <span>{{ tab.label }}</span>
                <span class="tab-count">{{ getStatusCount(tab.value) }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="content-section">
      <div class="content-card">
        <div class="content-card__header">
          <div class="header-left">
            <h2 class="card-title">Danh sách yêu cầu</h2>
            <span class="result-count">{{ filteredCorrections.length }} kết quả</span>
          </div>
          <div class="header-right">
            <button class="btn-refresh" @click="handleRefresh" :disabled="loading">
              <i class="bi bi-arrow-clockwise" :class="{ 'spin': loading }"></i>
              <span>Làm mới</span>
            </button>
          </div>
        </div>
        
        <div class="content-card__body">
          <CorrectionList
            :corrections="filteredCorrections"
            :loading="loading"
            :is-admin="isAdmin"
            :loading-items="loadingItems"
            @approve="handleApprove"
            @reject="handleReject"
            @view="handleView"
          />
        </div>
      </div>
    </section>

    <!-- Modals -->
    <CorrectionRequestFormModal
      ref="formModalRef"
      @submit="handleSubmit"
    />

    <CorrectionDetailModal ref="detailModalRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue';
import { useCorrections } from '@/composables/useCorrections';
import { useAuth } from '@/composables/useAuth';
import type { CorrectionRequest, CreateCorrectionData, CorrectionStatus } from '@/types/correction';
import CorrectionList from '@/modules/corrections/components/CorrectionList.vue';
import CorrectionRequestFormModal from '@/modules/corrections/components/CorrectionRequestFormModal.vue';
import CorrectionDetailModal from '@/modules/corrections/components/CorrectionDetailModal.vue';

// Composables
const {
  corrections,
  loading,
  fetchCorrections,
  createCorrection,
  approveCorrection
} = useCorrections();

const { isAdmin } = useAuth();

// Refs
const formModalRef = ref<InstanceType<typeof CorrectionRequestFormModal> | null>(null);
const detailModalRef = ref<InstanceType<typeof CorrectionDetailModal> | null>(null);
const loadingItems = reactive<Record<string, boolean>>({});

// Filters
const searchQuery = ref('');
const selectedStatus = ref<CorrectionStatus | 'all'>('all');

const statusTabs = [
  { value: 'all' as const, label: 'Tất cả', icon: 'bi bi-list' },
  { value: 'pending' as const, label: 'Chờ duyệt', icon: 'bi bi-hourglass-split' },
  { value: 'approved' as const, label: 'Đã duyệt', icon: 'bi bi-check-circle' },
  { value: 'rejected' as const, label: 'Từ chối', icon: 'bi bi-x-circle' }
];

// Computed
const stats = computed(() => ({
  total: corrections.value.length,
  pending: corrections.value.filter(c => c.status === 'pending').length,
  approved: corrections.value.filter(c => c.status === 'approved').length,
  rejected: corrections.value.filter(c => c.status === 'rejected').length
}));

const filteredCorrections = computed(() => {
  let result = corrections.value;

  // Filter by status
  if (selectedStatus.value !== 'all') {
    result = result.filter(c => c.status === selectedStatus.value);
  }

  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim();
    result = result.filter(c =>
      c.employee_name.toLowerCase().includes(query) ||
      c.employee_code.toLowerCase().includes(query) ||
      c.reason.toLowerCase().includes(query)
    );
  }

  return result;
});

// Methods
function getStatusCount(status: CorrectionStatus | 'all'): number {
  if (status === 'all') return corrections.value.length;
  return corrections.value.filter(c => c.status === status).length;
}

function openRequestModal(): void {
  formModalRef.value?.openModal();
}

async function handleRefresh(): Promise<void> {
  await fetchCorrections();
}

async function handleSubmit(data: CreateCorrectionData): Promise<void> {
  const success = await createCorrection(data);
  if (success) {
    await fetchCorrections();
  }
}

async function handleApprove(request: CorrectionRequest): Promise<void> {
  loadingItems[request.id] = true;
  const success = await approveCorrection({
    id: request.id,
    decision: 'approve'
  });
  loadingItems[request.id] = false;
  if (success) {
    await fetchCorrections();
  }
}

async function handleReject(request: CorrectionRequest): Promise<void> {
  loadingItems[request.id] = true;
  const success = await approveCorrection({
    id: request.id,
    decision: 'reject'
  });
  loadingItems[request.id] = false;
  if (success) {
    await fetchCorrections();
  }
}

function handleView(request: CorrectionRequest): void {
  detailModalRef.value?.openModal(request);
}

// Lifecycle
onMounted(() => {
  fetchCorrections();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

// ============================================
// Page Layout
// ============================================
.correction-requests-page {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

// ============================================
// Page Header
// ============================================
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 28px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 20px;
  }

  &__left {
    flex: 1;
  }

  &__right {
    flex-shrink: 0;

    @media (max-width: 768px) {
      width: 100%;
    }
  }
}

.breadcrumb-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;

  .breadcrumb-item {
    font-size: 13px;
    color: $gray-500;
    display: flex;
    align-items: center;
    gap: 6px;

    i.bi-house {
      font-size: 14px;
    }

    &.active {
      color: $gray-800;
      font-weight: 500;
    }
  }

  i.bi-chevron-right {
    font-size: 10px;
    color: $gray-400;
  }
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: $gray-900;
  margin: 0 0 8px 0;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 24px;
  }
}

.page-subtitle {
  font-size: 15px;
  color: $gray-500;
  margin: 0;
  line-height: 1.5;

  @media (max-width: 768px) {
    font-size: 14px;
  }
}

.btn-create {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, $primary 0%, darken($primary, 10%) 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 14px rgba($primary, 0.25);

  i {
    font-size: 18px;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba($primary, 0.35);
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
  }
}

// ============================================
// Stats Section
// ============================================
.stats-section {
  margin-bottom: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border: 1px solid $gray-200;
  border-radius: 12px;
  transition: all 0.2s ease;

  &:hover {
    border-color: $gray-300;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }

  &__icon {
    width: 52px;
    height: 52px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 24px;
    }
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .stat-value {
      font-size: 28px;
      font-weight: 700;
      line-height: 1;
    }

    .stat-label {
      font-size: 13px;
      color: $gray-500;
    }
  }

  &--total {
    .stat-card__icon {
      background: rgba($gray-600, 0.1);
      color: $gray-600;
    }
    .stat-value { color: $gray-800; }
  }

  &--pending {
    .stat-card__icon {
      background: rgba($warning, 0.12);
      color: darken($warning, 10%);
    }
    .stat-value { color: darken($warning, 10%); }
  }

  &--approved {
    .stat-card__icon {
      background: rgba($success, 0.12);
      color: $success;
    }
    .stat-value { color: $success; }
  }

  &--rejected {
    .stat-card__icon {
      background: rgba($danger, 0.12);
      color: $danger;
    }
    .stat-value { color: $danger; }
  }
}

// ============================================
// Filters Section
// ============================================
.filters-section {
  margin-bottom: 24px;
}

.filters-card {
  background: white;
  border: 1px solid $gray-200;
  border-radius: 12px;
  padding: 20px;
}

.filters-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: flex-end;

  @media (max-width: 992px) {
    flex-direction: column;
    align-items: stretch;
  }
}

.filter-group {
  &--search {
    flex: 1;
    min-width: 280px;

    @media (max-width: 992px) {
      min-width: 100%;
    }
  }
}

.filter-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: $gray-600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.search-input-wrapper {
  position: relative;

  i.bi-search {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: $gray-400;
    font-size: 16px;
  }

  .search-input {
    width: 100%;
    padding: 12px 40px 12px 44px;
    border: 1px solid $gray-300;
    border-radius: 10px;
    font-size: 14px;
    transition: all 0.15s ease;

    &::placeholder {
      color: $gray-400;
    }

    &:focus {
      outline: none;
      border-color: $primary;
      box-shadow: 0 0 0 3px rgba($primary, 0.1);
    }
  }

  .search-clear {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    width: 28px;
    height: 28px;
    background: $gray-100;
    border: none;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: $gray-200;
    }

    i {
      font-size: 16px;
      color: $gray-500;
    }
  }
}

.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  background: $gray-50;
  border: 1px solid $gray-200;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: $gray-600;
  cursor: pointer;
  transition: all 0.15s ease;

  i {
    font-size: 14px;
  }

  .tab-count {
    font-size: 11px;
    background: $gray-200;
    padding: 2px 8px;
    border-radius: 10px;
    color: $gray-600;
  }

  &:hover {
    background: $gray-100;
    border-color: $gray-300;
  }

  &.active {
    background: $primary;
    border-color: $primary;
    color: white;

    .tab-count {
      background: rgba(255, 255, 255, 0.25);
      color: white;
    }
  }
}

// ============================================
// Content Section
// ============================================
.content-section {
  margin-bottom: 24px;
}

.content-card {
  background: white;
  border: 1px solid $gray-200;
  border-radius: 12px;
  overflow: hidden;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 24px;
    background: $gray-50;
    border-bottom: 1px solid $gray-200;

    @media (max-width: 576px) {
      flex-direction: column;
      gap: 12px;
      align-items: stretch;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;

      .card-title {
        font-size: 16px;
        font-weight: 600;
        color: $gray-800;
        margin: 0;
      }

      .result-count {
        font-size: 13px;
        color: $gray-500;
        background: $gray-200;
        padding: 4px 10px;
        border-radius: 6px;
      }
    }

    .header-right {
      @media (max-width: 576px) {
        display: flex;
        justify-content: flex-end;
      }
    }
  }

  &__body {
    padding: 24px;

    @media (max-width: 576px) {
      padding: 16px;
    }
  }
}

.btn-refresh {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: white;
  border: 1px solid $gray-300;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: $gray-600;
  cursor: pointer;
  transition: all 0.15s ease;

  i {
    font-size: 14px;
    transition: transform 0.3s ease;

    &.spin {
      animation: spin 1s linear infinite;
    }
  }

  &:hover:not(:disabled) {
    background: $gray-50;
    border-color: $gray-400;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>

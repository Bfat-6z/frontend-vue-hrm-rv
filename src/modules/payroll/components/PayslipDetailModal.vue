<template>
  <div 
    ref="modalRef" 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="payslipDetailLabel" 
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="payslipDetailLabel">Phiếu lương</h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>
        <div class="modal-body">
          <div v-if="payslip" class="payslip-container">
            <!-- Header -->
            <div class="payslip-header">
              <h4>PHIẾU LƯƠNG THÁNG {{ payslip.month }}/{{ payslip.year }}</h4>
              <div class="employee-info">
                <div><strong>Nhân viên:</strong> {{ payslip.employee_name }}</div>
                <div><strong>Mã NV:</strong> {{ payslip.employee_code }}</div>
                <div><strong>Phòng ban:</strong> {{ payslip.department }}</div>
              </div>
            </div>

            <!-- Net Salary Highlight -->
            <div class="net-salary-box">
              <div class="label">Lương thực nhận</div>
              <div class="amount">{{ formatCurrency(payslip.net_salary) }}</div>
            </div>

            <!-- Earnings -->
            <div class="section">
              <h6 class="section-title text-success">
                <i class="bi bi-arrow-up-circle me-2"></i>
                Thu nhập
              </h6>
              <div class="breakdown-item" v-for="item in payslip.earnings" :key="item.label">
                <span>{{ item.label }}</span>
                <span>{{ formatCurrency(item.amount) }}</span>
              </div>
              <div class="breakdown-total">
                <span>Tổng thu nhập</span>
                <span class="text-success">{{ formatCurrency(payslip.total_earnings) }}</span>
              </div>
            </div>

            <!-- Deductions -->
            <div class="section">
              <h6 class="section-title text-danger">
                <i class="bi bi-arrow-down-circle me-2"></i>
                Khấu trừ
              </h6>
              <div class="breakdown-item" v-for="item in payslip.deductions" :key="item.label">
                <span>{{ item.label }}</span>
                <span>{{ formatCurrency(item.amount) }}</span>
              </div>
              <div class="breakdown-total">
                <span>Tổng khấu trừ</span>
                <span class="text-danger">{{ formatCurrency(payslip.total_deductions) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="closeModal">
            Đóng
          </button>
          <button type="button" class="btn btn-outline-primary" @click="handlePrint">
            <i class="bi bi-printer me-2"></i>
            In
          </button>
          <button type="button" class="btn btn-primary" @click="handleDownload">
            <i class="bi bi-download me-2"></i>
            Tải PDF
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';

interface PayslipData {
  month: number;
  year: number;
  employee_name: string;
  employee_code: string;
  department: string;
  earnings: Array<{ label: string; amount: number }>;
  deductions: Array<{ label: string; amount: number }>;
  total_earnings: number;
  total_deductions: number;
  net_salary: number;
}

interface Props {
  payslip?: PayslipData | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(amount);
}

function handlePrint() {
  window.print();
}

function handleDownload() {
  if (!props.payslip) return;
  downloadPayslipPDF(props.payslip);
}

function downloadPayslipPDF(payslip: PayslipData) {
  // Generate printable HTML content
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>Phiếu lương ${payslip.month}/${payslip.year}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; }
    .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #333; }
    .header h1 { font-size: 24px; font-weight: 700; margin-bottom: 15px; }
    .employee-info { font-size: 13px; color: #666; text-align: left; margin-bottom: 20px; }
    .employee-info div { margin-bottom: 4px; }
    .net-salary { background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; padding: 25px; border-radius: 12px; text-align: center; margin-bottom: 25px; }
    .net-salary .label { font-size: 14px; opacity: 0.9; }
    .net-salary .amount { font-size: 28px; font-weight: 700; margin-top: 8px; }
    .section { margin-bottom: 20px; }
    .section-title { font-size: 15px; font-weight: 600; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .section-title.success { color: #10b981; }
    .section-title.danger { color: #ef4444; }
    .breakdown-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; font-size: 14px; }
    .breakdown-total { display: flex; justify-content: space-between; padding: 12px 0; margin-top: 8px; border-top: 2px solid #333; font-size: 15px; font-weight: 600; }
    .text-success { color: #10b981; }
    .text-danger { color: #ef4444; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #999; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1>PHIẾU LƯƠNG THÁNG ${payslip.month}/${payslip.year}</h1>
    <div class="employee-info">
      <div><strong>Nhân viên:</strong> ${payslip.employee_name}</div>
      <div><strong>Mã NV:</strong> ${payslip.employee_code}</div>
      <div><strong>Phòng ban:</strong> ${payslip.department}</div>
    </div>
  </div>

  <div class="net-salary">
    <div class="label">Lương thực nhận</div>
    <div class="amount">${formatCurrency(payslip.net_salary)}</div>
  </div>

  <div class="section">
    <div class="section-title success">
      <span>▲</span> Thu nhập
    </div>
    ${payslip.earnings.map(item => `
      <div class="breakdown-item">
        <span>${item.label}</span>
        <span>${formatCurrency(item.amount)}</span>
      </div>
    `).join('')}
    <div class="breakdown-total">
      <span>Tổng thu nhập</span>
      <span class="text-success">${formatCurrency(payslip.total_earnings)}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title danger">
      <span>▼</span> Khấu trừ
    </div>
    ${payslip.deductions.map(item => `
      <div class="breakdown-item">
        <span>${item.label}</span>
        <span>${formatCurrency(item.amount)}</span>
      </div>
    `).join('')}
    <div class="breakdown-total">
      <span>Tổng khấu trừ</span>
      <span class="text-danger">${formatCurrency(payslip.total_deductions)}</span>
    </div>
  </div>

  <div class="footer">
    <p>Generated on ${new Date().toLocaleDateString('vi-VN')} | HRM System</p>
  </div>
</body>
</html>
  `;

  // Create blob and download
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `phieu_luong_${payslip.employee_code}_${payslip.month}_${payslip.year}.html`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function openModal() {
  if (modalRef.value) {
    if (!modalInstance) {
      modalInstance = new Modal(modalRef.value);
    }
    modalInstance.show();
  }
}

function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
  emit('close');
}

// Cleanup
onBeforeUnmount(() => {
  if (modalInstance) {
    modalInstance.dispose();
    modalInstance = null;
  }
});

defineExpose({
  openModal,
  closeModal
});
</script>

<style scoped lang="scss">
.modal-lg {
  max-width: 700px;
}

.payslip-container {
  .payslip-header {
    text-align: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 2px solid #e5e7eb;

    h4 {
      font-size: 20px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 16px;
    }

    .employee-info {
      font-size: 13px;
      color: #6b7280;
      
      div {
        margin-bottom: 4px;
      }
    }
  }

  .net-salary-box {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    border-radius: 12px;
    padding: 24px;
    text-align: center;
    margin-bottom: 24px;

    .label {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.9);
      margin-bottom: 8px;
    }

    .amount {
      font-size: 32px;
      font-weight: 700;
      color: #fff;
    }
  }

  .section {
    margin-bottom: 24px;

    .section-title {
      font-size: 15px;
      font-weight: 600;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #f3f4f6;
      font-size: 14px;

      span:first-child {
        color: #6b7280;
      }

      span:last-child {
        font-weight: 500;
        color: #111827;
      }
    }

    .breakdown-total {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      margin-top: 8px;
      border-top: 2px solid #e5e7eb;
      font-size: 15px;
      font-weight: 600;
    }
  }
}

@media print {
  .modal-header,
  .modal-footer {
    display: none;
  }
}
</style>

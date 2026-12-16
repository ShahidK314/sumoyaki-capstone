// Generates design/sumoyaki-ui.script.json, then: figcraft-cli run <script> --out design/sumoyaki-ui.figcraft
import fs from 'node:fs';
import { ordersDesktop, ordersMobile, orderDetailDesktop } from './orders.mjs';
import { dashboardDesktop, dashboardMobile, analyticsDesktop, dashboardAnalyticsErrorDesktop } from './dashboard.mjs';
import {
  createOrderDesktop,
  aiExtractDesktop,
  editOrderDesktop,
  aiExtractErrorDesktop,
  aiExtractSuccessToastDesktop,
  notFoundDesktop,
  landingDesktop,
  landingMobile,
  loginDesktop,
  loginMobile,
  customerVerify,
  customerResult,
  customerVerifyMobile,
  customerResultMobile,
} from './support.mjs';
import { systemPage, TOKENS } from './system.mjs';

const cmds = [];
const emit = (node) => cmds.push({ command: 'node.create', params: { ...node, select: false } });
let pageIdx = 0;
const page = (name) => {
  if (pageIdx === 0) cmds.push({ command: 'page.rename', params: { name } });
  else {
    cmds.push({ command: 'page.add', params: { name } });
    cmds.push({ command: 'page.select', params: { index: pageIdx } });
  }
  pageIdx++;
};

cmds.push({ command: 'variable.createCollection', params: { name: 'Sumoyaki Tokens' } });
for (const [name, value] of TOKENS) {
  cmds.push({
    command: 'variable.create',
    params: { collection: 'Sumoyaki Tokens', name, type: 'color', value },
  });
}

page('01 Design System');
emit(systemPage(0, 0));

page('02 Admin - Pesanan (admin/orders)');
emit(ordersDesktop(0, 0));
emit(ordersMobile(1560, 0));
emit(orderDetailDesktop(2090, 0));
emit(editOrderDesktop(3650, 0));

page('03 Admin - Dashboard (admin/dashboard)');
emit(dashboardDesktop(0, 0));
emit(dashboardMobile(1560, 0));
emit(analyticsDesktop(2090, 0));
emit(dashboardAnalyticsErrorDesktop(3650, 0));

page('04 Catat Pesanan & Input Chat AI');
emit(createOrderDesktop(0, 0));
emit(aiExtractDesktop(1560, 0));
emit(aiExtractErrorDesktop(3120, 0));
emit(aiExtractSuccessToastDesktop(4680, 0));

page('05 Landing dan Login Admin');
emit(landingDesktop(0, 0));
emit(landingMobile(1560, 0));
emit(loginDesktop(0, 1400));
emit(loginDesktop(1560, 1400, true));
emit(loginMobile(3120, 1400));
emit(notFoundDesktop(2090, 0));

page('06 Customer Viewer (pelanggan)');
emit(customerVerify(0, 0));
emit(customerVerify(1560, 0, 'error'));
emit(customerVerify(3120, 0, 'limit'));
emit(customerResult(0, 1040));
emit(customerVerifyMobile(1560, 1040));
emit(customerResultMobile(2090, 1040));

cmds.push({ command: 'page.select', params: { index: 1 } });
fs.writeFileSync('design/sumoyaki-ui.script.json', JSON.stringify(cmds));
console.log(`${cmds.length} commands`);

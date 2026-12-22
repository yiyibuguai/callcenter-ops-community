'use strict';

const el = id => document.getElementById(id);
const scenarios = {
  inbound: {
    role: 'BPO 甲方', measure: '限时接听数据', label: '呼入',
    prompt: '高峰时段没进线，还是漏了报表？',
    story: '对照服务日历和半小时进队报表，抽查一个显示零量的时段。在原始进队日志中核实是否确实没有来电。',
    owner: '甲方验收岗索取脱敏底表，另派复核岗独立重算并记录差异。'
  },
  outbound: {
    role: 'BPO 乙方', measure: '本人触达数据', label: '外呼',
    prompt: '客户退订后，拨号是否及时停止？',
    story: '对照退订生效时间和拨号明细，各抽查一笔生效前、当时和生效后的记录。重拨尝试和本人确认要分别计数。',
    owner: '乙方运营岗准备任务回执和异常处置记录，质检主管复抽后交甲方核对。'
  },
  online: {
    role: '企业自营', measure: '人工首响数据', label: '线上',
    prompt: '机器人欢迎语算人工首响吗？',
    story: '按首响到期日核对跨日会话。抽一段从机器人转人工的完整对话，确认第一条有实质内容的人工回复及时间。',
    owner: '服务负责人会同数据岗和一线主管，约定整改责任人、完成日和复检样本。'
  }
};

function choose(buttons, onSelect) {
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      onSelect(button);
    });
  }
}

choose(document.querySelectorAll('[data-case]'), button => {
  const key = button.dataset.case;
  const item = scenarios[key];
  for (const id of ['role', 'measure', 'prompt', 'story', 'owner']) el(id).textContent = item[id];
  el('sample').href = 'downloads/' + key + '.txt';
  el('sample').lastChild.textContent = '下载' + item.label + '示例清单 · TXT';
});

choose(document.querySelectorAll('[data-os]'), button => {
  const python = button.dataset.os === 'win' ? 'py -3' : 'python3';
  el('command').textContent = python + ' -m http.server 3000 --bind 127.0.0.1';
  el('copy').textContent = '复制命令';
});
el('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(el('command').textContent);
    el('copy').textContent = '已复制';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(el('command'));
    el('copy').textContent = '请手动复制';
  }
});

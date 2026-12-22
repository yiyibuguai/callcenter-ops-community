'use strict';

const channels = {
  inbound: ['限时接听', '合同限时、短放弃规则及纳入进线范围', '半小时进队、应答和短放弃报表', '高峰缺口或漏报'],
  outbound: ['本人触达', '拨号尝试分母和本人确认条件', '拨号尝试、本人确认和任务回执', '禁呼后拨打或退订未生效'],
  online: ['人工首响', '到期日归属、有效人工回复和服务时钟', '到期会话、人工回复和日终积压', '超时或转人工积压']
};
const roles = {
  enterprise: '从服务负责人的视角检查，准备后续内部改进。',
  buyer: '从甲方验收岗视角检查，优先确认条款版本和独立对账证据。',
  provider: '从乙方运营岗视角检查，优先准备底表、责任人与复检计划。'
};
const statuses = {
  '': '请选择',
  ready: '已有准备',
  gap: '尚未具备',
  missing: '缺少证据',
  unknown: '未知 / U',
  na: '不适用 / N/A'
};
const topics = {
  management: '适合查综合管理流程、质量体系和跨职能整改复评。',
  ai: '适合了解 AI 审计、质量控制与试点后的复评。',
  delivery: '适合讨论适用范围、数据准备与独立交付验收。'
};

const form = document.querySelector('#trial');
const questions = document.querySelector('#questions');
const result = document.querySelector('#result');
const topic = document.querySelector('#topic');
const serviceos = document.querySelector('#serviceos-link');
const counting = document.querySelector('#counting');
const download = document.querySelector('#export');
const storageKey = 'callcenter-ops.trial-counts.v1';
const eventNames = ['assessment_start', 'assessment_complete', 'result_view', 'serviceos_click'];
let logged = new Set();
let answeredWithSelfAssessment = false;
let checks;
let clearedAnswers;
const answerStatus = document.querySelector('#answer-status');
const undo = document.querySelector('#undo');

try {
  const saved = JSON.parse(sessionStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    // Earlier builds could store a click before consent covered a completion.
    // Discard out-of-order events without filling in missing steps.
    for (const event of saved) {
      if (event === eventNames[logged.size]) logged.add(event);
    }
    counting.checked = true;
    if (logged.size !== saved.length) saveCounting();
  }
} catch {
  // Storage may be blocked in a browser's private context.
}

function updateCounting() {
  download.disabled = !counting.checked;
  document.querySelector('#counting-status').textContent = counting.checked
    ? '本机会话计数已开启。' : '本机会话计数已关闭。';
}

function saveCounting() {
  try {
    if (counting.checked) sessionStorage.setItem(storageKey, JSON.stringify([...logged]));
    else sessionStorage.removeItem(storageKey);
  } catch {
    // In-memory counting still works until the page is closed.
  }
  updateCounting();
}

function track(event) {
  if (!counting.checked || logged.has(event)) return;
  logged.add(event);
  saveCounting();
}

function currentAnswers() {
  return checks.map((_, index) => form.elements['check' + index].value);
}

function updateRole() {
  document.querySelector('#role-hint').textContent = roles[form.elements.role.value];
}

function invalidateResult() {
  result.hidden = true;
  answeredWithSelfAssessment = false;
}

function forgetClear() {
  clearedAnswers = undefined;
  undo.hidden = true;
}

function renderQuestions(answers = []) {
  const [metric, contract, records, risk] = channels[form.elements.channel.value];
  checks = [
    ['合同目标与口径', '是否已确认书面目标，以及' + contract + '？', '查看合同版本并列出目标、分母及例外条件。'],
    [metric + '数据', '本评价期是否可取得' + records + '？', '列出应报范围，区分缺报和零分母，核对数据来源。'],
    ['原单独立复核', '是否有人能独立抽查原单和报表之间的计数？', '记录样本范围、复算结果、差异和复核人。'],
    ['风险处置与复检', '是否有安排记录并复验' + risk + '等情况？', '登记风险、责任人及复检条件，核查合同红线。']
  ];
  questions.replaceChildren(...checks.map(([title, prompt], index) => {
    const label = document.createElement('label');
    label.className = 'question';
    label.append(title);
    const detail = document.createElement('span');
    detail.textContent = prompt;
    const choice = document.createElement('select');
    choice.name = 'check' + index;
    for (const [value, name] of Object.entries(statuses)) {
      // The contract objective always needs confirmation in a formal review.
      if (index === 0 && value === 'na') continue;
      choice.add(new Option(name, value));
    }
    choice.value = answers[index] || '';
    label.append(detail, choice);
    return label;
  }));
  invalidateResult();
}

const handoffByRole = {
  enterprise: '服务负责人召集数据岗和一线主管，抽一笔异常，约定整改人、完成日和复检样本。',
  buyer: '甲方验收岗向乙方索取适用条款和脱敏底表，另派复核岗独立重算并签认差异。',
  provider: '乙方运营岗备齐原单、报表和异常处置记录，质检主管复抽后提交甲方核对。'
};
const probes = {
  inbound: [
    ['能按合同复算短放弃吗？','核对进队与放弃时间、边界秒和分母排除规则。','抽查恰好达到阈值的放弃记录，复算分母。'],
    ['能区分高峰漏报与零进线吗？','对齐服务日历和半小时队列报表，列出缺失时段。','抽查一个零量时段的原始进队日志。']
  ],
  outbound: [
    ['能追溯退订生效后的每次拨号吗？','比对退订生效时间与拨号明细，交合规岗核查疑似违规。','抽查生效前、当时、之后三种边界记录。'],
    ['重拨与本人确认能分别计数吗？','按尝试编号对账，分开记录人工接听与目标本人确认。','复算一项多次重拨任务的尝试数和确认数。']
  ],
  online: [
    ['跨日会话能按首响到期日归属吗？','核对转人工时间、营业日历和暂停时段。','抽查跨日会话的到期时间及日报归属。'],
    ['能识别机器欢迎语和人工占位回复吗？','核对消息作者和实质答复定义，补充合格与不合格样例。','抽查含机器人转接的完整对话，复核首条有效人工回复。']
  ]
};

function renderProbes() {
  const container = document.querySelector('#probe-list');
  const details = document.querySelector('#probes');
  details.open = false;
  container.replaceChildren(...probes[form.elements.channel.value].map(([prompt, missing, ready]) => {
    const group = document.createElement('div');
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.add(new Option('暂跳过', ''));
    select.add(new Option('有记录可复核', 'ready'));
    select.add(new Option('需要补查', 'gap'));
    const guidance = document.createElement('p');
    guidance.setAttribute('aria-live', 'polite');
    select.addEventListener('change', () => {
      guidance.textContent = select.value === 'ready' ? ready : select.value ? missing : '';
    });
    label.append(prompt, select);
    group.append(label, guidance);
    return group;
  }));
}

function saveText(name, type, text) {
  const url = URL.createObjectURL(new Blob([text], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector('#checklist').addEventListener('click', () => {
  if (result.hidden) return;
  const selected = field => form.elements[field].selectedOptions[0].textContent;
  const contents = [
    '呼叫中心交付评审台 · ' + document.querySelector('#result-title').textContent,
    selected('role') + ' · ' + selected('channel'),
    '准备度清单仅供会前自查。合同验收须独立核证。',
    document.querySelector('#summary').textContent,
    document.querySelector('#priority').textContent,
    document.querySelector('#assignment').textContent,
    document.querySelector('#workspace-materials').textContent,
    ...Array.from(document.querySelectorAll('#findings li'), item => item.textContent)
  ];
  document.querySelectorAll('#probe-list select').forEach((select, i) => {
    if (select.value) {
      contents.push(probes[form.elements.channel.value][i][0] + ' ' +
        select.selectedOptions[0].textContent + '。' + select.closest('div').querySelector('p').textContent);
    }
  });
  saveText('呼叫中心评审准备清单.txt', 'text/plain;charset=utf-8', '\uFEFF' + contents.join('\r\n\r\n'));
});

function renderResult(answers, sample) {
  const substantive = answers.some(answer => answer === 'ready' || answer === 'gap');
  const complete = answers.every(Boolean) && substantive;
  const counts = Object.fromEntries(Object.keys(statuses).map(status =>
    [status, answers.filter(answer => answer === status).length]));
  document.querySelector('#result-title').textContent = sample ? '合成示例结果' : '自评结果';
  const parts = [['ready','自报已准备'],['gap','尚未具备'],['missing','缺少证据'],
    ['unknown','未知'],['na','不适用依据待说明'],['','未作答']];
  document.querySelector('#summary').textContent = parts.filter(([status]) => counts[status])
    .map(([status, label]) => counts[status] + ' 项' + label).join('，') + '。' +
    (answers[0] === 'ready' ? '正式评审时仍需核对书面条款。' : '合同目标未确认。');
  const actions = {
    ready: '正式评审时独立核对原始证据。',
    gap: '请责任岗位建立控制并约定复检。',
    missing: '请资料提供方补充当前评价期凭证。',
    unknown: '请向业务负责人核实实际做法。',
    na: '请核对适用范围并登记排除依据。',
    '': '请按实际准备情况选择。'
  };
  const priority = [0, 3, 1, 2].find(index => answers[index] !== 'ready');
  document.querySelector('#priority').textContent = priority === undefined
    ? '优先行动：按书面条款抽一条原单，独立复算报表的分子与分母。'
    : '优先行动：' + (answers[priority] === 'na' ? actions.na : checks[priority][2]);
  document.querySelector('#findings').replaceChildren(...checks.map(([title, , next], index) => {
    const item = document.createElement('li');
    const answer = answers[index];
    item.textContent = title + ' · ' + (answer ? statuses[answer] : '未填写') + '。' + actions[answer] +
      (answer === 'ready' || answer === 'na' ? '' : next);
    return item;
  }));
  const [, contract, records, risk] = channels[form.elements.channel.value];
  document.querySelector('#assignment').textContent = handoffByRole[form.elements.role.value];
  document.querySelector('#workspace-materials').textContent = '请准备' + contract + '的约定、' + records + '，以及' + risk + '的排查记录。';
  renderProbes();
  document.querySelector('#workspace-next').hidden = !hasProjectWorkspace;
  result.hidden = false;
  result.focus();
  answeredWithSelfAssessment = !sample && complete;
  if (answeredWithSelfAssessment && counting.checked) {
    track('assessment_start');
    track('assessment_complete');
    track('result_view');
  }
}

form.addEventListener('change', event => {
  if (event.target.name === 'role') {
    updateRole();
    if (!result.hidden) document.querySelector('#assignment').textContent = handoffByRole[form.elements.role.value];
    return;
  }
  forgetClear();
  if (event.target.name === 'channel') {
    const answers = currentAnswers();
    renderQuestions(['', '', answers[2]]);
    answerStatus.textContent = '已切换渠道。请重新填写合同、渠道数据和风险题，原单独立复核答案已保留。';
    return;
  }
  answerStatus.textContent = '';
  invalidateResult();
  track('assessment_start');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  renderResult(currentAnswers(), false);
});
document.querySelector('#example').addEventListener('click', () => {
  renderResult(['ready','missing','unknown','gap'], true);
});
document.querySelector('#clear').addEventListener('click', () => {
  const answers = currentAnswers();
  if (!answers.some(Boolean)) return;
  clearedAnswers = answers;
  for (const [index] of answers.entries()) form.elements['check' + index].value = '';
  invalidateResult();
  answerStatus.textContent = '答案已清空，可撤销。';
  undo.hidden = false;
});
undo.addEventListener('click', () => {
  for (const [index, answer] of clearedAnswers.entries()) form.elements['check' + index].value = answer;
  invalidateResult();
  document.querySelector('#clear').focus();
  forgetClear();
  answerStatus.textContent = '已恢复清空前的答案。';
});
topic.addEventListener('change', () => {
  document.querySelector('#topic-detail').textContent = topics[topic.value] || '';
  serviceos.hidden = !(topic.value && serviceosProductUrl);
  document.querySelector('#handoff-status').hidden = !serviceos.hidden;
});
if (serviceosProductUrl) {
  const url = new URL(serviceosProductUrl);
  url.search = 'source=callcenter-ops';
  serviceos.href = url.href;
}
serviceos.addEventListener('click', () => {
  if (answeredWithSelfAssessment && logged.has('result_view')) track('serviceos_click');
});
counting.addEventListener('change', () => {
  if (!counting.checked) logged.clear();
  saveCounting();
});
document.querySelector('#forget').addEventListener('click', () => {
  counting.checked = false;
  logged.clear();
  saveCounting();
});
download.addEventListener('click', () => {
  const counts = Object.fromEntries(eventNames.map(event => [event, Number(logged.has(event))]));
  saveText('callcenter-ops-trial-counts.json', 'application/json', JSON.stringify(counts, null, 2));
});

updateRole();
renderQuestions();
updateCounting();

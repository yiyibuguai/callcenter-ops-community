# CallCenter Ops 社区版

用四个问题检查一次呼叫中心评审是否准备充分。选择角色和渠道，把尚缺的材料、优先事项和下一步分工带到会上。

**[项目主页](https://yiyibuguai.github.io/callcenter-ops-community/)** · [下载免费试评包](https://github.com/yiyibuguai/callcenter-ops-community/raw/refs/heads/main/docs/downloads/callcenter-ops-trial.zip) · [快速开始](#快速开始) · [提交反馈](https://github.com/yiyibuguai/callcenter-ops-community/issues/new/choose) · [变更记录](CHANGELOG.md)

[![CallCenter Ops 社区版，呼叫中心评审从四个问题开始](.github/media/cover.webp)](https://yiyibuguai.github.io/callcenter-ops-community/)

**v1.12.1**　·　中文界面　·　本机运行　·　无需注册

*An offline readiness check for contact center reviews. Pick a role and a channel, then export a practical pre-review checklist.*

## 先看三份清单

| 你在评审什么 | 先抽查什么 | 试评程序导出的合成示例 |
| --- | --- | --- |
| 语音呼入 | 高峰时段的零进线有没有原始话单支持？短放弃怎么扣除？ | [BPO 甲方 · 呼入](docs/downloads/inbound.txt) |
| 语音呼出 | 退订生效后有没有继续拨号？重拨和本人触达如何分别计数？ | [BPO 乙方 · 外呼](docs/downloads/outbound.txt) |
| 线上服务 | 跨日会话怎样归属？机器人欢迎语和人工有效回复能否区分？ | [企业自营 · 线上](docs/downloads/online.txt) |

任意角色都可搭配任意渠道，共 9 种组合。四个问题覆盖合同口径、渠道报表、独立核证和风险复检。选填的两道追问只补充核查建议。

## 快速开始

1. 下载 [ZIP](docs/downloads/callcenter-ops-trial.zip) 并解压到空目录。也可以直接使用仓库的 [trial/](trial/) 目录。
2. 在含 `index.html` 的目录里打开终端。需要 Python 3 和现代浏览器，运行时不需要安装依赖。
3. 按系统运行下方命令。用同一台电脑的浏览器打开 <http://127.0.0.1:3000/>，选择「查看合成示例」或自行填写。按 Ctrl+C 停止。

**Windows**

```powershell
py -3 -m http.server 3000 --bind 127.0.0.1
```

**macOS / Linux**

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

> 在试评包目录中运行。若 3000 端口已被使用，请将命令和浏览器地址中的端口改为同一个空闲端口。

[校验文件](docs/downloads/callcenter-ops-trial.zip.sha256) 对应的 ZIP SHA-256 为 `07e44a9121756f5031fc9dc948319d04772e4687c7ce2dbb2da929a0bd19ab95`。Windows 可执行 `Get-FileHash .\callcenter-ops-trial.zip`，macOS 可执行 `shasum -a 256 callcenter-ops-trial.zip`，Linux 可执行 `sha256sum callcenter-ops-trial.zip`。

也可在 [GitHub Releases](https://github.com/yiyibuguai/callcenter-ops-community/releases) 选择同一版本的 `callcenter-ops-trial.zip` 与 `callcenter-ops-trial.zip.sha256`。请在解压前核对摘要。若有差异，停止使用并重新下载。GitHub 自动生成的 Source code 包含完整社区源码，直接试评请选带有 `trial` 的 ZIP。

## 做一次小型验收

选择 BPO 甲方和语音呼入，打开合成示例。核对四项状态，再下载 TXT。预期清单会要求登记风险、责任人和复检条件，并指出需索取脱敏底表和独立复算。试着切换外呼，检查渠道问题是否随之改变。

<details>
<summary>查看实际运行截图</summary>

![呼入合成示例，列出准备度、优先行动和待核证据](docs/assets/sample.png)

</details>

「缺少证据」「未知」「不适用」与「尚未具备」分别呈现。没有填完也能看建议。不适用需要说明排除依据。自评仅用于准备，正式验收仍须依据合同、原始记录及独立复核，不能据此认定合规、发证或作行业排名。

## 数据与隐私

- 试评在当前页面处理答案，刷新后清空。TXT 清单由你保存。请仅使用模拟资料。
- 匿名计数默认关闭，可主动开启、查看下载或清除。关闭计数仍可使用试评。当前版本不配置商业跳转地址。
- 本项目没有云端账户、录音上传、售卖或自动提交功能。访问 GitHub 和 Pages 时，托管方可能处理请求日志。详见[隐私与安全](SECURITY.md)。

## 帮助改进

先阅读[贡献指南](CONTRIBUTING.md)。最有帮助的反馈包括你选择的角色和渠道、用模拟数据复现的步骤、原本期待的结果以及实际表现。请勿在公开议题中附完整清单、客户原单或联系方式。

[报告使用问题](https://github.com/yiyibuguai/callcenter-ops-community/issues/new?template=feedback.yml) · [建议评审场景](https://github.com/yiyibuguai/callcenter-ops-community/issues/new?template=scenario.yml)

## 仓库结构

- [trial/](trial/) 存放可运行的五个静态文件。
- [docs/](docs/) 存放社区主页、示例及可下载的独立包。站点没有在线自评表单。
- [tests/verify.py](tests/verify.py) 核对站点、说明、版本、摘要和实际包内容。可在仓库根目录运行 `python3 tests/verify.py`。

## 开源许可

本仓库的社区版及配套试评下载包采用 [MIT 许可证](LICENSE)。允许使用、修改、再分发和商用。分发时请保留版权声明及许可全文。许可范围仅限本仓库提供的内容。

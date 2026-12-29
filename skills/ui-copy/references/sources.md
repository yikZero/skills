# 出处和取舍

只在需要核对出处或几家规范冲突时读。核对于 2026-11-20，规范可能更新，引用前重新打开原文。

## Apple

- **HIG — Writing**（developer.apple.com/design/human-interface-guidelines/writing，2025-12-16 更新）
  - 先定 voice 和常用词表，tone 随场景变（付款出错和运动达标语气不同）。
  - 每屏把最重要的信息放前面；按钮和链接用动词，Send 胜过 Let's do it!；不用 Click here。
  - 大小写不强制 Title Case：按元素类型选一种并保持一致；Title Case 偏正式，sentence case 偏随意。
  - 少用 my/your（Favorites）；完全避免 we（Unable to load content）。
  - 按设备写手势，触屏不说 click。
  - 空状态给下一步和按钮，不放会消失的关键信息；报错贴近问题、不指责、说怎么修，不用 oops / uh-oh；设置项写开启后的效果，给直接链接；placeholder 可以是示例或描述，不说 Invalid name。
- **HIG — Alerts**：少用；不要只为告知而弹；常见可撤销的删除不弹，少见不可撤销的才弹；标题写清情况，不用「Error」或错误码，不超过两行；正文只在有用时加，不解释按钮；按钮 1–2 词写结果，用 title-style 大小写，OK 只用于纯告知，取消一律 Cancel，不用 Yes/No；Cancel 不做默认按钮；用户有意发起的删除（如清空废纸篓），确认按钮不必用破坏性样式。
- **HIG — Buttons**：破坏性操作不设为 primary 按钮，因为用户可能不读就点；按钮内加载时可换成进行时（Checkout → Checking out…）；打开需要更多输入的视图时按钮带省略号（macOS）。
- **HIG — Notifications**：标题短、能一眼看懂，不写 App 名；正文完整句；锁屏可见，不放敏感信息。
- **WWDC22 Writing for interfaces**：PACE（Purpose、Anticipation、Context、Empathy）。例子：「Confirm Cancellation」配 Cancel/Confirm 有歧义，改成「Cancel Platinum Subscription?」配 Cancel Subscription / Keep Subscription；账单错误的按钮直接叫 Add Payment Method，次按钮 Not Now。
- **WWDC24 Add personality through UX writing**：voice 恒定，tone 是清楚、简单、友好、有用几个维度的调节；严重情况把清楚调高，给精确数字（心率 120 BPM、10 分钟、9:59 AM）；庆祝可以一个感叹号。
- **WWDC25 Make a big impact with small writing changes**：删填充词（副词、形容词、感叹词、客套、多余标点）、避免重复、目的放前面、建词表（用 / 不用 / 定义）；同一动作同一个按钮词。

## 钱包和金融

- **Ledger brand — Product content / Grammar and mechanics**（brand.ledger.com）：全产品 sentence case，专有名词除外，Title Case 会制造不必要的正式感；用 you；不写 oops / whoops / uh oh；报错说清问题和下一步，不用错误码；不要让用户困在重试循环；涉及交易的错误可以多给信息，用户想知道资产是否安全。
- **Ledger device app — Signing transactions and messages**（developers.ledger.com）：区分 transaction 和 message；先展示意图（操作类型、网络），字段顺序 From → Amount → To → Fees；拒绝随时可用；无法解析的内容必须走盲签警告；签名提示以 Review 开头，确认动作是 Hold to sign。
- **MetaMask Snaps design guidelines**（docs.metamask.io）：sentence case、主动语态、具体动作词（Install 胜过 Complete）、一个概念一个词、技术词先定义、权限描述写成用户能懂的结果。
- **Ethereum Foundation — Clear Signing**（blog.ethereum.org，2026-05-12）：What You See Is What You Sign；用户最后的确认常常是唯一防线，交易要有人能读懂的描述。
- **Phantom help — Understand network fees**：主称 network fee，「Sometimes called gas」；失败的交易网络费不退；付费代币要在对应网络上。

## 通用规范

- **Vercel Web Interface Guidelines**：主动语态、第二人称、具体按钮（Save API Key）、数字和单位不断行空格、locale 格式化、`…` 和弯引号、placeholder 用示例值。它要求标题和按钮 Title Case，但页面写明这是 Vercel 自己的品牌选择。
- **GOV.UK — Writing for user interfaces**：重要词放前面；通常不需要 please、thank you；sorry 只用于严重问题；全站 sentence case。
- **Ant Design 文案规范**：准确、简明、一致；用「你」；不责怪用户；数字用阿拉伯数字；感叹号少用。
- **中文文案排版指北**：中英文、中文与数字之间加空格；全角标点前后不加空格；专有名词按官方写法。

## 冲突和本 skill 的取舍

| 冲突 | 取舍 |
| --- | --- |
| 英文大小写：Vercel 要 Title Case，Ledger、MetaMask、GOV.UK 用 sentence case；Apple Writing 只要求按元素类型保持一致，自家 Alerts 和按钮用 title-style | 先跟项目；没有约定时 sentence case |
| 「我们」：Apple 完全避免 we；MetaMask 示例用 We're investigating；GOV.UK 允许服务方自称 | 默认不用；要说服务方做什么、不做什么时用品牌名 |
| 「你 / 您」：不少存量产品用「您」；Apple 中国和 Ant Design 用「你」 | 新文案用「你」，能省就省；存量不批量改 |
| 「请」：英文规范普遍删 please；中文安全指示里「请勿」更自然 | 英文不写；中文只在安全和硬件指示句里留一个 |
| 简洁 vs 风险说明：Apple 说删字，Ledger 说交易出错时用户愿意读更多 | 日常文案删到最短；涉及资产、不可撤销和状态的地方保留事实和后果 |
| 行话：Apple 和 MetaMask 说避免行话；Phantom、Hyperliquid 对交易用户直接用 slippage、PnL | 按目标用户：交易面板保留标准词，面向所有人的流程用通俗词 |
| Apple 说 Cancel 一律叫 Cancel；但动作本身是取消时会歧义 | 动作是取消时两个按钮都写结果（Keep order / Cancel order），对应 WWDC22 的订阅例子 |
| 按钮字数「2–4 字」和「把对象写进破坏性按钮」 | 默认 2–4 字，带对象时放宽到 6 字 |
| 说明句长度 | 中文 20 字、英文 12 词左右，是本 skill 的经验值，不是某家规范 |

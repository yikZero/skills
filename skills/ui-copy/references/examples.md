# 改写示例

例子用来校准删到什么程度，不是固定模板。触发时机和产品事实按实际代码核对。

## 删注水

| 位置 | 原文 | 改后 | 原因 |
| --- | --- | --- | --- |
| toast | Your order has been placed successfully / 您的订单已成功提交 | 对方已接单：Order placed / 已下单；只是发出请求：Order submitted / 订单已提交 | 去冗余主语、successfully 和「您」；按触发时机选 |
| 报错 | Whoops! Invalid redemption code / 哎呀！兑换码无效 | This code doesn't work. Check it and try again. / 兑换码无法使用，核对后重试 | 去感叹词和 invalid，给出路；接口能区分不存在、已用过、已过期时分别写 |
| 说明 | Seamlessly explore our marketplace and easily find your favorite items. / 无缝探索商城，轻松找到您最喜爱的商品。 | Search products or paste a link / 搜索商品或粘贴链接 | 去营销词和副词，写用户此刻能做的事 |
| 说明 | We're currently developing this feature and will make it available soon. | Available in a future update. / 将在后续版本推出 | 去 we 和自我说明 |
| 字段报错 | Please enter the amount. / 请输入数量 | Enter an amount. / 输入数量 | 去 please / 请 |
| toast | Add network failed; please try again. / 添加网络失败，请重试。 | Couldn't add network. Check the URL and try again. / 无法添加网络，检查地址后重试 | 语序自然，补最常见的原因；原因要和实际失败类型对得上 |
| 横幅 | We'll cover your fee! Use within 10 minutes. / 免手续费！请在 10 分钟内使用。 | No fee on this transfer. Use within 10 minutes. / 本次转账免手续费，10 分钟内有效 | 去 we 和感叹号，条件和时限写清 |
| 标题 | 您的收藏 / Your Favorites | 收藏 / Favorites | 去多余代词 |
| 按钮 | 来吧 / Let's do it | 发送 / Send | 写动作，不写态度 |
| placeholder | 请输入数量 | 0.00 | placeholder 只给格式 |
| 空状态（地址簿） | 这里空空如也，快来添加吧~ | 还没有地址。[添加地址] / No addresses yet. [Add address] | 一句原因 + 一个动作 |
| 链接 | 点击这里查看 | 了解网络费 / Learn about network fees | 链接文字说明去向 |

## 状态别说过头

| 原文 | 问题 | 改后 |
| --- | --- | --- |
| Sent successfully / 发送成功 | 如果只是请求发出就弹，用户会以为已到账 | 发出后：Submitted / 已提交；确认后：Sent / 已发送。先查调用处 |
| Order placed（还没成交） | 正确；不要写成 Order filled | 成交后再用 Order filled / 已成交 |
| Safe / 安全（检测没报警） | 没报警不等于安全 | No risks detected / 未发现风险 |
| Sign message? This won't cost any gas. | 暗示消息签名无害 | Permit 类：This signature lets {dapp} spend up to {amount} USDT. No network fee. / 此签名不收网络费，但允许 {dapp} 使用最多 {amount} USDT |

## 不能为了短而删

| 原文 | 错误精简 | 方向（产品事实按代码核对） |
| --- | --- | --- |
| 转账一旦确认无法撤回，请仔细核对收款地址和网络 | 确认转账 | 确认后无法撤回。核对地址和网络。 |
| 删除钱包后，没有备份助记词将无法恢复资产 | 删除钱包？ | 标题：删除钱包？ 正文：若未备份助记词，删除后无法恢复 |
| 最低质押 32 ETH，解除质押需要等待约 7 天 | 开始质押 | 保留两个条件，作为按钮上方的一行说明 |
| Insufficient {symbol} for network fees | Insufficient gas | 保留币种；有网络名时写上：Not enough ETH on Arbitrum for the network fee |

## 确认弹窗

| 原文 | 改后 |
| --- | --- |
| 标题：确认取消？ 按钮：取消 / 确定 | 标题：取消这笔订单？ 按钮：保留订单 / 取消订单（Keep order / Cancel order） |
| 标题：提示 正文：此操作将删除钱包，是否继续？ 按钮：是 / 否 | 标题：删除钱包？ 正文：若未备份助记词，删除后无法恢复 按钮：取消 / 删除 |
| 标题：Approve unlimited USDT? 按钮：Confirm | 标题：Allow {dapp} to spend unlimited USDT? 正文写清撤销前可动用的范围；额度旁放 Edit limit 链接 按钮：Reject / Approve unlimited |

## 风险提示

原文：⚠️ Danger! This site might be a scam, proceed at your own risk!

改后：This site is flagged as malicious. Signing requests from it could drain your assets. / 该网站被标记为恶意网站，在这里签名可能导致资产被转走。主按钮：Leave site / 离开网站；次按钮：Continue anyway / 仍要继续。

按风控实际标签写（钓鱼或恶意）；连接本身不转走资产，风险在之后的签名。

## AI 生成卡片的典型 slop

原文（模型输出）：

> 🎉 太棒了！你已经成功完成了备份。为了确保你的资产安全，我们强烈建议你将助记词保存在安全的地方。现在你可以开始探索强大的功能了！

问题：感叹和庆祝、自我说明、重复（已完成又在叮嘱）、营销词、没有具体动作。

改后：

> 标题：已备份
> 正文：把抄好的助记词离线存放，不要截图，也不要发给任何人
> 按钮：完成

## 变量

| 错误 | 正确 |
| --- | --- |
| `"已选 " + count + " item(s)"` | `已选 {count} 项`；英文用 ICU plural |
| `开始于 {time}`，time 既填「3 月 2 日」又填「15 分钟前」 | `开始于 {date}` 和 `{relative}开始` 两个 key |
| `Approve {0} to {1}` | `Approve {token} for {provider}`，中文可改序为 `授权 {provider} 使用 {token}` |
| 名字为空时显示 `你好，undefined` | 回退到 `你好` |

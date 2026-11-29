---
name: aliyun-devops
description: 使用阿里云云效 CLI（aliyun devops）查询和操作 Projex 项目与工作项、Codeup 仓库与合并请求、Flow 流水线及云效其他模块。适用于云效 CLI 认证验证、参数查询和业务操作。
---

# 云效 CLI

用 `aliyun devops` 调用云效 OpenAPI。先确认用户要操作的组织和对象。用 `aliyun devops version` 确认插件可运行，用 `aliyun devops --help` 找命令，再用 `aliyun devops <子命令> --help` 确认当前插件支持的版本、必填参数和分页格式。按实装版本的帮助选择命令，按官方 API 文档核对字段含义及 PAT 权限。

## 认证

- 云效数据面使用个人访问令牌（PAT）。中心版通常需要 `ALIBABA_CLOUD_YUNXIAO_ORGANIZATION_ID`，Region 版需要 `ALIBABA_CLOUD_YUNXIAO_API_BASE_URL`。这两种云效认证都不依赖 `aliyun configure` 的 AK/SK 配置。
- Region 版的 `aliyun-cli-devops` 0.9.2 实测接受纯域名，并自行加上 `https://`。若报错里出现 `https://https//`，检查接入地址是否带了协议。处理其他版本时核对该版本行为。
- 优先复用与目标组织匹配的进程环境凭证。使用 macOS 钥匙串时，由用户指定保存该组织 PAT 的条目名。调用前核对目标，勿将令牌用于其他域名、备用端点或其他组织。
- 令牌仅通过请求进程的环境变量传入。避免在命令参数、聊天、会话输出、跟踪日志或文件里暴露令牌。钥匙串不可读时，说明缺少凭证或需要在设备上授权访问。普通 iCloud「密码」记录不会自动成为 `security find-generic-password` 可读的本地条目。

需要验证 Region 版认证时，可用下面的只读请求。若已有同组织的进程环境 PAT，则直接复用。运行前设置 `YUNXIAO_REGION_HOST`（组织接入域名，省略协议）和 `YUNXIAO_KEYCHAIN_SERVICE`（对应钥匙串的服务名）。验证本身无需展示用户资料。

```bash
(
  set +x
  set -e
  unset ALIBABA_CLOUD_YUNXIAO_ORGANIZATION_ID
  export ALIBABA_CLOUD_YUNXIAO_API_BASE_URL="${YUNXIAO_REGION_HOST:?请设置组织接入域名}"
  pat=$(/usr/bin/security find-generic-password -a "$(id -un)" -s "${YUNXIAO_KEYCHAIN_SERVICE:?请设置钥匙串服务名}" -w)
  if [ -z "$pat" ]; then
    printf '%s\n' '钥匙串中的云效令牌为空' >&2
    exit 1
  fi
  ALIBABA_CLOUD_YUNXIAO_ACCESS_TOKEN="$pat" \
    aliyun devops base-get-user-by-token >/dev/null
)
```

身份接口需要 PAT 的「组织管理 → 用户 → 只读」。该接口成功表示认证可用。其他接口仍需各自权限。遇到 401 或 403 时，结合服务错误码检查令牌是否有效、目标组织是否正确、PAT 权限点及用户资源权限。

## 查询和操作

| 任务 | 命令或前缀 |
| --- | --- |
| 找项目 | `projex-search-projects --page 1 --per-page 10` |
| 找工作项 | `projex-search-workitems --space-id <项目或项目群 ID> --category <工作项类型> --page 1 --per-page 20` |
| 找仓库或合并请求 | 从 `codeup-list-repositories` 定位仓库，再查对应的 `codeup-*` 命令 |
| 查流水线或运行记录 | 从 `flow-list-pipelines` 定位流水线，再查对应的 `flow-*` 命令 |
| 应用、制品、测试和组织成员 | 按 `app-stack-*`、`packages-*`、`test-hub-*`、`base-*` 查帮助 |

- 名称匹配到多个对象时，用完整路径、项目或 ID 消歧。分页按子命令帮助设置。用户要求完整列表时查到最后一页，或明确交代截断范围。确认实际响应结构后再用 `--cli-query` 投影，避免漏掉分页信息。
- 用户明确要求创建、修改、评论、触发流水线或部署时，核对目标和参数后执行对应命令。只读需求使用查询命令。写入请求超时或结果不明时，先查询实际状态再判断是否重试，避免重复提交。
- 返回必要的结果和可核对的对象链接或 ID。不要回显凭证、流水线密钥变量或无关账号字段。

[云效 CLI 文档](https://help.aliyun.com/zh/yunxiao/developer-reference/how-to-install-initialize-and-use-the-apsara-devops-cli) · [身份验证 API](https://help.aliyun.com/zh/yunxiao/developer-reference/getuserbytoken)

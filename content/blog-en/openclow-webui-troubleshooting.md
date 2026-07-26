# The OpenClaw WebUI No-Response Mystery: A Deep Troubleshooting Note

> **Preface:** What do you do when all outward signs indicate that the system is functioning normally, but there is no output? This article records the complete process of troubleshooting a strange problem I encountered in the OpenClaw 2026.2.3 version, as well as the technical insights I gained from it.

## Introduction: The gap between appearance and essence

In the world of AI assistant development, there is a frustrating situation: the system log shows that everything is fine and the API call returns successfully, but the user interface is blank. This is not a bug, this is a weird state where the system is running normally but the output is empty.

This article will share a real case I encountered: the AI ​​response is not visible at all in OpenClaw WebUI, but the backend log shows that the execution was successful. I will record in detail the troubleshooting process, the root cause of the problem, and the systematic solutions extracted from it.

![OpenClaw WebUI no-reply problem troubleshooting architecture diagram](/images/blog/openclow-webui-troubleshooting/architecture-labeled-en.svg)

*For this type of "backend successful, frontend blank" failure, it is usually necessary to put the WebUI, gateway, session status, agent loop, tool call and streaming return path in one picture. *

---

## Problem reappears: everything is normal, but everything is abnormal

### Symptom description

The symptoms of the problem are very confusing:

|Check items|state|illustrate|
|--------|------|------|
|Backend log|✅Normal| `embedded run done: aborted=false` |
|Gateway status|✅Normal|No errors, stable operation|
|API certification|✅ Pass|There is no abnormality in the authentication process|
|**WebUI Reply**|❌ **Blank**|No content output at all|

This "looks fine but just doesn't move" state is often the most difficult to troubleshoot.

### Troubleshooting initial confusion

At the beginning, I performed the following checks according to conventional ideas:

1. **API Key Configuration** - Confirmed
2. **Network Connectivity** - OK
3. **Gateway Service Status** - Normal Operation
4. **Browser Console** - No JavaScript errors

All surface inspections passed, but the problem persisted. This forced me to dig deeper into the system to troubleshoot.

---

## In-depth troubleshooting: Discovery of session state pollution

### Diagnostic steps

By analyzing OpenClaw's session files, I discovered a key clue to the problem.

**Step 1: Check the error message**

```bash
# 查找会话文件
find ~/.openclaw/agents/*/sessions/ -name "*.jsonl"

# 检查是否有错误消息
grep "errorMessage" ~/.openclaw/agents/main/sessions/*.jsonl

# 统计错误数量
grep "errorMessage" ~/.openclaw/agents/main/sessions/*.jsonl | wc -l
```

**Step 2: Check for specific errors**

```bash
# 查看最近的错误消息
cat ~/.openclaw/agents/main/sessions/*.jsonl | tail -20 | grep -A 2 "errorMessage"
```

Error message found:
```json
"errorMessage": "400 {\"type\":\"error\",\"error\":{\"type\":\"invalid_request_error\",\"message\":\"invalid params, tool result's tool id(call_function_xxx) not found (2013)\"}}"
```

**Step 3: Confirm the scope of the problem**

Check if the content of the assistant message is empty:
```bash
cat ~/.openclaw/agents/main/sessions/*.jsonl | grep '"role":"assistant"' | head -5
```

If `content` of all assistant messages is an empty array `[]`, the problem is confirmed.

### Root cause of the problem: Tool call loop error

After in-depth analysis, I discovered the essence of the problem:

```
异常流程（导致状态污染）：
1. 用户发送消息
2. 模型返回工具调用请求
3. OpenClaw 执行工具失败
4. ❌ 错误状态被保存到会话文件
5. 下次对话加载这个错误状态
6. 尝试继续处理失败的工具调用
7. 循环往复，永远失败
```

**Key Findings:**
- During a conversation, the Minimax API returned a tool call request
- OpenClaw encountered an exception while processing this tool call
- The status of this unfinished tool call is saved to the session file
- Every subsequent conversation will load this corrupted state
- Each request attempts to handle this invalid tool call ID
- Minimax API keeps returning 400 errors

### Why does the log show "success"?

This is a typical **semantic confusion** problem:

- OpenClaw's execution flow did complete (no crashes)
- But the API returns an error response, not normal content
- `embedded run done: aborted=false` in the log only means **process completion**, but does not mean there is **valid output**

---

## Technical details and session mechanics

### OpenClaw session file structure

OpenClaw uses two types of file storage sessions:

**1. sessions.json: session metadata index**

```json
{
  "session-id": {
    "sessionId": "xxx",
    "updatedAt": "2026-02-19T09:42:10.291Z",
    "modelProvider": "minimax",
    "model": "MiniMax-M2.1",
    "inputTokens": 50046,
    "outputTokens": 1225
  }
}
```

**2. {session-id}.jsonl: actual message content**

```json
{"type":"message","id":"xxx","message":{"role":"user","content":[...]}}
{"type":"message","id":"yyy","message":{"role":"assistant","content":[...]}}
```

### Normal and abnormal process of tool calling

**Normal process:**
```
用户发送消息 → 模型返回工具调用请求 → OpenClaw 执行工具 → 将结果发送回模型 → 模型生成最终回复
```

**Exception process:**
```
用户发送消息 → 模型返回工具调用请求 → OpenClaw 执行工具失败 → 错误状态被保存 → 循环失败
```

---

## Solutions: From temporary fixes to long-term strategies

### Solution 1: Delete the damaged session (recommended)

This is the most direct and effective solution:

```bash
# 1. 备份当前会话（可选但推荐）
mkdir -p ~/.openclaw/backup
cp -r ~/.openclaw/agents/main/sessions/ ~/.openclaw/backup/sessions-$(date +%Y%m%d-%H%M%S)/

# 2. 删除损坏的会话文件
rm ~/.openclaw/agents/main/sessions/*.jsonl

# 3. 清空会话索引
cat > /tmp/clear_sessions.py << 'EOF'
import json
sessions_file = '/home/lenovo/.openclaw/agents/main/sessions/sessions.json'
with open(sessions_file, 'r') as f:
    data = json.load(f)
data.clear()
with open(sessions_file, 'w') as f:
    json.dump(data, f, indent=2)
print("Sessions cleared successfully")
EOF

python3 /tmp/clear_sessions.py

# 4. 重启 gateway
openclaw gateway restart
```

### Solution 2: Delete only specific conversations

If you want to keep other sessions:

```bash
# 1. 找到有问题的会话 ID
SESSION_ID="6f095fc2-368a-4c0c-9535-e5da68052fc2"

# 2. 备份该会话
cp ~/.openclaw/agents/main/sessions/${SESSION_ID}.jsonl ~/.openclaw/backup/

# 3. 删除该会话
rm ~/.openclaw/agents/main/sessions/${SESSION_ID}.jsonl

# 4. 在 WebUI 中点击"新建对话"
```

### Solution 3: Disable tool calls (temporary solution)

If the problem occurs frequently, tool invocation can be temporarily disabled:

```bash
# 编辑配置文件
nano ~/.openclaw/openclaw.json
```

```json
{
  "agents": {
    "defaults": {
      "tools": {
        "enabled": false
      }
    }
  }
}
```

Then restart the gateway:
```bash
openclaw gateway restart
```

---

## Preventive measures: Build a healthy session management system

### 1. Regularly monitor session health status

Create a simple checking script:

```bash
cat > ~/check_openclaw_sessions.sh << 'EOF'
#!/bin/bash

echo "=== OpenClaw Session Health Check ==="
echo ""

# 检查错误消息数量
ERROR_COUNT=$(grep -r "errorMessage" ~/.openclaw/agents/*/sessions/*.jsonl 2>/dev/null | wc -l)
echo "Total error messages: $ERROR_COUNT"

# 检查重复错误
DUPLICATE_ERRORS=$(grep -r "tool.*not found" ~/.openclaw/agents/*/sessions/*.jsonl 2>/dev/null | wc -l)
if [ $DUPLICATE_ERRORS -gt 3 ]; then
    echo "⚠️  WARNING: Found $DUPLICATE_ERRORS duplicate tool errors"
    echo "   Consider clearing sessions: rm ~/.openclaw/agents/main/sessions/*.jsonl"
else
    echo "✓ No duplicate tool errors detected"
fi

# 检查空回复
EMPTY_RESPONSES=$(grep -r '"role":"assistant"' ~/.openclaw/agents/*/sessions/*.jsonl 2>/dev/null | grep '"content":\[\]' | wc -l)
if [ $EMPTY_RESPONSES -gt 0 ]; then
    echo "⚠️  WARNING: Found $EMPTY_RESPONSES empty assistant responses"
else
    echo "✓ All assistant responses have content"
fi

echo ""
echo "=== Check Complete ==="
EOF

chmod +x ~/check_openclaw_sessions.sh
```

Run regularly:
```bash
~/check_openclaw_sessions.sh
```

### 2. Configure reasonable session management strategies

Configure in `~/.openclaw/openclaw.json`:

```json
{
  "agents": {
    "defaults": {
      "compaction": {
        "mode": "safeguard",
        "triggerTokens": 80000,
        "targetTokens": 40000
      }
    }
  },
  "sessions": {
    "pruning": {
      "enabled": true,
      "maxAge": "30d",
      "maxSessions": 100
    }
  }
}
```

### 3. Quick response mechanism

If you don't see the reply 2-3 times in a row in WebUI:

1. **DO NOT** continue trying in the same session
2. **Now** click "New Conversation"
3. **Run** the health check script to diagnose the problem

### 4. Enable verbose logging (for debugging)

```json
{
  "logging": {
    "level": "debug",
    "includeApiErrors": true
  }
}
```

Check the log:
```bash
tail -f /tmp/openclaw/openclaw-$(date +%Y-%m-%d).log | grep -i error
```

---

## Common misunderstandings: why we easily misjudge

During the investigation, I discovered several common misunderstandings:

### ❌ Misunderstanding 1: Thinking it is an API Key problem

**Fact:** If it is an API Key issue, the logs will clearly show `401 authentication_error`
The **tool call error** is `400 invalid_request_error`, which is a completely different error type.

### ❌ Misunderstanding 2: Thinking it is a network problem

**Fact:** Network issues can cause connections to time out or become unresponsive
**Tool call errors** will have clear error messages, including specific error descriptions.

### ❌ Misunderstanding 3: Thinking there is too much cache

**Fact:** More caches will only affect performance (slower), but will not lead to a complete lack of replies.
**Core problem:** The problem is that there is "poisonous data" in the cache, not "too much" cache.

### ❌ Misunderstanding 4: Repeatedly restart the Gateway

**Fact:** Restarting does not clear the session files and the corrupted state will persist
**Solution:** The session file must be deleted for a complete resolution.

---

## Summary and reflections

### Nature of the problem

The core of this problem is: **Tool call loop error caused by session state pollution**.

### Key lessons

|cognition|Correct understanding|
|------|----------|
|The log shows "success"|Process completion ≠ effective output|
|The system reports no errors|Maybe it just didn't crash|
|Appearance normal|There may be underlying issues hidden|

### action list

**When you encounter a problem:**
- [ ] Don’t just look at superficial phenomena
- [ ] In-depth inspection of logs and status files
- [ ] Understand the actual execution process of the system
- [ ] Establish a preventive monitoring mechanism

**Daily Maintenance:**
- [ ] Run health check script regularly
- [ ] Configure reasonable session management strategies
- [ ] Respond immediately to abnormal situations
- [ ] Record problem solution

### Technical awareness

This investigation made me deeply realize that in complex systems, subtle state pollution problems may be hidden under the appearance of "everything is normal". As technicians we need:

1. **In-depth understanding of system mechanisms** instead of just relying on surface indicators
2. **Establish systematic monitoring** to detect abnormal patterns in a timely manner
3. **Be skeptical** and don’t trust the appearance of “normal”
4. **Establish an emergency response mechanism** to quickly restore normal conditions

---

## Appendix: Related Resources

- [OpenClaw official document](https://docs.openclaw.com)
- [OpenClaw GitHub Issues](https://github.com/openclaw/openclaw/issues)
- [Minimax API Documentation](https://api.minimax.io/docs)

---

*If you have encountered similar problems, please share your troubleshooting experience in the comment area. *

---

**About the author:** A developer who loves technology exploration and focuses on AI assistant system architecture and problem diagnosis.

**Release date:** 2026-02-19
**OpenClaw version:** 2026.2.3-1
**Tags:** #OpenClaw #Minimax #Tool call #Session management #Troubleshooting
